/**
 * Narrative text, joined by id at load. Mission files keep the mechanics.
 * Strings live only in data/narrative.json.
 */
import narrative from '../../data/narrative.json' with { type: 'json' };
import { whenMet } from './conditions.js';

export const NARRATIVE = narrative;

const officers = Object.fromEntries((narrative.campaign.roster.start || []).map(r => [r.id, r]));

export function officer(id) { return officers[id] || null; }

/** Display code. Roster ids STD-P/S/E stay; the screen shows SAR, TAM, WEL. */
export function displayCode(id) {
  const row = officers[id];
  return (row && row.code) || id;
}

export function officerLine(id, kind) {
  const row = officers[id];
  return (row && row.lines && row.lines[kind]) || '';
}

export function presentOperative(op) {
  const row = officers[op.id];
  if (!row) return op;
  op.name = row.name;
  op.code = row.code || op.id;
  op.lines = row.lines || {};
  return op;
}

function fill(text, state) {
  if (!text) return text;
  return text.replace(/\{([a-z0-9.]+)\}/gi, (all, key) => {
    const v = state.flags && state.flags[key];
    if (v == null || v === '' || v === false) return '';
    return displayCode(v) === v ? String(v) : displayCode(v);
  });
}

/** One hook: a condition, a line, and a fallback. No match with a null fallback shows nothing. */
export function resolveHook(hook, state) {
  if (!hook) return null;
  if (hook.pages) return resolvePages(hook, state);
  if (hook.template) return resolveTemplate(hook, state);
  if (hook.id === 'T9') return resolveChapter(hook, state);
  if (hook.variants) {
    const hit = hook.variants.find(v => (!v.target || state.target === v.target) && whenMet(state, v.when));
    if (hit && hit.text) return fill(hit.text, state);
    return hook.fallback ?? null;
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
  const parts = [
    ['m01.box', 'for Block 7'],
    ['m02.box', 'for the canteen'],
    ['m03.box', 'for the optimism'],
    ['m04.box', 'for coming to collect it'],
  ];
  const named = parts.filter(([key]) => flags[key]).map(([key, why]) => `${displayCode(flags[key])}, ${why}`);
  if (!named.length) return hook.fallback ?? null;
  return 'He thanks ' + named.join('. ') + '.';
}

function resolveChapter(hook, state) {
  const flags = state.flags || {};
  if (flags.copyToAnnex) {
    const hit = (hook.variants || []).find(v => v.when && v.when.copyToAnnex);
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
  for (const row of narrative.campaign.roster.start || []) {
    if (!startIds.has(row.id)) errors.push('roster ' + row.id);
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
