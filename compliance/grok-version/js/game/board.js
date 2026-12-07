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
    const pc = c, pr = r;
    const e2 = 2 * err;
    let nc = c, nr = r;
    if (e2 > -dr) { err -= dr; nc += sc; }
    if (e2 < dc) { err += dc; nr += sr; }
    if (nc !== pc && nr !== pr) {
      if (edgeBlocksSight(edgeBetween(map, pc, pr, nc, pr)) || edgeBlocksSight(edgeBetween(map, pc, pr, pc, nr))) return false;
    } else if (edgeBlocksSight(edgeBetween(map, pc, pr, nc, nr))) return false;
    c = nc; r = nr;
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

/**
 * Edge walls (m04 onwards). Stored once, as the N edge or the W edge of a cell.
 * The S edge of (c,r) is the N edge of (c,r+1). The E edge of (c,r) is the W edge of (c+1,r).
 */
export function edgeBetween(map, c0, r0, c1, r1) {
  const edges = map && map.edges;
  if (!edges || !edges.length) return null;
  let side, c, r;
  if (c0 === c1 && r1 === r0 + 1) { side = 'n'; c = c1; r = r1; }
  else if (c0 === c1 && r0 === r1 + 1) { side = 'n'; c = c0; r = r0; }
  else if (r0 === r1 && c1 === c0 + 1) { side = 'w'; c = c1; r = r1; }
  else if (r0 === r1 && c0 === c1 + 1) { side = 'w'; c = c0; r = r0; }
  else return null;
  return edges.find(e => e.c === c && e.r === r && e.side === side) || null;
}

export function edgeBlocksMove(edge) {
  if (!edge) return false;
  if (edge.blocksMove === false) return false;
  if (edge.kind === 'post') return false;
  if (edge.kind === 'wall' || edge.kind === 'window') return true;
  if (edge.kind === 'door') return edge.state !== 'open';
  return !!edge.blocksMove;
}

export function edgeBlocksSight(edge) {
  if (!edge) return false;
  if (edge.blocksSight === false) return false;
  if (edge.blocksSight === true) return true;
  if (edge.kind === 'post') return false;
  if (edge.kind === 'wall' || edge.kind === 'window') return true;
  if (edge.kind === 'door') return edge.state !== 'open';
  return false;
}
