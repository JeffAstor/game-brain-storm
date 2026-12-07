/**
 * Narrative text, joined by id at load. Mission files keep the mechanics.
 * Strings live only in data/narrative.json.
 */
import narrative from '../../data/narrative.json' with { type: 'json' };
import flagMap from '../../data/flag-map.json' with { type: 'json' };
import { whenMet, operativeDeployed, operativeOnRoster } from './conditions.js';

export const NARRATIVE = narrative;

const officers = Object.fromEntries((narrative.campaign.roster.start || []).map(r => [r.id, r]));
const byCode = Object.fromEntries((narrative.campaign.roster.start || []).filter(r => r.code).map(r => [r.code, r]));

/** Roster and narrative ids are SAR, TAM and WEL. */
export function officer(id) {
  const known = officers[id] || byCode[id];
  if (known) return known;
  const hire = (narrative.campaign.roster.hireLines || {})[id];
  if (!hire) return null;
  return { id, code: id, lines: hire };
}

/** Display code. The screen shows SAR, TAM, WEL. */
export function displayCode(id) {
  const row = officer(id);
  return (row && row.code) || id;
}

/** Timeout line from the mission overlay, then the last-resort sentence. */
export function turnsExhaustedText(missionId) {
  const row = ((narrative.missions || {})[missionId] || {}).lose;
  const hit = (row || []).find(l => l && (l.type === 'turnsExhausted' || l.index === 0));
  return (hit && hit.text) || (narrative.ui && narrative.ui.partialFallback && narrative.ui.partialFallback.text) || '';
}

/** Partial debrief copy. A string partial is only the body. */
export function partialCopy(missionId) {
  const block = (((narrative.missions || {})[missionId] || {}).results || {}).partial;
  const fallback = (narrative.ui && narrative.ui.partialFallback) || { title: '', text: '' };
  if (block && typeof block === 'object') return { title: block.title || fallback.title, text: block.text || '' };
  if (typeof block === 'string') return { title: fallback.title, text: block };
  return { title: '', text: '' };
}

export function officerLine(id, kind) {
  const row = officer(id);
  const fromStart = row && row.lines && row.lines[kind];
  if (fromStart) return fromStart;
  const code = (row && row.code) || id;
  const hire = (narrative.campaign.roster.hireLines || {})[code] || {};
  return hire[kind] || '';
}

export function presentOperative(op) {
  const row = officers[op.id] || byCode[op.code] || byCode[op.id];
  if (!row) return op;
  op.name = row.name;
  op.code = row.code || op.id;
  op.lines = row.lines || {};
  if (row.trait) op.traitFlavour = row.trait;
  return op;
}

/** A hard gate from chosenBy. A parenthetical note is not a gate. A false gate shows no line. */
function hookGate(hook, state) {
  const variants = JSON.stringify(hook.variants || []);
  for (const raw of hook.chosenBy || []) {
    const c = String(raw).trim();
    if (/[()]/.test(c)) continue;
    const dep = c.match(/^deployed:(.+)$/);
    if (dep) {
      if (variants.includes('not deployed')) continue;
      if (!operativeDeployed(state, dep[1])) return false;
      continue;
    }
    const on = c.match(/^(.+) on roster$/);
    if (on && !operativeOnRoster(state, on[1])) return false;
    const mapped = flagMap[c] || c;
    const knownFlag = flagMap[c] || Object.values(flagMap).includes(c);
    if (!hook.variants && !hook.pages && !hook.template && knownFlag) {
      if (!(state.flags && state.flags[mapped])) return false;
    }
  }
  return true;
}

function noLine(fallback) {
  return fallback == null || /^no line/i.test(String(fallback));
}

function fill(text, state) {
  if (!text) return text;
  return text.replace(/\{([a-z0-9.]+)\}/gi, (all, key) => {
    const v = state.flags && state.flags[key];
    if (v == null || v === '' || v === false || v === 'none' || v === 'to be assigned') return '';
    return displayCode(v) === v ? String(v) : displayCode(v);
  });
}

/** One hook: a condition, a line, and a fallback. No match with a null fallback shows nothing. */
export function resolveHook(hook, state) {
  if (!hook) return null;
  if (!hookGate(hook, state)) return null;
  if (hook.pages) return resolvePages(hook, state);
  if (hook.template) return resolveTemplate(hook, state);
  if (hook.id === 'T9') return resolveChapter(hook, state);
  if (hook.variants) {
    const ordered = [...hook.variants].sort((a, b) => Object.keys(b.when || {}).length - Object.keys(a.when || {}).length);
    const hit = ordered.find(v => (!v.target || v.target === state.target) && whenMet(state, v.when));
    if (hit && hit.text) return fill(hit.text, state);
    return noLine(hook.fallback) ? null : (hook.fallback ?? null);
  }
  if (hook.when) return whenMet(state, hook.when) ? fill(hook.text, state) : (hook.fallback ?? null);
  const observed = (hook.chosenBy || []).filter(c => String(c).startsWith('observed:'));
  if (observed.length || (hook.chosenBy || []).includes('prop read')) {
    const seen = observed.some(c => state.observed && state.observed[c.slice('observed:'.length)]);
    const read = (hook.chosenBy || []).includes('prop read') && !!state.propRead;
    return (seen || read) ? hook.text : (hook.fallback ?? null);
  }
  return hook.text ?? hook.fallback ?? null;
}

function resolvePages(hook, state) {
  const lines = [];
  for (const [page, rows] of Object.entries(hook.pages)) {
    if (page === 'footer') { lines.push(rows); continue; }
    const hit = (rows || []).find(r => whenMet(state, r.when));
    if (hit) lines.push(fill(hit.text, state));
  }
  return lines.length ? lines : hook.fallback;
}

function resolveTemplate(hook, state) {
  const flags = state.flags || {};
  const parts = hook.clauses || [];
  const named = parts.filter(([key]) => flags[key]).map(([key, why]) => `${displayCode(flags[key])}, ${why}`);
  if (!named.length) return hook.fallback ?? null;
  return 'He thanks ' + named.join('. ') + '.';
}

function resolveChapter(hook, state) {
  const flags = state.flags || {};
  if (flags[flagMap.copyToAnnex] || flags.copyToAnnex) {
    const hit = (hook.variants || []).find(v => v.when && (v.when.copyToAnnex || v.when[flagMap.copyToAnnex]));
    return (hit && hit.text) || hook.fallback;
  }
  const bits = [];
  for (const v of hook.variants || []) {
    if (v.when && v.when.copyToAnnex) continue;
    if (v.prefix && whenMet(state, v.when)) bits.push(v.prefix);
  }
  bits.push(hook.fallback);
  for (const v of hook.variants || []) {
    if (v.suffix && whenMet(state, v.when)) bits.push(v.suffix);
  }
  return bits.filter(Boolean).join(' ');
}

export function hookById(id) {
  return (narrative.textHooks || []).find(h => h.id === id) || null;
}

/**
 * Text ids must name a real mission, location or campaign id, and the reverse.
 * Same checks as the writer's check_ids.py, plus locations both ways.
 */
export function checkNarrativeIds(missions, campaign) {
  const errors = [];
  const byId = Object.fromEntries(missions.map(m => [m.id, m]));
  if (narrative.campaign.id !== campaign.id) errors.push('campaign id ' + narrative.campaign.id);
  const startIds = new Set((campaign.roster.start || []).map(r => r.id));
  const codes = new Set((campaign.roster.start || []).map(r => r.code).filter(Boolean));
  for (const row of narrative.campaign.roster.start || []) {
    if (!startIds.has(row.id) && !codes.has(row.code)) errors.push('roster ' + row.id);
  }
  for (const join of narrative.campaign.roster.joins || []) {
    const mech = (campaign.roster.joins || [])[join.index];
    if (!mech || mech.before !== join.before) errors.push('join ' + join.index);
  }
  for (const [mid, text] of Object.entries(narrative.missions || {})) {
    const mech = byId[mid];
    if (!mech) { errors.push('mission ' + mid); continue; }
    const locs = new Set((mech.locations || []).map(l => l.id));
    for (const loc of text.locations || []) {
      if (!locs.has(loc.id)) errors.push(mid + ' loc ' + loc.id);
    }
  }
  for (const mech of missions) {
    if (!narrative.missions[mech.id]) errors.push('narrative missing mission ' + mech.id);
    const told = new Set(((narrative.missions[mech.id] || {}).locations || []).map(l => l.id));
    for (const loc of mech.locations || []) {
      if (!told.has(loc.id)) errors.push('narrative missing location ' + mech.id + ' ' + loc.id);
    }
  }
  return errors;
}
