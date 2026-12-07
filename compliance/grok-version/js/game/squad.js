/**
 * squad.js — operative selection before a mission. Pure functions, no DOM.
 *
 * mission.squad = { size, required: [roles], startCells: [[c,r],...], pool: [operative definitions without `start`] }
 * A selection is an ordered array of pool ids; the n-th pick fills the n-th start cell.
 * Missions without `squad` keep using a fixed `operatives` array (buildMission returns them unchanged).
 */

export const hasSquad = m => !!(m && m.squad);

/** Count of each role in a selection. */
function rolesOf(m, sel) {
  const out = {};
  for (const id of sel) { const p = m.squad.pool.find(x => x.id === id); if (p) out[p.role] = (out[p.role] || 0) + 1; }
  return out;
}

/** Required roles not yet in the selection. */
export function missingRequired(m, sel) {
  const have = rolesOf(m, sel), miss = [];
  for (const role of m.squad.required || []) { if (have[role]) have[role]--; else miss.push(role); }
  return miss;
}

/** Can this pool entry be added to / removed from the selection? Returns {ok, reason}. */
export function canToggle(m, sel, id) {
  const entry = m.squad.pool.find(x => x.id === id);
  if (!entry) return { ok: false, reason: 'Not in the pool.' };
  if (sel.includes(id)) return { ok: true, reason: '' };                         // removing is always allowed
  if (sel.length >= m.squad.size) return { ok: false, reason: 'Squad is full. Remove someone first.' };
  const miss = missingRequired(m, sel), free = m.squad.size - sel.length;
  if (miss.length >= free && !miss.includes(entry.role)) return { ok: false, reason: `The last slot is reserved for a ${miss.map(r => (m.roles?.[r]?.label) || r).join(' / ')}. This mission needs one.` };
  return { ok: true, reason: '' };
}

/** Add or remove an id. Returns a NEW array (the input is not changed). Illegal adds return the input unchanged. */
export function toggle(m, sel, id) {
  if (sel.includes(id)) return sel.filter(x => x !== id);
  return canToggle(m, sel, id).ok ? [...sel, id] : sel;
}

/** Overall state of a selection, for enabling "Confirm squad". */
export function squadStatus(m, sel) {
  const size = m.squad.size, miss = missingRequired(m, sel);
  const known = sel.every(id => m.squad.pool.some(p => p.id === id)), unique = new Set(sel).size === sel.length;
  return { count: sel.length, size, full: sel.length === size, missing: miss, valid: known && unique && sel.length === size && miss.length === 0 };
}

/**
 * Mission copy with `operatives` filled from the selection, ready for createState().
 * Throws on an invalid selection so a bad squad can never start a game.
 */
export function buildMission(m, sel) {
  if (!hasSquad(m)) return m;
  const st = squadStatus(m, sel);
  if (!st.valid) throw new Error('Invalid squad: ' + JSON.stringify(st));
  if ((m.squad.startCells || []).length < m.squad.size) throw new Error('Mission has fewer start cells than squad slots.');
  const operatives = sel.map((id, i) => ({ ...m.squad.pool.find(p => p.id === id), start: m.squad.startCells[i] }));
  return { ...m, operatives };
}
