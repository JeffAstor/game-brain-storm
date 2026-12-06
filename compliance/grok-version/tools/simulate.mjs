/**
 * simulate.mjs - plays a mission many times with simple scripted strategies, per squad and per route.
 *   node tools/simulate.mjs [games=1000] [missionFile=m00-test-notice.json]
 * Uses only the DOM-free rules (js/game/*). Strategies are deliberately plain: walk to the right place,
 * file the obvious directive, retry on failure. A thoughtful player should do at least as well.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createState, opAt, targetAt, propAt, propBlocksMove } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';
import { key, inBounds, enterCost, isAdjacent } from '../js/game/board.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = f => JSON.parse(readFileSync(path.join(ROOT, f), 'utf8'));

/* ------------------------------------------------------------- movement helpers */
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const solid = (s, c, r) => !inBounds(s.mission.map, c, r) || enterCost(s.mission.map, c, r) === Infinity || !!targetAt(s, c, r) || propBlocksMove(propAt(s, c, r));

/** Free cells next to an entity (where an operative could stand to act on it). */
export const standCells = (s, e) => DIRS.map(([dc, dr]) => [e.c + dc, e.r + dr]).filter(([c, r]) => !solid(s, c, r));

/** Path length from every cell to the nearest goal, ignoring operatives (a heuristic). */
function distField(s, goals) {
  const d = {}, q = [];
  for (const [c, r] of goals) { d[key(c, r)] = 0; q.push([c, r]); }
  while (q.length) {
    const [c, r] = q.shift();
    for (const [dc, dr] of DIRS) {
      const nc = c + dc, nr = r + dr, k = key(nc, nr);
      if (d[k] !== undefined || solid(s, nc, nr)) continue;
      d[k] = d[key(c, r)] + enterCost(s.mission.map, nc, nr); q.push([nc, nr]);
    }
  }
  return d;
}

/** Move toward the nearest goal cell (stop on it if reachable). */
function moveToward(s, op, goals) {
  if (!goals.length) return;
  if (goals.some(([c, r]) => c === op.c && r === op.r)) return;
  const reach = R.reachable(s, op), H = distField(s, goals);
  let best = null;
  for (const k in reach.dist) {
    if (opAt(s, ...k.split(',').map(Number)) && k !== key(op.c, op.r)) continue;
    const h = H[k]; if (h === undefined) continue;
    if (!best || h < best.h || (h === best.h && reach.dist[k] < best.d)) best = { k, h, d: reach.dist[k] };
  }
  if (best && best.k !== key(op.c, op.r)) { const [c, r] = best.k.split(',').map(Number); R.moveOperative(s, op.id, c, r); }
}

/* ------------------------------------------------------------- directive helpers */
function avail(s, op) {
  const out = [];
  for (const t of op.targets) for (const o of R.optionsFor(s, op, t)) out.push({ opt: o.id, target: t.id });
  return out;
}
const pick = (list, ...prefs) => { for (const p of prefs) { const [o, t] = p.split('@'); const hit = list.find(x => x.opt === o && (!t || x.target === t)); if (hit) return hit; } return null; };

/* ------------------------------------------------------------- jobs */
/** A job = {goals(s,op) -> cells, act(s,op,list) -> choice|null}. */
const ent = (s, id) => s.targets[id] || s.props[id];
const carrier = s => s.opOrder.map(i => s.ops[i]).find(o => o.carry.includes('register')) || null;

const JOBS = {
  // Persuasion: Talker works the clerk. Stipend while PC allows; ministerial guidance when Paper is beside.
  persuade: {
    goals: s => standCells(s, ent(s, 'clerk')),
    act: (s, op, l) => pick(l, ...(s.pc >= 4 ? ['t_stipend@clerk'] : []), 't_cite@clerk', 't_present@clerk')
  },
  // Documentation, Talker part: raise the clerk to 60, then ask for the key; afterwards keep persuading.
  keyholder: {
    goals: s => standCells(s, ent(s, 'clerk')),
    act: (s, op, l) => pick(l, 't_key@clerk', ...(s.pc >= 4 ? ['t_stipend@clerk'] : []), 't_present@clerk')
  },
  // Support at the clerk: countersign (Paper), presence (Enforcer), observe (Scout, from range).
  supportClerk: {
    goals: (s, op) => op.role === 'scout' ? (s.intel.clerk ? [] : standCells(s, ent(s, 'clerk')).concat([[6, 3], [6, 4], [5, 3]])) : standCells(s, ent(s, 'clerk')),
    act: (s, op, l) => pick(l, 'p_counter@clerk', 'e_presence@clerk', ...(s.intel.clerk ? ['s_observe@org'] : ['s_observe@clerk']))
  },
  // Persuasion with an Enforcer who removes the organiser (stops the drain) and then adds presence.
  custodyThenPresence: {
    goals: s => s.targets.org.removed ? standCells(s, ent(s, 'clerk')) : standCells(s, ent(s, 'org')),
    act: (s, op, l) => pick(l, 'e_custody@org', 'e_presence@clerk')
  },
  // Open the archive back door from the street.
  opener: {
    goals: s => s.props.d_arch.state === 'locked' ? [[2, 5]] : (carrier(s) || !s.props.cab.holds.length ? [] : standCells(s, ent(s, 'cab'))),
    act: (s, op, l) => pick(l, 's_pick@d_arch', 'e_force@d_arch', 'x_search@cab')
  },
  // Paper: search if nobody else will, then amend at the records desk (next to the carrier).
  clerkPaper: {
    goals: (s, op) => {
      if (s.props.d_arch.state === 'locked') return [[2, 5], [3, 5], [2, 6]];
      const c = carrier(s);
      if (!c) return standCells(s, ent(s, 'cab'));
      const desk = standCells(s, ent(s, 'rdesk'));
      if (c === op) return desk;
      const both = desk.filter(([x, y]) => isAdjacent({ c: x, r: y }, c));
      return both.length ? both : desk;
    },
    act: (s, op, l) => pick(l, 'p_amend@rdesk', 'x_search@cab')
  },
  // Pressure: remove the organiser, then radio the Administration Order.
  remover: {
    goals: s => s.targets.org.removed ? standCells(s, ent(s, 'radio')) : standCells(s, ent(s, 'org')),
    act: (s, op, l) => pick(l, 'e_transmit@radio', 'e_custody@org')
  },
  // Pressure support: Scout observes the organiser, Paper countersigns custody paperwork, Talker keeps the clerk busy.
  supportPressure: {
    goals: (s, op) => op.role === 'talker' ? standCells(s, ent(s, 'clerk'))
      : op.role === 'scout' ? (s.intel.org ? [] : [[6, 3], [6, 4], [5, 3]])
      : (s.targets.org.removed ? [] : standCells(s, ent(s, 'org'))),
    act: (s, op, l) => pick(l, 's_observe@org', 'p_counter@org', ...(s.pc >= 6 ? ['t_stipend@clerk'] : []), 't_present@clerk')
  }
};

/** Strategy per route: which job each role takes (first matching role in the squad). */
const ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', paper: 'supportClerk', scout: 'supportClerk', enforcer: 'supportClerk' } },
  'persuasion+custody': { need: 'talker', jobs: { talker: 'persuade', enforcer: 'custodyThenPresence', paper: 'supportClerk', scout: 'supportClerk' } },
  documentation: { need: 'paper', jobs: { paper: 'clerkPaper', scout: 'opener', enforcer: 'opener', talker: 'keyholder' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'remover', scout: 'supportPressure', paper: 'supportPressure', talker: 'supportPressure' } }
};

/** One scripted game. `trace` (optional array) receives one entry per turn: {moves:[[op,c,r]], dirs:[[op,opt,target]]},
 *  used by the headless-browser check to replay the same game through the UI. */
export function playOnce(mission, catalog, props, squad, route, seed, trace) {
  const s = createState(SQ.buildMission(mission, squad), catalog, seed, props);
  P.startMission(s);
  const plan = ROUTES[route];
  while (!s.outcome) {
    const tr = { moves: [], dirs: [] };
    if (trace) trace.push(tr);
    for (let pass = 0; pass < 2; pass++) for (const id of s.opOrder) {
      const op = s.ops[id], c0 = op.c, r0 = op.r;
      moveToward(s, op, JOBS[plan.jobs[op.role]].goals(s, op));
      if (op.c !== c0 || op.r !== r0) tr.moves.push([id, op.c, op.r]);
    }
    P.endMovement(s);
    for (const id of s.opOrder) {
      const op = s.ops[id]; if (!op.targets.length) continue;
      const ch = JOBS[plan.jobs[op.role]].act(s, op, avail(s, op));
      if (!ch || !R.lockDirective(s, id, ch.opt, ch.target)) { R.lockDirective(s, id, 'pass'); tr.dirs.push([id, 'pass', null]); }
      else tr.dirs.push([id, ch.opt, ch.target]);
    }
    P.lockAndResolve(s);
    if (s.outcome) break;
    P.runOpposition(s);
    if (s.outcome) break;
    P.nextTurn(s);
  }
  if (process.env.SIMLOG) console.log(s.log.slice().reverse().map(l => l.t + " " + l.text).join("\n"));
  return { win: s.outcome.result === 'win', route: s.outcome.route, reason: s.outcome.reason, turn: s.turn, pc: s.pc, po: s.po };
}

export function simulate({ games = 1000, missionFile = 'm00-test-notice.json' } = {}) {
  const mission = J('missions/' + missionFile), catalog = J('missions/options.json'), props = J('data/props.json').props;
  const pool = mission.squad.pool, rows = [];
  for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
    const a = pool[i], b = pool[j], roles = [a.role, b.role];
    const row = { squad: `${a.id}+${b.id}`, roles: roles.join('+'), routes: {} };
    for (const [name, plan] of Object.entries(ROUTES)) {
      if (!roles.includes(plan.need)) continue;
      let best = null;
      for (const order of [[a.id, b.id], [b.id, a.id]]) {                    // both pick orders (start cells); keep the better
        let w = 0, pcSum = 0, poSum = 0, turnSum = 0; const by = {};
        for (let sd = 1; sd <= games; sd++) {
          const r = playOnce(mission, catalog, props, order, name, sd);
          if (r.win) { w++; by[r.route] = (by[r.route] || 0) + 1; pcSum += r.pc; poSum += r.po; turnSum += r.turn; }
        }
        const res = { order: order.join('>'), win: w / games, byRoute: by, avgPc: w ? pcSum / w : 0, avgPo: w ? poSum / w : 0, avgTurn: w ? turnSum / w : 0 };
        if (!best || res.win > best.win) best = res;
      }
      row.routes[name] = best;
    }
    row.best = Math.max(...Object.values(row.routes).map(r => r.win));
    rows.push(row);
  }
  return rows;
}

if (process.argv[1] && process.argv[1].endsWith('simulate.mjs')) {
  const games = +(process.argv[2] || 1000);
  const rows = simulate({ games, missionFile: process.argv[3] });
  for (const r of rows) {
    console.log(`${r.squad.padEnd(6)} ${r.roles.padEnd(16)} best ${(r.best * 100).toFixed(1)}%`);
    for (const [n, x] of Object.entries(r.routes)) console.log(`    ${n.padEnd(20)} ${(x.win * 100).toFixed(1).padStart(5)}%  order ${x.order}  wins by ${JSON.stringify(x.byRoute)}  avg turn ${x.avgTurn.toFixed(2)} PC ${x.avgPc.toFixed(1)} PO ${x.avgPo.toFixed(1)}`);
  }
}
