/**
 * board.js — grid geometry helpers. Pure functions, no DOM.
 * A "map" is the mission's `map` object: { size:{cols,rows}, legend, layout[] }.
 */

export const key = (c, r) => c + ',' + r;

export function inBounds(map, c, r) {
  return c >= 0 && r >= 0 && c < map.size.cols && r < map.size.rows;
}

/** Legend entry for a cell (or null when out of bounds). */
export function cellDef(map, c, r) {
  if (!inBounds(map, c, r)) return null;
  return map.legend[map.layout[r].charAt(c)] || null;
}

/** Movement cost to ENTER a cell; Infinity when impassable. */
export function enterCost(map, c, r) {
  const d = cellDef(map, c, r);
  return d && typeof d.cost === 'number' ? d.cost : Infinity;
}

/** Two tokens are adjacent when they share a side (no diagonals). */
export function isAdjacent(a, b) {
  return Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1;
}

export const manhattan = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r);

/** Bresenham walk: true when no sight-blocking cell lies strictly between the endpoints.
 *  `extra(c,r)` (optional) returns true for cells blocked by something on top of the terrain (a closed door, tall shelving). */
function clearLine(map, c0, r0, c1, r1, extra) {
  const dc = Math.abs(c1 - c0), dr = Math.abs(r1 - r0);
  const sc = c0 < c1 ? 1 : -1, sr = r0 < r1 ? 1 : -1;
  let err = dc - dr, c = c0, r = r0;
  while (!(c === c1 && r === r1)) {
    const e2 = 2 * err;
    if (e2 > -dr) { err -= dr; c += sc; }
    if (e2 < dc) { err += dc; r += sr; }
    if (c === c1 && r === r1) break;
    const d = cellDef(map, c, r);
    if (!d || d.blocksSight || (extra && extra(c, r))) return false;
  }
  return true;
}

/** Line of sight (diagonals allowed for sight). Checked from both ends so it is symmetric. */
export function hasLineOfSight(map, c0, r0, c1, r1, extra) {
  return clearLine(map, c0, r0, c1, r1, extra) || clearLine(map, c1, r1, c0, r0, extra);
}
