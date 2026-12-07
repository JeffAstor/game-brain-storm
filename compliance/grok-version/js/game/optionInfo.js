/**
 * optionInfo.js — turns an option from options.json into plain player-facing facts
 * (risk, PC cost, base success chance, typical success / failure effects).
 * Pure; used by the squad selection screen so the descriptions always match the data.
 */

import { mergeCard } from './state.js';

const sign = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n);
const range = ([a, b]) => (a === b ? sign(a) : `${sign(a)} to ${sign(b)}`).replace(/^\+(\d+) to \+/, '+$1\u2013');

/** List of short effect phrases for one outcome object (`ok` or `bad`). */
export function effectsOf(res, mission) {
  if (!res) return [];
  const sc = mission.scales, out = [];
  if (res.comp) out.push(`${range(res.comp)}% ${sc.compliance.label.toLowerCase()}`);
  if (res.paperBonus) out.push(`+${res.paperBonus}% more if Paper is adjacent`);
  if (res.pc) out.push(`${sc.pc.label} ${sign(res.pc)}`);
  if (res.po) out.push(`${res.poChance !== undefined ? Math.round(res.poChance * 100) + '% chance of ' : ''}${sc.publicOrder.label} ${sign(res.po)}`);
  if (res.poUp) out.push(`${Math.round(res.poUp * 100)}% chance of ${sc.publicOrder.label} +1`);
  if (res.remove) out.push('target removed from the board');
  if (res.intel) out.push('observation on file (risk one step safer next turn)');
  if (res.reveal) out.push(`clears fog within ${res.reveal} squares`);
  if (res.paperwork) out.push('paperwork on file');
  if (res.unlock) out.push('unlocks the door');
  if (res.pickup) out.push('you take the document and carry it');
  if (res.amend) out.push('the carried document is amended');
  if (res.intelOn) out.push('observation on file for the people listed (a guard stops spotting covert work)');
  if (res.setFlag) { const r = routeOfFlag(mission, res.setFlag); out.push(r ? `objective: ${r.name} route${r.partial ? ' (with the other step)' : ' complete'}` : `${res.setFlag} on file`); }
  return out;
}

/** Which win route (if any) a flag belongs to: {name, partial}. partial = the flag is one of several allOf steps. */
export function routeOfFlag(mission, flag) {
  const walk = (c, route, partial) => {
    if (!c) return null;
    if (c.type === 'flag' && c.flag === flag) return { name: route || 'Objective', partial };
    for (const ch of c.of || []) { const hit = walk(ch, ch.name || route, partial || c.type === 'allOf'); if (hit) return hit; }
    return null;
  };
  for (const w of mission.win || []) { const hit = walk(w, w.name, false); if (hit) return hit; }
  return null;
}

/** Interaction kinds present in a mission: target kinds plus prop kinds (from the prop or the registry). */
export function missionKinds(mission, propDefs = {}) {
  const kinds = new Set((mission.targets || []).map(t => t.kind));
  for (const p of mission.props || []) {
    const k = p.interact !== undefined ? p.interact : (propDefs[p.prop] || {}).interact;
    if (k) kinds.add(k);
  }
  return kinds;
}

/** Facts about one option in the context of a mission. */
export function describeOption(opt, mission, propDefs = {}) {
  const kinds = missionKinds(mission, propDefs);
  const req = opt.requires || {}, needs = [];
  const name = id => ((mission.targets || []).find(t => t.id === id) || {}).name || id;
  const item = id => ((mission.items || []).find(i => i.id === id) || {}).name || id;
  if (opt.role === 'any') needs.push('any operative');
  if (opt.range) needs.push('works at a distance (5 squares, line of sight)'); else needs.push('must be adjacent');
  if (opt.uses) needs.push(`uses one ${opt.uses.replace(/s$/, '')}`);
  if (opt.covert) needs.push('covert: one risk step worse if a guard can see you');
  if (req.flag) needs.push(`needs ${req.flag} on file`);
  if (req.complianceAtLeast !== undefined) needs.push(`needs ${req.complianceAtLeast}% compliance first`);
  if (req.state) needs.push(`door must be ${req.state}`);
  if (req.carrying) needs.push(`needs ${req.carrying === true ? 'a document' : item(req.carrying)} in hand (yours or a neighbour's)`);
  if (req.targetRemoved) needs.push(`needs the ${name(req.targetRemoved)} removed first`);
  return {
    id: opt.id, role: opt.role, title: opt.title,
    plain: opt.plain || opt.preview || '',
    risk: opt.risk,
    chance: mission.rules.successChance[opt.risk],
    pc: opt.pc || 0,
    needs,
    onSuccess: effectsOf(opt.ok, mission),
    onFailure: effectsOf(opt.bad, mission),
    covert: !!opt.covert, any: opt.role === 'any',
    usableHere: !opt.kinds.length || !!opt.reaction || !!opt.signature || opt.kinds.some(k => kinds.has(k))
  };
}

/** All options for a role that this mission makes available (with overrides applied).
 *  includeAny: also list options every role can use (role 'any'), after the role's own. */
export function roleOptions(mission, catalog, role, propDefs = {}, { includeAny = false } = {}) {
  const byId = Object.fromEntries(catalog.options.map(o => [o.id, o]));
  const all = mission.options.available.map(id => mergeCard(byId[id], (mission.options.overrides || {})[id] || {}));
  return all.filter(o => o.role === role).concat(includeAny ? all.filter(o => o.role === 'any') : [])
    .map(o => describeOption(o, mission, propDefs));
}
