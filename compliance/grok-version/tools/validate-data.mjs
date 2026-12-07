#!/usr/bin/env node
/**
 * Check Compliance mission data against the design sources on a git ref or a checkout.
 *
 *   node tools/validate-data.mjs --ref bf73865
 *   node tools/validate-data.mjs --ref <sha>
 *   node tools/validate-data.mjs --path compliance/grok-version
 *
 * Does not check out or modify the ref. Exit 1 when any mismatch is found.
 * The wallet-curve simulation stays in tools/ladder-check.mjs; this file checks
 * the numbers that simulation reads.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = 'compliance/grok-version';
const HERE = dirname(fileURLToPath(import.meta.url));

const SPEC_CANDIDATES = [
  'compliance/Design/mission-redesign-01.md',
  'design/mission-redesign-01.md',
  `${GAME}/design/mission-redesign-01.md`,
];
const DESIGN_DOC_CANDIDATES = [
  'compliance/Design/Compliance-Design-Document.md',
  'design/Compliance-Design-Document.md',
];
const PROPOSAL_CANDIDATES = [
  'compliance/Design/mission-data-proposal/schema.md',
  'design/mission-data-proposal/schema.md',
];
const NARRATIVE_NAMED = [
  'narrative/missions-redesign-01.json',
  'compliance/narrative/missions-redesign-01.json',
  `${GAME}/narrative/missions-redesign-01.json`,
  'compliance/Design/narrative-redesign-01/missions-redesign-01.json',
];
const NARRATIVE_LIVE = `${GAME}/data/narrative.json`;
const BOARDS_GLOBS = [
  'art-drafts/phase2/redesign/boards-',
  'compliance/art-drafts/phase2/redesign/boards-',
  `${GAME}/art-drafts/phase2/redesign/boards-`,
];

const DISPLAY_KEYS = new Set([
  'name', 'text', 'line', 'log', 'title', 'flavour', 'description', 'objective',
  'plain', 'preview', 'dossier', 'bio', 'voice', 'lineHook', 'notice', 'subtitle',
  'fullName', 'elseLog', 'logRepeat', 'escalatedText', 'consequenceText',
]);

const BANNED = [
  { re: /\[NWB\]/, label: '[NWB]' },
  { re: /(?<![A-Za-z])pending(?![A-Za-z])/i, label: 'pending' },
  { re: /(?<![A-Za-z])Placeholder(?![A-Za-z])/, label: 'Placeholder' },
  { re: /to be assigned/i, label: 'to be assigned' },
];

export function findRepo(start) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, '.git'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return resolve(start);
    dir = parent;
  }
}

function git(repo, args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 80 * 1024 * 1024 });
}

export function resolveRef(repo, ref) {
  for (const candidate of [ref, `origin/${ref}`]) {
    try {
      git(repo, ['rev-parse', '--verify', '--quiet', candidate]);
      return candidate;
    } catch {
      /* try the next spelling */
    }
  }
  return null;
}

class RefTree {
  constructor(repo, ref) {
    this.kind = 'ref';
    this.label = ref;
    this.files = new Set(git(repo, ['ls-tree', '-r', '--name-only', ref]).split('\n').filter(Boolean));
    this.repo = repo;
    this.ref = ref;
  }

  read(path) {
    if (!this.files.has(path)) return null;
    return git(this.repo, ['show', `${this.ref}:${path}`]);
  }

  exists(path) {
    return this.files.has(path);
  }
}

class DirTree {
  constructor(gameDir, repo) {
    this.kind = 'path';
    this.label = gameDir;
    this.gameDir = resolve(gameDir);
    this.repo = repo ? resolve(repo) : findRepo(this.gameDir);
    this.files = new Set();
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        if (name === '.git' || name === 'node_modules') continue;
        const abs = join(dir, name);
        const st = statSync(abs);
        if (st.isDirectory()) walk(abs);
        else this.files.add(relative(this.repo, abs).split('\\').join('/'));
      }
    };
    walk(this.repo);
  }

  read(path) {
    const abs = join(this.repo, path);
    if (!existsSync(abs)) return null;
    return readFileSync(abs, 'utf8');
  }

  exists(path) {
    return this.files.has(path) || existsSync(join(this.repo, path));
  }
}

function firstExisting(tree, candidates) {
  return candidates.find((path) => tree.exists(path)) || null;
}

function boardsReadmes(tree) {
  const hits = [];
  for (const file of tree.files) {
    if (/boards-[^/]+\/README(\.md)?$/.test(file) && file.includes('redesign')) hits.push(file);
  }
  return hits.sort();
}

function jsonAt(tree, path) {
  const text = tree.read(path);
  if (text == null) return null;
  try {
    return JSON.parse(text);
  } catch (err) {
    return { __invalid: String(err) };
  }
}

function add(out, file, path, expected, actual, source) {
  out.push({
    file,
    path,
    expected: expected == null ? '' : String(expected),
    actual: actual == null ? '' : String(actual),
    source,
  });
}

function clip(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.length > 180 ? `${text.slice(0, 177)}...` : text;
}

/* ---------- JSON Schema (the subset docs/mission.schema.json uses) ---------- */

function isType(value, name) {
  if (name === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (name === 'array') return Array.isArray(value);
  if (name === 'string') return typeof value === 'string';
  if (name === 'integer') return typeof value === 'number' && Number.isInteger(value);
  if (name === 'number') return typeof value === 'number';
  if (name === 'boolean') return typeof value === 'boolean';
  if (name === 'null') return value === null;
  return true;
}

function typeOk(value, spec) {
  return Array.isArray(spec) ? spec.some((name) => isType(value, name)) : isType(value, spec);
}

function deref(schema, defs) {
  if (schema && schema.$ref) {
    const name = schema.$ref.replace('#/$defs/', '');
    if (!defs[name]) throw new Error(`unknown $ref ${schema.$ref}`);
    return defs[name];
  }
  return schema;
}

export function schemaErrors(data, schema, defs, path = '$') {
  schema = deref(schema, defs);
  const errors = [];
  if (schema.oneOf) {
    const branches = schema.oneOf.map((branch, index) => {
      const body = deref(branch, defs);
      return [body.title || branch.$ref || String(index), schemaErrors(data, body, defs, path)];
    });
    const clean = branches.filter(([, found]) => found.length === 0);
    if (clean.length === 1) return [];
    if (clean.length > 1) return [[path, `matches more than one shape: ${clean.map((b) => b[0]).join(', ')}`]];
    const [title, found] = branches.reduce((a, b) => (a[1].length <= b[1].length ? a : b));
    return [[path, `does not match ${title}`], ...found.slice(0, 8)];
  }
  if ('const' in schema && data !== schema.const) errors.push([path, `expected ${JSON.stringify(schema.const)}`]);
  if (schema.enum && !schema.enum.includes(data)) errors.push([path, `expected one of ${schema.enum.map((v) => JSON.stringify(v)).join(', ')}`]);
  if (schema.type && !typeOk(data, schema.type)) {
    errors.push([path, `expected type ${JSON.stringify(schema.type)}`]);
    return errors;
  }
  if (typeof data === 'string' && schema.minLength != null && data.length < schema.minLength) {
    errors.push([path, `shorter than ${schema.minLength}`]);
  }
  if (typeof data === 'number') {
    if (schema.minimum != null && data < schema.minimum) errors.push([path, `below minimum ${schema.minimum}`]);
    if (schema.maximum != null && data > schema.maximum) errors.push([path, `above maximum ${schema.maximum}`]);
  }
  const objectLike = schema.type === 'object' || schema.properties || schema.required;
  if (objectLike && data && typeof data === 'object' && !Array.isArray(data)) {
    if (schema.minProperties != null && Object.keys(data).length < schema.minProperties) {
      errors.push([path, `needs at least ${schema.minProperties} properties`]);
    }
    const props = schema.properties || {};
    for (const key of schema.required || []) {
      if (!(key in data)) errors.push([`${path}.${key}`, 'missing required property']);
    }
    const extra = schema.additionalProperties;
    for (const [key, value] of Object.entries(data)) {
      const child = `${path}.${key}`;
      if (key in props) errors.push(...schemaErrors(value, props[key], defs, child));
      else if (extra === false) errors.push([child, 'property is not in docs/mission.schema.json']);
      else if (extra && typeof extra === 'object') errors.push(...schemaErrors(value, extra, defs, child));
    }
  }
  const arrayLike = schema.type === 'array' || schema.items;
  if (arrayLike && Array.isArray(data)) {
    if (schema.minItems != null && data.length < schema.minItems) errors.push([path, `needs at least ${schema.minItems} items`]);
    if (schema.maxItems != null && data.length > schema.maxItems) errors.push([path, `allows at most ${schema.maxItems} items`]);
    if (schema.items) data.forEach((value, i) => errors.push(...schemaErrors(value, schema.items, defs, `${path}[${i}]`)));
  }
  return errors;
}

/* ---------- design markdown ---------- */

function splitRow(line) {
  return line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

export function parseMapTables(markdown) {
  const missions = [];
  const lines = markdown.split(/\r?\n/);
  let current = null;
  let header = null;
  const size = markdown.match(/(\d+)\s*×\s*(\d+)\s+to\s+(\d+)\s*×\s*(\d+)/);
  for (const line of lines) {
    const head = line.match(/^####\s+m(\d+)\s+map table/);
    if (head) {
      current = { key: `m${head[1].padStart(2, '0')}`, locations: [], links: [], turnLimit: null, start: null };
      missions.push(current);
      header = null;
      continue;
    }
    if (!current) continue;
    if (/^#{1,3}\s/.test(line) || /^####\s+m\d+/.test(line)) {
      if (!head) current = null;
      continue;
    }
    const outcome = line.match(/\((\d+)\s+turns;\s*start:\s*`([^`]+)`\)/i);
    if (outcome) {
      current.turnLimit = Number(outcome[1]);
      current.start = outcome[2];
    }
    if (line.startsWith('|') && /location id/i.test(line)) {
      header = splitRow(line).map((cell) => cell.toLowerCase());
      continue;
    }
    if (line.startsWith('|') && /^\|\s*-+/.test(line)) continue;
    if (line.startsWith('|') && header) {
      const cells = splitRow(line);
      const id = (cells[0].match(/`([^`]+)`/) || [])[1];
      if (!id) continue;
      const alertCol = header.findIndex((cell) => cell.startsWith('alert'));
      const linkCol = header.findIndex((cell) => cell.startsWith('connection'));
      const alert = alertCol >= 0 ? Number(cells[alertCol]) : null;
      current.locations.push({ id, alert: Number.isInteger(alert) ? alert : null });
      const raw = linkCol >= 0 ? cells[linkCol] : '';
      for (const part of raw.split(/<br\s*\/?>/i)) {
        const link = parseConnection(id, part);
        if (link) current.links.push(link);
      }
    }
  }
  return {
    missions,
    boardMin: size ? [Number(size[1]), Number(size[2])] : null,
    boardMax: size ? [Number(size[3]), Number(size[4])] : null,
  };
}

function parseConnection(from, text) {
  const piece = text.trim();
  if (!piece) return null;
  const named = piece.match(/→\s*`([^`]+)`(?:\s*\((\d+)\s*turns?\))?([^|]*)/i);
  const exit = piece.match(/→\s*mission exit([^|]*)/i);
  if (!named && !exit) return null;
  const rest = (named ? named[3] : exit[1]) || '';
  const closes = rest.match(/closes after T(\d+)/i);
  return {
    from,
    to: named ? named[1] : 'exit',
    turns: named && named[2] ? Number(named[2]) : null,
    locked: /locked/i.test(rest),
    closes: closes ? Number(closes[1]) : null,
  };
}

export function parseEconomy(redesign, economyPass) {
  const blob = `${redesign || ''}\n${economyPass || ''}`;
  const fee = blob.match(/Success\s*\+?\s*(\d+)[^\d]+partial\s*\+?\s*(\d+)[^\d]+failure\s*\+?\s*(\d+)/i)
    || blob.match(/win\s*\+?\s*(\d+)[^\d]+partial\s*\+?\s*(\d+)[^\d]+failure\s*\+?\s*(\d+)/i);
  const wages = blob.match(/standard\s+(\d+)[\s\S]{0,40}HAL\s+(\d+)[\s\S]{0,20}KES\s+(\d+)[\s\S]{0,20}FEN\s+(\d+)[\s\S]{0,30}Solt\s+(\d+)/i);
  const wallet = blob.match(/[Ss]tarting wallet[^\d]{0,40}(\d+)/);
  const cap = blob.match(/[Ww]allet cap\s+(\d+)/);
  const minBudget = blob.match(/at least\s+\*?\*?(\d+)\s*PC\s+for the mission budget/i)
    || blob.match(/[Mm]inimum budget after wages\s*\|\s*(\d+)/);
  return {
    wallet: wallet ? Number(wallet[1]) : null,
    cap: cap ? Number(cap[1]) : null,
    minBudget: minBudget ? Number(minBudget[1]) : null,
    fee: fee ? { success: Number(fee[1]), partial: Number(fee[2]), failure: Number(fee[3]) } : null,
    failureHeat: /Failure Heat\s*\|\s*\+?(\d+)/i.test(blob) ? Number(blob.match(/Failure Heat\s*\|\s*\+?(\d+)/i)[1]) : null,
    wages: wages ? { standard: +wages[1], halloway: +wages[2], kessler: +wages[3], fennick: +wages[4], solt: +wages[5] } : null,
    loan: /\+2 PC(?:,| and) \+2 Heat/i.test(blob) ? { pc: 2, heat: 2 } : null,
    directedBudget: /supplies\s+\*?\*?5 PC/i.test(blob) || /supplies a \*\*5 PC\*\*/.test(blob) ? 5 : null,
    recruitFee: /recruit costs\s+(\d+)\s*PC/i.test(blob) ? Number(blob.match(/recruit costs\s+(\d+)\s*PC/i)[1]) : null,
    squadSize: /Squad size stays\s+(\d+)/i.test(redesign || '') ? Number((redesign || '').match(/Squad size stays\s+(\d+)/i)[1]) : null,
    route: {
      persuasion: 4,
      documentation: { pc: 3, heat: -1 },
      pressure: { pc: 5, heat: 2 },
    },
  };
}

function economySection(markdown) {
  const start = markdown.search(/^## Economy pass 01/m);
  if (start < 0) return null;
  const rest = markdown.slice(start + 1);
  const next = rest.search(/\n## /);
  return next < 0 ? markdown.slice(start) : markdown.slice(start, start + 1 + next);
}

/* ---------- flags, text, links ---------- */

function readWhen(when, reads) {
  if (!when || typeof when !== 'object') return;
  if (Array.isArray(when)) {
    when.forEach((item) => readWhen(item, reads));
    return;
  }
  if (when.anyOf) when.anyOf.forEach((item) => readWhen(item, reads));
  if (when.allOf) when.allOf.forEach((item) => readWhen(item, reads));
  if (typeof when.flag === 'string') reads.add(when.flag);
}

export function auditFlags(missions, catalog, flagMap = {}) {
  const writes = new Set(['prefiled', 'refusalOverrideUsed']);
  const declares = new Set(['prefiled', 'refusalOverrideUsed']);
  const reads = new Set();
  const cards = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node.setFlag === 'string') writes.add(node.setFlag);
    if (Array.isArray(node.alsoSet)) node.alsoSet.forEach((flag) => writes.add(flag));
    if (typeof node.setsFlag === 'string') writes.add(node.setsFlag);
    if (node.consequence) writes.add('consequences');
    if (typeof node.seedProtest === 'string') writes.add(`protest.${node.seedProtest}`);
    if (node.startFrom) Object.keys(node.startFrom).forEach((key) => reads.add(key));
    if (node.type === 'flag' && node.flag) reads.add(node.flag);
    if (node.when) readWhen(node.when, reads);
    if (node.unless) readWhen(node.unless, reads);
    for (const [key, value] of Object.entries(node)) {
      if (key === 'writes' && Array.isArray(value)) {
        value.forEach((row) => {
          if (row && row.flag) writes.add(row.flag);
          if (row && row.when) readWhen(row.when, reads);
          if (row && typeof row.seedProtest === 'string') writes.add(`protest.${row.seedProtest}`);
        });
      } else if (key !== 'flags') walk(value);
    }
  };
  for (const mission of missions) {
    Object.keys(mission.flags || {}).forEach((name) => declares.add(name));
    ((mission.options && mission.options.available) || []).forEach((id) => cards.add(id));
    ((mission.campaign && mission.campaign.reads) || []).forEach((name) => reads.add(name));
    walk(mission);
  }
  for (const card of (catalog && catalog.options) || []) {
    if (!cards.has(card.id)) continue;
    if (card.ok && card.ok.setFlag) writes.add(card.ok.setFlag);
    writes.add('option.' + card.id);
    if (card.ok && card.ok.poison) writes.add('poisonUsed');
  }
  for (const name of writes) declares.add(name);
  for (const full of Object.values(flagMap)) {
    if (writes.has(full)) declares.add(full);
  }
  const problems = [];
  for (const name of reads) {
    const full = flagMap[name] || name;
    if (!declares.has(name) && !declares.has(full)) problems.push(['undeclared', name, full]);
    if (!writes.has(name) && !writes.has(full)) problems.push(['never written', name, full]);
  }
  return { reads, writes, declares, problems };
}

function idsUnder(node, key, bag, where) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((item, i) => idsUnder(item, key, bag, `${where}[${i}]`));
    return;
  }
  for (const [childKey, value] of Object.entries(node)) {
    if (['locations', 'targets', 'guards', 'props', 'items', 'script', 'cards'].includes(childKey) && Array.isArray(value)) {
      value.forEach((item, i) => {
        if (item && typeof item.id === 'string') bag.set(`${childKey}:${item.id}`, `${where}.${childKey}[${i}].id`);
      });
    }
    idsUnder(value, childKey, bag, `${where}.${childKey}`);
  }
}

function missionLinks(mission) {
  const links = [];
  for (const loc of mission.locations || []) {
    for (const exit of loc.exits || []) {
      links.push({
        from: loc.id,
        to: exit.to === 'out' ? 'exit' : exit.to,
        turns: exit.turns == null ? null : exit.turns,
        locked: exit.state === 'locked',
        closes: exit.closesAfterTurn == null ? null : exit.closesAfterTurn,
        path: exit.id || '',
      });
    }
  }
  return links;
}

function linkKey(link) {
  return `${link.from}->${link.to}#${link.turns == null ? '*' : link.turns}`;
}

function sameLink(expected, actual) {
  if (expected.from !== actual.from || expected.to !== actual.to) return false;
  if (expected.turns != null && actual.turns != null && expected.turns !== actual.turns) return false;
  if (expected.turns != null && actual.turns == null) return false;
  return true;
}

function reachable(start, links) {
  const seen = new Set();
  const stack = start ? [start] : [];
  const next = new Map();
  for (const link of links) {
    if (link.to === 'exit' || link.to === 'out') continue;
    if (!next.has(link.from)) next.set(link.from, []);
    next.get(link.from).push(link.to);
  }
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const dest of next.get(id) || []) stack.push(dest);
  }
  return seen;
}

function displayHits(value, path, hits) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) value.forEach((item, i) => displayHits(item, `${path}[${i}]`, hits));
    else {
      for (const [key, child] of Object.entries(value)) {
        const childPath = `${path}.${key}`;
        if (typeof child === 'string' && (DISPLAY_KEYS.has(key) || /line|text|log|flavour|name/i.test(key))) {
          for (const ban of BANNED) {
            if (ban.re.test(child)) hits.push([childPath, ban.label, child]);
          }
        } else displayHits(child, childPath, hits);
      }
    }
  }
}

function assetStrings(value, path, hits) {
  if (typeof value === 'string') {
    if (value.startsWith('assets/') || /\.(png|jpe?g|webp|gif)$/i.test(value)) hits.push([path, value]);
    return;
  }
  if (Array.isArray(value)) value.forEach((item, i) => assetStrings(item, `${path}[${i}]`, hits));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) assetStrings(child, `${path}.${key}`, hits);
  }
}

function missionToken(id) {
  const match = String(id || '').match(/^(m\d+)/);
  return match ? match[1] : id;
}

function resolveAsset(raw, token, bases) {
  const expanded = raw.replaceAll('{mission}', token).replaceAll('{missionId}', token);
  if (expanded.includes('{')) return { expanded, ok: false, reason: 'unresolved placeholder' };
  for (const base of bases) {
    const rel = `${base}/${expanded}`.replace(/\/+/g, '/').replace(/^\//, '');
    const clean = rel.split('/').filter((part) => part && part !== '.').join('/');
    if (bases.includes('__exists__')) return { expanded, ok: false };
  }
  return { expanded, candidates: bases.map((base) => (base ? `${base}/${expanded}`.replace(/\/+/g, '/') : expanded)) };
}

const SHIPPED_SKIP = ['/tools/', '/tests/', '/docs/', '/design/'];
const REMOVAL_RES = [
  [/m00-test-notice/g, 'm00-test-notice'],
  [/map-m00/g, 'map-m00'],
  [/(?<![A-Za-z0-9])m00(?![0-9])/g, 'm00'],
  [/op-talker/g, 'op-talker'],
  [/op-enforcer/g, 'op-enforcer'],
  [/op-scout/g, 'op-scout'],
  [/op-paper/g, 'op-paper'],
];

function shippedFile(file) {
  if (!file.startsWith(`${GAME}/`)) return false;
  const rest = file.slice(GAME.length);
  return !SHIPPED_SKIP.some((part) => rest.startsWith(part));
}

function allowedPath(file, text, whitelist) {
  const blob = `${file}\n${text || ''}`;
  for (const path of whitelist) {
    if (path && blob.includes(path)) return true;
  }
  return false;
}

const ROLE_ICON_IDS = ['icon-map-op-talker', 'icon-map-op-enforcer', 'icon-map-op-scout', 'icon-map-op-paper'];

export function m00MissionRemovals(tree) {
  const hits = [];
  for (const file of [...tree.files].sort()) {
    if (file.endsWith('/m00-test-notice.json') || file.endsWith('/missions/m00-test-notice.json')) {
      hits.push({ file, path: '$', actual: 'm00-test-notice.json' });
      continue;
    }
    if (!/(^|\/)(index|campaign|campaigns)\.json$/.test(file)) continue;
    const text = tree.read(file);
    if (!text || (!text.includes('m00-test-notice') && !/(?<![A-Za-z0-9])m00(?![0-9])/.test(text))) continue;
    text.split(/\r?\n/).forEach((line, index) => {
      if (line.includes('m00-test-notice') || /(?<![A-Za-z0-9])m00(?![0-9])/.test(line)) {
        hits.push({ file, path: `line ${index + 1}`, actual: clip(line.trim()) });
      }
    });
  }
  for (const file of [...tree.files].filter(shippedFile)) {
    const base = file.split('/').pop();
    if (ROLE_ICON_IDS.some((id) => base.includes(id))) {
      hits.push({ file, path: 'filename', actual: `REMOVE role icon ${base}` });
    }
    if (!/\.(js|mjs|json|html|css|md)$/i.test(file) || file.endsWith('/m00-test-notice.json')) continue;
    const text = tree.read(file);
    if (!text) continue;
    text.split(/\r?\n/).forEach((line, index) => {
      const ids = ROLE_ICON_IDS.filter((id) => line.includes(id));
      if (ids.length) hits.push({ file, path: `line ${index + 1}`, actual: `reference outside m00: ${ids.join(', ')}: ${clip(line.trim())}` });
    });
  }
  return hits;
}

export function removalHits(tree, whitelist) {
  const hits = [];
  for (const file of [...tree.files].filter(shippedFile).sort()) {
    const base = file.split('/').pop();
    if (ROLE_ICON_IDS.some((id) => base.includes(id))) continue;
    for (const [re, label] of REMOVAL_RES) {
      re.lastIndex = 0;
      if (re.test(base) && !allowedPath(file, base, whitelist)) {
        hits.push({ file, path: 'filename', actual: `${label} in ${base}` });
      }
    }
    if (!/\.(js|mjs|json|html|css|md)$/i.test(file)) continue;
    const text = tree.read(file);
    if (!text) continue;
    const lines = text.split(/\r?\n/);
    lines.forEach((line, index) => {
      const labels = [];
      for (const [re, label] of REMOVAL_RES) {
        re.lastIndex = 0;
        if (re.test(line)) labels.push(label);
      }
      if (!labels.length) return;
      if (allowedPath(file, line, whitelist)) return;
      hits.push({ file, path: `line ${index + 1}`, actual: `${labels.join(', ')}: ${clip(line.trim())}` });
    });
  }
  return hits;
}

function tuningWages(text) {
  if (!text) return null;
  const block = text.match(/wages:\s*\{([\s\S]*?)\n {2}\}/);
  if (!block) return null;
  const num = (name) => {
    const found = block[1].match(new RegExp(`${name}:\\s*(\\d+)`));
    return found ? Number(found[1]) : null;
  };
  return {
    standard: num('standard'),
    halloway: num('halloway'),
    kessler: num('kessler'),
    fennick: num('fennick'),
    solt: num('solt'),
  };
}

function cellOf(value) {
  return Array.isArray(value) && value.length === 2 && value.every((n) => Number.isInteger(n)) ? value : null;
}

/* ---------- the run ---------- */

export function checkTree(tree) {
  const out = [];
  const specPath = firstExisting(tree, SPEC_CANDIDATES);
  const designPath = firstExisting(tree, DESIGN_DOC_CANDIDATES);
  const proposalPath = firstExisting(tree, PROPOSAL_CANDIDATES);
  const namedNarrative = firstExisting(tree, NARRATIVE_NAMED);
  const boards = boardsReadmes(tree);
  const schemaPath = `${GAME}/docs/mission.schema.json`;
  const liveNarrative = tree.exists(NARRATIVE_LIVE) ? NARRATIVE_LIVE : null;

  if (!specPath) add(out, SPEC_CANDIDATES[0], '$', 'mission-redesign-01.md', 'missing', 'named design source');
  if (!designPath) add(out, DESIGN_DOC_CANDIDATES[0], '$', 'Economy pass 01 section', 'missing', 'named design source');
  if (!proposalPath) add(out, PROPOSAL_CANDIDATES[0], '$', 'mission-data-proposal/schema.md', 'missing', 'named design source');
  else if (!/^## 5\./m.test(tree.read(proposalPath))) {
    add(out, proposalPath, '## 5', 'section 5 (-03 rules)', 'file ends at section 4', 'engine owner: schema.md section 5');
  }
  if (!namedNarrative) {
    add(out, NARRATIVE_NAMED[0], '$', 'narrative/missions-redesign-01.json', liveNarrative ? `missing; engine joins ${liveNarrative}` : 'missing', 'named narrative source');
  }
  if (boards.length === 0) {
    add(out, 'art-drafts/phase2/redesign/boards-*/README', '$', 'artist board README (blocked cells, edges, props)', 'no boards-*/README in this ref', 'engine owner: art-drafts/phase2/redesign/boards-*/README');
  }

  const specText = specPath ? tree.read(specPath) : '';
  const designText = designPath ? tree.read(designPath) : '';
  const economyText = designText ? economySection(designText) : null;
  if (designPath && !economyText) add(out, designPath, '## Economy pass 01', 'section present', 'heading not found', designPath);
  const tables = specText ? parseMapTables(specText) : { missions: [], boardMin: null, boardMax: null };
  const economy = parseEconomy(specText, economyText || '');
  const narrativePath = namedNarrative || liveNarrative;
  const narrative = narrativePath ? jsonAt(tree, narrativePath) : null;
  const flagMap = jsonAt(tree, `${GAME}/data/flag-map.json`) || {};
  const catalog = jsonAt(tree, `${GAME}/missions/options.json`);
  const campaign = jsonAt(tree, `${GAME}/data/campaign.json`);
  const schemaDoc = jsonAt(tree, schemaPath);
  const defs = (schemaDoc && schemaDoc.$defs) || {};

  const missionFiles = [...tree.files].filter((file) => file.startsWith(`${GAME}/missions/m`) && file.endsWith('.json')).sort();
  const missions = [];
  for (const file of missionFiles) {
    const data = jsonAt(tree, file);
    if (!data || data.__invalid) {
      add(out, file, '$', 'JSON', data ? data.__invalid : 'unreadable', schemaPath);
      continue;
    }
    missions.push({ file, data });
    if (schemaDoc && data.schema === 2) {
      for (const [pointer, message] of schemaErrors(data, defs.redesignMission, defs)) {
        add(out, file, pointer, message.startsWith('expected') ? message : 'valid redesignMission', clip(pointer.split('.').pop()), `${schemaPath}#/$defs/redesignMission (${message})`);
      }
    }
  }

  if (campaign && schemaDoc) {
    const chapterErrors = schemaErrors(campaign, schemaDoc, defs);
    if (chapterErrors.length) {
      add(out, `${GAME}/data/campaign.json`, '$', 'a shape in docs/mission.schema.json oneOf', `schema ${campaign.schema}, keys ${Object.keys(campaign).slice(0, 8).join(',')}`, `${schemaPath} has no schema-2 campaign (order + roster) shape`);
    }
  }

  const byKey = new Map(tables.missions.map((row) => [row.key, row]));
  for (const { file, data } of missions) {
    const key = missionToken(data.id);
    const spec = byKey.get(key);
    if (specText && !spec) add(out, file, '$.id', 'a map table in mission-redesign-01.md', data.id, specPath);
    if (!spec) continue;
    if (spec.turnLimit != null && data.turnLimit !== spec.turnLimit) {
      add(out, file, '$.turnLimit', spec.turnLimit, data.turnLimit, `${specPath} ${key} map table`);
    }
    const start = data.squad && data.squad.startLocation;
    if (spec.start && start !== spec.start) add(out, file, '$.squad.startLocation', spec.start, start, `${specPath} ${key} map table`);
    if (economy.squadSize != null && data.squad && data.squad.size !== economy.squadSize) {
      add(out, file, '$.squad.size', economy.squadSize, data.squad.size, `${specPath} §1.4`);
    }
    const locIds = new Set((data.locations || []).map((loc) => loc.id));
    for (const loc of spec.locations) {
      if (!locIds.has(loc.id)) add(out, file, '$.locations', loc.id, `missing (have ${[...locIds].join(', ')})`, `${specPath} ${key} map table`);
    }
    for (const loc of data.locations || []) {
      if (!spec.locations.some((row) => row.id === loc.id)) {
        add(out, file, `$.locations id ${loc.id}`, 'a row in the map table', loc.id, `${specPath} ${key} map table`);
      }
      const expectedAlert = spec.locations.find((row) => row.id === loc.id);
      const actualAlert = loc.alert && loc.alert.start;
      if (expectedAlert && expectedAlert.alert != null && actualAlert !== expectedAlert.alert) {
        add(out, file, `$.locations.${loc.id}.alert.start`, expectedAlert.alert, actualAlert, `${specPath} ${key} map table`);
      }
      const board = loc.board || {};
      if (tables.boardMin && tables.boardMax) {
        const [minC, minR] = tables.boardMin;
        const [maxC, maxR] = tables.boardMax;
        if (board.cols < minC || board.cols > maxC || board.rows < minR || board.rows > maxR) {
          add(out, file, `$.locations.${loc.id}.board`, `${minC}×${minR} to ${maxC}×${maxR}`, `${board.cols}×${board.rows}`, `${specPath} §1.1`);
        }
      }
      if (boards.length === 0) {
        /* artist geometry is reported once, above */
      } else {
        add(out, file, `$.locations.${loc.id}.board.blocked`, 'compared with boards README', 'README found but no cell parser for this pack yet', boards[0]);
      }
      for (const blocked of board.blocked || []) {
        const cell = cellOf(blocked);
        if (cell && (cell[0] < 0 || cell[1] < 0 || cell[0] >= board.cols || cell[1] >= board.rows)) {
          add(out, file, `$.locations.${loc.id}.board.blocked`, `inside ${board.cols}×${board.rows}`, JSON.stringify(cell), `${proposalPath || 'schema.md'} §3 cells inside the board`);
        }
      }
      const seenCells = new Set();
      for (const prop of loc.props || []) {
        if (!prop.use) add(out, file, `$.locations.${loc.id}.props.${prop.id}.use`, 'a one-line use', 'missing', `${proposalPath || 'schema.md'} §3`);
        const cell = cellOf(prop.cell);
        if (cell) {
          const stamp = `${cell[0]},${cell[1]}`;
          if (seenCells.has(stamp)) add(out, file, `$.locations.${loc.id}.props.${prop.id}.cell`, 'a cell with one prop', stamp, `${proposalPath || 'schema.md'} §3 no overlapping cells`);
          seenCells.add(stamp);
          if (cell[0] < 0 || cell[1] < 0 || cell[0] >= board.cols || cell[1] >= board.rows) {
            add(out, file, `$.locations.${loc.id}.props.${prop.id}.cell`, `inside ${board.cols}×${board.rows}`, stamp, `${proposalPath || 'schema.md'} §3`);
          }
        }
      }
      for (const item of loc.items || []) {
        if (!item.use) add(out, file, `$.locations.${loc.id}.items.${item.id}.use`, 'a one-line use', 'missing', `${proposalPath || 'schema.md'} §3`);
      }
    }
    const actualLinks = missionLinks(data);
    for (const expected of spec.links) {
      const hit = actualLinks.find((link) => sameLink(expected, link));
      if (!hit) {
        add(out, file, `$.locations.${expected.from}.exits`, `${expected.from} -> ${expected.to} (${expected.turns == null ? 'exit' : `${expected.turns} turn`})`, 'missing', `${specPath} ${key} map table`);
      } else {
        if (expected.locked && !hit.locked) add(out, file, `$.locations.${expected.from}.exits ${expected.to}`, 'state locked', hit.locked ? 'locked' : 'not locked', `${specPath} ${key} map table`);
        if (expected.closes != null && hit.closes !== expected.closes) {
          add(out, file, `$.locations.${expected.from}.exits ${expected.to}.closesAfterTurn`, expected.closes, hit.closes, `${specPath} ${key} map table`);
        }
      }
    }
    for (const actual of actualLinks) {
      if (!spec.links.some((link) => sameLink(link, actual))) {
        add(out, file, `$.locations.${actual.from}.exits.${actual.path || actual.to}`, 'only links from the map table', `${actual.from} -> ${actual.to} (${actual.turns} turn)`, `${specPath} ${key} map table`);
      }
    }
    const seen = reachable(start, actualLinks);
    for (const id of locIds) {
      if (start && !seen.has(id)) add(out, file, '$.squad.startLocation', `path from ${start} to ${id}`, 'unreachable', `${specPath} ${key} and mission exits`);
    }
    if (economy.fee && data.economy && data.economy.fee) {
      for (const keyName of ['success', 'partial', 'failure']) {
        if (data.economy.fee[keyName] !== economy.fee[keyName]) {
          add(out, file, `$.economy.fee.${keyName}`, economy.fee[keyName], data.economy.fee[keyName], `${specPath} §1.6 and Economy pass 01`);
        }
      }
    }
    if (economy.minBudget != null && data.economy && data.economy.minBudget !== economy.minBudget) {
      add(out, file, '$.economy.minBudget', economy.minBudget, data.economy.minBudget, `${specPath} §1.6`);
    }
    if (economy.failureHeat != null && data.economy && data.economy.failureHeat !== economy.failureHeat) {
      add(out, file, '$.economy.failureHeat', economy.failureHeat, data.economy.failureHeat, `${specPath} §1.6`);
    }
    if (data.economy && data.economy.fee && data.economy.fee.win != null && data.economy.fee.success == null) {
      add(out, file, '$.economy.fee', 'success (mission-redesign-01) or win (Economy pass wording)', `win ${data.economy.fee.win}`, 'the two design sources use different fee key names');
    }
    const avail = (data.options && data.options.available) || [];
    if (proposalPath && !avail.includes('carbon_copy')) {
      add(out, file, '$.options.available', 'includes carbon_copy', avail.join(', '), `${proposalPath} §4`);
    }

    const hits = [];
    displayHits(data, '$', hits);
    for (const [pointer, label, text] of hits) {
      const source = label === 'to be assigned'
        ? `${proposalPath || 'schema.md'} §4 sets box to "to be assigned" on partial or failure; engine owner forbids it in display strings`
        : 'engine owner: no [NWB], pending, Placeholder, or to be assigned in display strings';
      add(out, file, pointer, `no ${label}`, clip(text), source);
    }

    const assets = [];
    assetStrings(data, '$', assets);
    const token = missionToken(data.id);
    for (const [pointer, raw] of assets) {
      const expanded = raw.replaceAll('{mission}', token).replaceAll('{missionId}', token);
      if (expanded.includes('{')) {
        add(out, file, pointer, 'a concrete asset path', raw, 'mission id token');
        continue;
      }
      const rel = expanded.startsWith('compliance/') ? expanded : `${GAME}/${expanded}`;
      if (!tree.exists(rel) && !tree.exists(expanded)) add(out, file, pointer, rel, 'file not in this ref', 'asset path on the mission');
    }
  }

  if (specText && /assets\/img\/map-m00-office\.jpg/.test(specText + (proposalPath ? tree.read(proposalPath) : ''))) {
    const m05 = missions.find((row) => missionToken(row.data.id) === 'm05');
    if (m05) {
      const loc = (m05.data.locations || []).find((item) => item.id === 'ash_row_archive');
      const image = loc && loc.board && loc.board.image;
      if (image && !image.includes('map-m00-office.jpg')) {
        add(out, m05.file, '$.locations.ash_row_archive.board.image', 'assets/img/map-m00-office.jpg', image, `${proposalPath || specPath}: keep the archive board art`);
      }
      if (!tree.exists(`${GAME}/assets/img/map-m00-office.jpg`)) {
        add(out, `${GAME}/assets/img/map-m00-office.jpg`, '$', 'file present', 'missing', `${proposalPath || specPath}: Ash Row keeps map-m00-office.jpg`);
      }
    }
  }

  if (economy.wallet != null && campaign && campaign.wallet && campaign.wallet.start !== economy.wallet) {
    add(out, `${GAME}/data/campaign.json`, '$.wallet.start', economy.wallet, campaign.wallet.start, `${specPath} §1.6`);
  }
  if (economy.cap != null && campaign && campaign.wallet && campaign.wallet.cap !== economy.cap) {
    add(out, `${GAME}/data/campaign.json`, '$.wallet.cap', economy.cap, campaign.wallet.cap, 'Economy pass 01');
  }
  const tuning = tuningWages(tree.read(`${GAME}/js/data/tuning.js`));
  if (economy.wages && tuning) {
    for (const key of Object.keys(economy.wages)) {
      if (tuning[key] != null && tuning[key] !== economy.wages[key]) {
        add(out, `${GAME}/js/data/tuning.js`, `wages.${key}`, economy.wages[key], tuning[key], `${specPath} §1.6`);
      }
    }
  } else if (economy.wages && !tuning) {
    add(out, `${GAME}/js/data/tuning.js`, 'wages', JSON.stringify(economy.wages), 'wages block not found', `${specPath} §1.6 (campaign.json does not store the wage numbers)`);
  }

  if (campaign) {
    const hits = [];
    displayHits(campaign, '$', hits);
    for (const [pointer, label, text] of hits) add(out, `${GAME}/data/campaign.json`, pointer, `no ${label}`, clip(text), 'engine owner display-string rule');
  }

  const { problems } = auditFlags(missions.map((row) => row.data), catalog, flagMap);
  for (const [kind, name, full] of problems) {
    add(out, `${GAME}/data/flag-map.json`, name, kind === 'undeclared' ? `declared as ${full}` : `written as ${full}`, kind, 'js/game/mission.js auditFlags + data/flag-map.json');
  }
  for (const [alias, full] of Object.entries(flagMap)) {
    if (typeof full !== 'string') continue;
    const written = missions.some((row) => JSON.stringify(row.data).includes(full));
    if (!written) add(out, `${GAME}/data/flag-map.json`, alias, `${full} written by a mission`, 'not found in mission JSON', 'data/flag-map.json');
  }

  if (narrative && !narrative.__invalid) {
    const hits = [];
    displayHits(narrative, '$', hits);
    for (const [pointer, label, text] of hits) {
      if (pointer === '$.merge' || pointer === '$.status' || pointer === '$.mirrors') continue;
      add(out, narrativePath, pointer, `no ${label}`, clip(text), 'engine owner display-string rule');
    }
    for (const { file, data } of missions) {
      const overlay = narrative.missions && narrative.missions[data.id];
      if (!overlay) {
        add(out, file, '$.id', `narrative.missions.${data.id}`, 'no overlay', narrativePath);
        continue;
      }
      const left = new Map();
      const right = new Map();
      idsUnder(data, '', left, '$');
      idsUnder(overlay, '', right, '$');
      for (const [id, pointer] of left) {
        if (!right.has(id)) add(out, file, pointer, `narrative id ${id}`, 'not in the narrative overlay', narrativePath);
      }
      for (const [id, pointer] of right) {
        if (!left.has(id)) add(out, narrativePath, `missions.${data.id}${pointer}`, `used by ${data.id}`, id, narrativePath);
      }
    }
  }

  for (const file of [...tree.files].filter((item) => /\/map-mission-m\d+-nodes\.json$/.test(item)).sort()) {
    const nodes = jsonAt(tree, file);
    if (!nodes || nodes.__invalid) continue;
    const key = nodes.mission || file.match(/m\d+/)[0];
    const mission = missions.find((row) => missionToken(row.data.id) === missionToken(key) || row.data.id === key);
    const nodeIds = Object.keys(nodes.nodes || {});
    if (!mission) {
      add(out, file, '$.mission', 'a mission id in missions/', nodes.mission, file);
      continue;
    }
    const locIds = (mission.data.locations || []).map((loc) => loc.id);
    for (const id of nodeIds) {
      if (!locIds.includes(id)) add(out, file, `$.nodes.${id}`, 'a location id', id, `${mission.file} locations`);
    }
    for (const id of locIds) {
      if (!nodeIds.includes(id)) add(out, file, '$.nodes', id, 'missing', `${mission.file} locations`);
    }
    const spec = byKey.get(missionToken(mission.data.id));
    const nodeLinks = (nodes.links || []).map((link) => ({ from: link.from, to: link.to, turns: link.turns, locked: false, closes: null }));
    if (spec) {
      for (const expected of spec.links) {
        if (expected.to === 'exit') continue;
        if (!nodeLinks.some((link) => sameLink(expected, link))) {
          add(out, file, '$.links', `${expected.from} -> ${expected.to} (${expected.turns} turn)`, 'missing', `${specPath} ${missionToken(mission.data.id)} map table`);
        }
      }
    }
    const start = mission.data.squad && mission.data.squad.startLocation;
    const seen = reachable(start, nodeLinks);
    for (const id of nodeIds) {
      if (start && !seen.has(id)) add(out, file, '$.links', `path from ${start} to ${id}`, 'unreachable', file);
    }
    for (const field of ['image', 'image_920']) {
      if (!nodes[field]) continue;
      const rel = nodes[field].startsWith('assets/') ? `${GAME}/${nodes[field]}` : `${GAME}/assets/map/${nodes[field]}`;
      if (!tree.exists(rel)) add(out, file, `$.${field}`, rel, 'file not in this ref', file);
    }
  }

  const whitelist = new Set();
  const m05 = missions.find((row) => missionToken(row.data.id) === 'm05');
  if (m05) {
    const archive = (m05.data.locations || []).find((loc) => loc.id === 'ash_row_archive');
    const image = archive && archive.board && archive.board.image;
    if (typeof image === 'string') {
      const expanded = image.replaceAll('{mission}', 'm05').replaceAll('{missionId}', m05.data.id);
      for (const path of [image, expanded, `${GAME}/${expanded}`, `${GAME}/${image}`]) whitelist.add(path);
    }
  }
  for (const hit of removalHits(tree, whitelist)) {
    add(out, hit.file, hit.path, 'REMOVE', hit.actual, 'shipped build must not keep the m00 test mission or op-talker/op-enforcer/op-scout/op-paper; only the m05 Ash Row board image is allowed');
  }
  for (const hit of m00MissionRemovals(tree)) {
    add(out, hit.file, hit.path, 'REMOVE', hit.actual, 'm00-test-notice is retired: remove the mission file and any index or campaign entry');
  }

  const ids = missions.map((row) => row.data.id).filter(Boolean);
  for (const file of [...tree.files].filter((item) => item.startsWith(`${GAME}/js/`) && item.endsWith('.js')).sort()) {
    const lines = tree.read(file).split(/\r?\n/);
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
      for (const id of ids) {
        if (line.includes(`'${id}'`) || line.includes(`"${id}"`)) {
          add(out, file, `line ${index + 1}`, 'mission id only in data', id, 'engine owner: no mission ids hard-coded in js/');
        }
      }
    });
  }

  return out.sort((a, b) => a.file.localeCompare(b.file) || a.path.localeCompare(b.path));
}

export function formatReport(mismatches) {
  if (!mismatches.length) return 'No mismatches.\n';
  const lines = [];
  let file = null;
  for (const row of mismatches) {
    if (row.file !== file) {
      file = row.file;
      lines.push(file);
    }
    lines.push(`  ${row.path}`);
    lines.push(`    expected: ${row.expected}`);
    lines.push(`    actual: ${row.actual}`);
    lines.push(`    source: ${row.source}`);
  }
  lines.push(`${mismatches.length} mismatch(es)`);
  return `${lines.join('\n')}\n`;
}

function printHelp() {
  return `Usage: node tools/validate-data.mjs --ref <sha-or-branch> [--json]
       node tools/validate-data.mjs --path <game-dir> [--json]

--ref reads that commit with git show and does not check it out.
--path reads a working tree. The game directory is compliance/grok-version
or the directory that contains missions/ and data/.
`;
}

export function main(argv = process.argv.slice(2)) {
  if (argv.includes('--help') || argv.includes('-h') || argv.length === 0) {
    process.stdout.write(printHelp());
    return argv.length === 0 ? 2 : 0;
  }
  const json = argv.includes('--json');
  const refIndex = argv.indexOf('--ref');
  const pathIndex = argv.indexOf('--path');
  const repoIndex = argv.indexOf('--repo');
  const repo = repoIndex >= 0 ? resolve(argv[repoIndex + 1]) : findRepo(HERE);
  let tree;
  try {
    if (refIndex >= 0) {
      const resolved = resolveRef(repo, argv[refIndex + 1]);
      if (!resolved) {
        process.stderr.write(`unknown ref ${argv[refIndex + 1]}\n`);
        return 2;
      }
      tree = new RefTree(repo, resolved);
    } else if (pathIndex >= 0) {
      tree = new DirTree(argv[pathIndex + 1], repo);
    } else {
      process.stderr.write(printHelp());
      return 2;
    }
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    return 2;
  }
  const mismatches = checkTree(tree);
  if (json) {
    process.stdout.write(`${JSON.stringify({ ref: tree.label, count: mismatches.length, mismatches }, null, 2)}\n`);
  } else {
    process.stdout.write(formatReport(mismatches));
  }
  return mismatches.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
