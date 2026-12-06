/**
 * optionInfo.js — turns an option from options.json into plain player-facing facts
 * (risk, PC cost, base success chance, typical success / failure effects).
 * Pure; used by the squad selection screen so the descriptions always match the data.
 */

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
  return out;
}

/** Facts about one option in the context of a mission. */
export function describeOption(opt, mission) {
  const kinds = new Set((mission.targets || []).map(t => t.kind));
  const req = opt.requires || {}, needs = [];
  if (opt.range) needs.push('works at a distance (5 squares, line of sight)'); else needs.push('must be adjacent');
  if (opt.uses) needs.push(`uses one ${opt.uses.replace(/s$/, '')}`);
  if (req.flag) needs.push(`needs ${req.flag} on file`);
  if (req.complianceAtLeast !== undefined) needs.push(`needs ${req.complianceAtLeast}% compliance first`);
  return {
    id: opt.id, role: opt.role, title: opt.title,
    plain: opt.plain || opt.preview || '',
    risk: opt.risk,
    chance: mission.rules.successChance[opt.risk],
    pc: opt.pc || 0,
    needs,
    onSuccess: effectsOf(opt.ok, mission),
    onFailure: effectsOf(opt.bad, mission),
    usableHere: opt.kinds.some(k => kinds.has(k))
  };
}

/** All options for a role that this mission makes available (with overrides applied). */
export function roleOptions(mission, catalog, role) {
  const byId = Object.fromEntries(catalog.options.map(o => [o.id, o]));
  return mission.options.available
    .map(id => Object.assign({}, byId[id], (mission.options.overrides || {})[id] || {}))
    .filter(o => o.role === role)
    .map(o => describeOption(o, mission));
}
