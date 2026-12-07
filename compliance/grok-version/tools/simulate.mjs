/**
 * simulate.mjs - plays a mission many times with simple scripted strategies, per squad and per route.
 *   node tools/simulate.mjs [games=1000] [missionFile=missions/m01-form-14b.json]
 *   node tools/simulate.mjs --turn-limit 1000 --games 20 --campaign
 *   node tools/simulate.mjs --limit-study --games 500 --turn-limit 1000
 * --turn-limit is a sim override. The mission file is not rewritten.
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
import { createLadder, presentLadder, applyMissionResult } from '../js/game/campaign.js';
import { prepareMission } from '../js/game/mission.js';
import ladderFile from '../data/campaigns.json' with { type: 'json' };
import { key, inBounds, enterCost, isAdjacent } from '../js/game/board.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = f => JSON.parse(readFileSync(path.join(ROOT, f), 'utf8'));

/* ------------------------------------------------------------- movement helpers */
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const solid = (s, c, r, loc = null) => !inBounds(s.mission.map, c, r) || enterCost(s.mission.map, c, r) === Infinity || !!targetAt(s, c, r, loc) || propBlocksMove(propAt(s, c, r, loc), s.turn);

/** Free cells next to an entity (where an operative could stand to act on it). */
export const standCells = (s, e) => DIRS.map(([dc, dr]) => [e.c + dc, e.r + dr]).filter(([c, r]) => !solid(s, c, r, e.location || null));

/** Path length from every cell to the nearest goal, ignoring operatives (a heuristic). */
function distField(s, goals, loc = null) {
  const d = {}, q = [];
  for (const [c, r] of goals) { d[key(c, r)] = 0; q.push([c, r]); }
  while (q.length) {
    const [c, r] = q.shift();
    for (const [dc, dr] of DIRS) {
      const nc = c + dc, nr = r + dr, k = key(nc, nr);
      if (d[k] !== undefined || solid(s, nc, nr, loc)) continue;
      d[k] = d[key(c, r)] + enterCost(s.mission.map, nc, nr); q.push([nc, nr]);
    }
  }
  return d;
}

/** Move toward the nearest goal cell (stop on it if reachable). */
function moveToward(s, op, goals) {
  if (!goals.length) return;
  if (goals.some(([c, r]) => c === op.c && r === op.r)) return;
  const reach = R.reachable(s, op), H = distField(s, goals, op.location || null);
  let best = null;
  for (const k in reach.dist) {
    const [c, r] = k.split(',').map(Number);
    if (opAt(s, c, r, op.location || null) && k !== key(op.c, op.r)) continue;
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

function onBoard(mission) {
  return !!(mission && mission.locations && mission.locations[0] && mission.locations[0].board);
}

function branchesOf(mission) {
  const out = [];
  for (const w of mission.win || []) {
    const kids = w.type === 'anyOf' ? (w.of || []) : [w];
    for (const b of kids) if (b && (b.route || b.type)) out.push(b);
  }
  return out;
}

function leavesOf(cond) {
  if (!cond) return [];
  if (cond.type === 'allOf' || cond.type === 'anyOf') return (cond.of || []).flatMap(leavesOf);
  return [cond];
}

function optionSets(flag) {
  return (opt) => !!(opt && opt.ok && opt.ok.setFlag === flag);
}

/** The role that can file the cards this branch asks for. Read from the option catalogue. */
function primaryRole(branch, catalog) {
  const opts = (catalog && catalog.options) || [];
  const goals = leavesOf(branch);
  const flag = goals.find(g => g.type === 'flag');
  if (flag) {
    const card = opts.find(o => optionSets(flag.flag)(o) && o.role && o.role !== 'any');
    if (card) return card.role;
  }
  if (goals.some(g => g.type === 'targetRemoved')) {
    const card = opts.find(o => o.ok && o.ok.remove && o.role && o.role !== 'any');
    if (card) return card.role;
  }
  if (goals.some(g => g.type === 'siteCompliance' || g.type === 'targetCompliance')) return 'talker';
  return null;
}

function boardRoutes(mission, catalog) {
  const out = {};
  for (const b of branchesOf(mission)) {
    const name = b.route || b.type;
    out[name] = { branch: b, need: primaryRole(b, catalog) };
  }
  return out;
}

function focusList(s, routeName) {
  const all = branchesOf(s.mission);
  const chosen = routeName && routeName !== 'any' ? all.filter(b => (b.route || b.type) === routeName) : all;
  const use = chosen.length ? chosen : all;
  const open = [];
  for (const b of use) {
    for (const g of leavesOf(b)) {
      if (g.beforeTurn != null && s.turn > g.beforeTurn) continue;
      if (!R.conditionMet(s, g)) open.push(g);
    }
  }
  return open;
}

function entityAt(s, id) {
  return (s.targets && s.targets[id]) || (s.props && s.props[id]) || null;
}

function siteTargets(s, focus) {
  const list = s.targetOrder.map(id => s.targets[id]).filter(t => t && !t.removed && t.kind !== 'guard' && t.location === focus.location && t.compliance < (focus.atLeast || 100));
  list.sort((a, b) => a.compliance - b.compliance);
  const reachable = list.filter(t => standCells(s, t).length);
  return reachable.length ? reachable : list;
}

function focusPlace(s, focus) {
  if (!focus) return null;
  if (focus.type === 'siteCompliance') {
    const list = s.targetOrder.map(id => s.targets[id]).filter(t => t && !t.removed && t.kind !== 'guard' && t.location === focus.location && t.compliance < (focus.atLeast || 100));
    list.sort((a, b) => a.compliance - b.compliance);
    const reachable = list.filter(t => standCells(s, t).length);
    return (reachable[0] || list[0]) || null;
  }
  if (focus.target) return entityAt(s, focus.target);
  if (focus.type === 'flag') {
    const opts = Object.values(s.options).filter(optionSets(focus.flag));
    const kinds = new Set(opts.flatMap(o => o.kinds || []));
    const people = s.targetOrder.map(id => s.targets[id]).filter(t => t && !t.removed && (kinds.has(t.kind) || kinds.has(t.id)));
    if (people[0]) return people[0];
    return Object.values(s.props).find(p => kinds.has(p.interact) || kinds.has(p.prop) || kinds.has(p.id)) || null;
  }
  return null;
}

function exitOpen(s, ex) {
  if (!ex || !(ex.state === 'locked' || ex.locked)) return true;
  const ids = (ex.requires && ex.requires.anyOf) || [];
  return ids.some(id => id === 'unlocked' ? s.flags.unlocked : s.flags['option.' + id]);
}

function hopToward(s, fromId, toId) {
  if (!fromId || !toId || fromId === toId) return null;
  const locs = s.mission.playLocations || [];
  const byId = Object.fromEntries(locs.map(l => [l.id, l]));
  const prev = { [fromId]: null };
  const q = [fromId];
  while (q.length) {
    const id = q.shift();
    if (id === toId) break;
    for (const ex of (byId[id] && byId[id].exits) || []) {
      if (!ex.to || ex.to === 'out' || ex.to === 'exit') continue;
      if (prev[ex.to] !== undefined) continue;
      prev[ex.to] = id;
      q.push(ex.to);
    }
  }
  if (prev[toId] === undefined) return null;
  let step = toId;
  while (prev[step] && prev[step] !== fromId) step = prev[step];
  return ((byId[fromId] && byId[fromId].exits) || []).find(e => e.to === step) || null;
}

function optionBearer(s, op, ids) {
  const opts = (ids || []).map(id => s.options[id]).filter(Boolean);
  const kinds = new Set(opts.flatMap(o => o.kinds || []));
  const people = s.targetOrder.map(id => s.targets[id]).filter(t => t && !t.removed && (!op.location || t.location === op.location) && kinds.has(t.kind));
  if (people[0]) return people[0];
  return Object.values(s.props).find(p => (!op.location || p.location === op.location) && (kinds.has(p.interact) || kinds.has(p.prop))) || null;
}

function cardScore(opt, focus, ent) {
  const ok = (opt && opt.ok) || {};
  let n = 0;
  if (focus && focus.type === 'flag' && ok.setFlag === focus.flag) n += 200;
  if (Array.isArray(ok.comp)) n += (ok.comp[0] + ok.comp[ok.comp.length - 1]) / 2;
  if (ok.remove && focus && focus.type === 'targetRemoved') n += 80;
  if (ok.unlock || ok.pickup) n += 6;
  const line = (focus && focus.atLeast) || 0;
  if (line && ent && typeof ent.compliance === 'number') {
    if (ent.compliance >= line) n -= 120;
    else n += line - ent.compliance;
  }
  const risk = { veryLow: 0, low: 1, moderate: 8, high: 16, veryHigh: 24 }[opt.risk] || 8;
  return n - risk - (opt.pc || 0) * 5;
}

function serves(opt, ent, focus) {
  if (!opt || !ent || !focus) return false;
  const ok = opt.ok || {};
  if (focus.type === 'flag') return ok.setFlag === focus.flag;
  if (focus.type === 'targetRemoved') return !!ok.remove && ent.id === focus.target;
  if (focus.type === 'targetCompliance') return !!ok.comp && ent.id === focus.target;
  if (focus.type === 'siteCompliance') return !!ok.comp && ent.location === focus.location && ent.kind !== 'guard';
  return !!ok.comp || !!ok.setFlag;
}

/** Follow one win branch from the mission file: travel to its place, then file the card that moves it. */
function playBoard(s, routeName) {
  let guard = 0;
  const cap = (s.mission.turnLimit || 12) + 2;
  while (!s.outcome && guard++ < cap) {
    const open = focusList(s, routeName);
    const focus = open[0] || null;
    const hinted = focusPlace(s, focus);
    const goalLoc = (focus && focus.type === 'siteCompliance' && focus.location) || (hinted && hinted.location) || null;
    if (goalLoc && s.opOrder.some(id => s.ops[id].location === goalLoc)) R.switchView(s, goalLoc);
    const crowd = focus && focus.type === 'siteCompliance' ? siteTargets(s, focus) : [];
    const place = crowd[0] || hinted;
    s.opOrder.forEach((id, i) => {
      const op = s.ops[id];
      if (!op || op.transit) return;
      if (op.location && op.location !== s.view) R.switchView(s, op.location);
      if (goalLoc && op.location !== goalLoc) {
        const ex = hopToward(s, op.location, goalLoc);
        if (ex && !exitOpen(s, ex)) {
          op.needOption = (ex.requires && ex.requires.anyOf) || [];
          const bearer = optionBearer(s, op, op.needOption);
          if (bearer) moveToward(s, op, standCells(s, bearer));
        } else if (ex) R.travelOperative(s, id, ex.id);
        return;
      }
      op.needOption = null;
      const mine = crowd[i] || crowd[0] || place;
      if (mine && mine.c != null) moveToward(s, op, standCells(s, mine));
    });
    P.endMovement(s);
    const still = focusList(s, routeName);
    const now = still[0] || focus;
    for (const id of s.opOrder) {
      const op = s.ops[id];
      if (!op || op.dir) continue;
      if (op.needOption && op.needOption.length) {
        const want = new Set(op.needOption);
        const cards = avail(s, op);
        const keyCard = cards.find(c => want.has(c.opt));
        const bearer = optionBearer(s, op, op.needOption);
        const raise = !keyCard && bearer && cards
          .filter(c => c.target === bearer.id && s.options[c.opt] && s.options[c.opt].ok && s.options[c.opt].ok.comp)
          .sort((a, b) => cardScore(s.options[b.opt], focus, bearer) - cardScore(s.options[a.opt], focus, bearer))[0];
        const pick = keyCard || raise;
        if (pick && R.lockDirective(s, id, pick.opt, pick.target)) continue;
      }
      let best = null;
      for (const ch of avail(s, op)) {
        const opt = s.options[ch.opt];
        const ent = entityAt(s, ch.target);
        if (!serves(opt, ent, now)) continue;
        const score = cardScore(opt, now, ent);
        if (!best || score > best.score) best = { ...ch, score };
      }
      if (!best || !R.lockDirective(s, id, best.opt, best.target)) R.lockDirective(s, id, 'pass');
    }
    P.lockAndResolve(s);
    if (s.outcome) break;
    P.runOpposition(s);
    if (s.outcome) break;
    P.nextTurn(s);
  }
  if (!s.outcome) s.outcome = { result: 'lose', reason: 'Time has run out.' };
  if (process.env.SIMLOG) console.log(s.log.slice().reverse().map(l => l.t + ' ' + l.text).join('\n'));
  return { win: s.outcome.result === 'win', route: s.outcome.route, reason: s.outcome.reason, turn: s.turn, pc: s.pc, po: s.po, id: s.mission.id };
}

function kitFor(mission) {
  return { routes: ROUTES, jobs: JOBS };
}

/** Strategy per route: which job each role takes (first matching role in the squad). */
const ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', paper: 'supportClerk', scout: 'supportClerk', enforcer: 'supportClerk' } },
  'persuasion+custody': { need: 'talker', jobs: { talker: 'persuade', enforcer: 'custodyThenPresence', paper: 'supportClerk', scout: 'supportClerk' } },
  documentation: { need: 'paper', jobs: { paper: 'clerkPaper', scout: 'opener', enforcer: 'opener', talker: 'keyholder' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'remover', scout: 'supportPressure', paper: 'supportPressure', talker: 'supportPressure' } }
};

/** One scripted game. `trace` (optional array) receives one entry per turn: {moves:[[op,c,r]], dirs:[[op,opt,target]]},
 *  used by the headless-browser check to replay the same game through the UI. */
export function playOnce(mission, catalog, props, squad, route, seed, trace, turnLimit) {
  const s = createState(SQ.buildMission(mission, squad), catalog, seed, props);
  // A sim flag only. The mission file and the prepared copy's source stay as written.
  if (turnLimit != null) s.mission.turnLimit = turnLimit;
  P.startMission(s);
  if (onBoard(mission)) return playBoard(s, route);
  const kit = kitFor(mission);
  const plan = kit.routes[route];
  while (!s.outcome) {
    const tr = { moves: [], dirs: [] };
    if (trace) trace.push(tr);
    for (let pass = 0; pass < 2; pass++) for (const id of s.opOrder) {
      const op = s.ops[id], c0 = op.c, r0 = op.r;
      moveToward(s, op, kit.jobs[plan.jobs[op.role]].goals(s, op));
      if (op.c !== c0 || op.r !== r0) tr.moves.push([id, op.c, op.r]);
    }
    P.endMovement(s);
    for (const id of s.opOrder) {
      const op = s.ops[id]; if (!op.targets.length) continue;
      const ch = kit.jobs[plan.jobs[op.role]].act(s, op, avail(s, op));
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

export function simulate({ games = 1000, missionFile = 'missions/m01-form-14b.json', turnLimit = null } = {}) {
  const mission = prepareMission(J(missionFile)), catalog = J('missions/options.json'), props = J('data/props.json').props;
  const pool = mission.squad.pool, rows = [];
  const routes = onBoard(mission) ? boardRoutes(mission, catalog) : kitFor(mission).routes;
  for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
    const a = pool[i], b = pool[j], roles = [a.role, b.role];
    const row = { squad: `${a.id}+${b.id}`, roles: roles.join('+'), routes: {} };
    for (const [name, plan] of Object.entries(routes)) {
      if (plan.need && !roles.includes(plan.need)) continue;
      let best = null;
      for (const order of [[a.id, b.id], [b.id, a.id]]) {                    // both pick orders (start cells); keep the better
        let w = 0, pcSum = 0, poSum = 0, turnSum = 0; const by = {};
        for (let sd = 1; sd <= games; sd++) {
          const r = playOnce(mission, catalog, props, order, name, sd, null, turnLimit);
          if (r.win && r.route === name) { w++; by[r.route] = (by[r.route] || 0) + 1; pcSum += r.pc; poSum += r.po; turnSum += r.turn; }
        }
        const res = { order: order.join('>'), win: w / games, byRoute: by, avgPc: w ? pcSum / w : 0, avgPo: w ? poSum / w : 0, avgTurn: w ? turnSum / w : 0 };
        if (!best || res.win > best.win) best = res;
      }
      row.routes[name] = best;
    }
    const rates = Object.values(row.routes).map(r => r.win);
    row.best = rates.length ? Math.max(...rates) : 0;
    rows.push(row);
  }
  return rows;
}

/** Play the ladder order with the same bot, and report a win rate for each mission. */
export function playCampaign(games = 1, turnLimit = null) {
  const catalog = J('missions/options.json'), props = J('data/props.json').props;
  const def = ladderFile.ladder;
  const wins = {};
  const played = [];
  for (const id of def.missions) wins[id] = 0;
  for (let g = 1; g <= games; g++) {
    const camp = presentLadder(createLadder(def));
    for (const id of def.missions) {
      const mission = prepareMission(J('missions/' + id + '.json'));
      const pool = (mission.squad.pool || []).filter(p => !p.refused);
      const size = (mission.squad && mission.squad.size) || 2;
      let squad = pool.slice(0, size).map(p => p.id);
      let bestCover = -1;
      let bestHasEnforcer = false;
      for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length && size === 2; j++) {
        const roles = [pool[i].role, pool[j].role];
        const cover = branchesOf(mission).filter(b => roles.includes(primaryRole(b, catalog))).length;
        const hasEnforcer = roles.includes('enforcer');
        if (cover > bestCover || (cover === bestCover && hasEnforcer && !bestHasEnforcer)) {
          bestCover = cover; bestHasEnforcer = hasEnforcer; squad = [pool[i].id, pool[j].id];
        }
      }
      const roles = new Set(squad.map(id => (pool.find(p => p.id === id) || {}).role));
      const fit = branchesOf(mission).filter(b => roles.has(primaryRole(b, catalog)));
      const rank = b => leavesOf(b).some(g => g.type === 'targetRemoved') ? 0 : leavesOf(b).some(g => g.type === 'targetCompliance') ? 1 : leavesOf(b).some(g => g.type === 'siteCompliance') ? 2 : 3;
      fit.sort((a, b) => rank(a) - rank(b) || leavesOf(a).length - leavesOf(b).length);
      const route = (fit[0] && (fit[0].route || fit[0].type)) || 'any';
      const result = playOnce(mission, catalog, props, squad, route, g, null, turnLimit);
      if (result.win) wins[id]++;
      applyMissionResult(camp, {
        missionId: id, won: result.win, route: result.route, po: result.po, poStart: result.po, heat: camp.heat, alert: 1,
        operatives: squad.map(op => ({ id: op, condition: 'fit', exhausted: {} })),
      });
      played.push({ id, win: result.win, route: result.route, turn: result.turn, game: g });
    }
  }
  const rates = {};
  for (const id of def.missions) rates[id] = wins[id] / games;
  return { played, rates, wins, games };
}

function pairFor(pool, role) {
  const have = pool.filter(p => !role || p.role === role);
  const lead = have[0] || pool[0];
  const other = pool.find(p => p !== lead);
  if (!lead || !other) return null;
  return [lead.id, other.id];
}

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[idx];
}

/**
 * Seeds 1..games. The turn cap is the sim override; the file's turnLimit is only read.
 * One row per mission: the route this bot wins most often, plus whether any route ever wins.
 */
export function limitStudy({ games = 500, turnLimit = 1000 } = {}) {
  const catalog = J('missions/options.json'), props = J('data/props.json').props;
  const ids = ['m01-form-14b', 'm02-wellness-inspection', 'm03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'];
  const seeds = Array.from({ length: games }, (_, i) => i + 1);
  const rows = [];
  for (const id of ids) {
    const raw = J('missions/' + id + '.json');
    const fileLimit = raw.turnLimit;
    const mission = prepareMission(raw);
    const pool = mission.squad.pool.filter(p => !p.refused);
    const byRoute = {};
    for (const [name, plan] of Object.entries(boardRoutes(mission, catalog))) {
      const squad = pairFor(pool, plan.need);
      const turns = [];
      if (squad) for (const seed of seeds) {
        const r = playOnce(mission, catalog, props, squad, name, seed, null, turnLimit);
        if (r.win && r.route === name) turns.push(r.turn);
      }
      turns.sort((a, b) => a - b);
      byRoute[name] = {
        squad: squad ? squad.join('+') : null,
        wins: turns.length,
        atFile: turns.filter(t => t <= fileLimit).length,
        turns,
      };
    }
    const ranked = Object.entries(byRoute).sort((a, b) => b[1].wins - a[1].wins || (a[1].turns[0] || 1e9) - (b[1].turns[0] || 1e9));
    const [bestName, best] = ranked[0] || [null, { wins: 0, atFile: 0, turns: [], squad: null }];
    const ever = ranked.some(([, row]) => row.wins > 0);
    rows.push({
      id, fileLimit, games: seeds.length, turnLimit, ever,
      best: bestName,
      squad: best.squad,
      wins: best.wins,
      atFile: best.atFile,
      min: best.turns[0] ?? null,
      median: percentile(best.turns, 0.5),
      p90: percentile(best.turns, 0.9),
      routes: Object.fromEntries(ranked.map(([name, row]) => [name, { wins: row.wins, atFile: row.atFile, squad: row.squad, min: row.turns[0] ?? null }])),
    });
    if (raw.turnLimit !== fileLimit) throw new Error('limit study wrote ' + id);
  }
  return rows;
}

function readArgs(argv) {
  const out = { games: 20, campaign: false, file: null, turnLimit: null, study: false };
  const rest = argv.slice(2);
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--campaign' || a === 'campaign') out.campaign = true;
    else if (a === '--limit-study') out.study = true;
    else if (a === '--games') out.games = +(rest[++i] || 20);
    else if (a.startsWith('--games=')) out.games = +a.slice('--games='.length);
    else if (a === '--turn-limit') out.turnLimit = +(rest[++i] || 0);
    else if (a.startsWith('--turn-limit=')) out.turnLimit = +a.slice('--turn-limit='.length);
    else if (!a.startsWith('--') && /^\d+$/.test(a)) out.games = +a;
    else if (!a.startsWith('--')) out.file = a;
  }
  if (out.turnLimit != null && !(out.turnLimit > 0)) out.turnLimit = null;
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('simulate.mjs')) {
  const args = readArgs(process.argv);
  if (args.study) {
    const rows = limitStudy({ games: args.games, turnLimit: args.turnLimit || 1000 });
    console.log(['mission', 'file', 'cap', 'route', 'squad', 'wins', 'min', 'median', 'p90', 'at file'].join('\t'));
    for (const row of rows) {
      console.log([row.id, row.fileLimit, row.turnLimit, row.best, row.squad, row.wins + '/' + row.games, row.min ?? '-', row.median ?? '-', row.p90 ?? '-', row.atFile + '/' + row.games].join('\t'));
      for (const [name, route] of Object.entries(row.routes)) console.log('  ' + name + '  ' + route.wins + '/' + row.games + '  at file ' + route.atFile + '  min ' + (route.min ?? '-') + '  ' + route.squad);
    }
    process.exit(0);
  }
  if (args.campaign) {
    const r = playCampaign(args.games, args.turnLimit);
    console.log('games ' + r.games + (args.turnLimit ? '  turn-limit ' + args.turnLimit : ''));
    for (const [id, rate] of Object.entries(r.rates)) {
      const line = `${id}  ${(rate * 100).toFixed(1)}%`;
      console.log(rate === 0 ? line + '  balance: a squad that can file the route still did not win' : line);
    }
    process.exit(0);
  }
  const games = args.games;
  const rows = simulate({ games, turnLimit: args.turnLimit, ...(args.file ? { missionFile: args.file } : {}) });
  for (const r of rows) {
    console.log(`${r.squad.padEnd(6)} ${r.roles.padEnd(16)} best ${(r.best * 100).toFixed(1)}%`);
    for (const [n, x] of Object.entries(r.routes)) console.log(`    ${n.padEnd(20)} ${(x.win * 100).toFixed(1).padStart(5)}%  order ${x.order}  wins by ${JSON.stringify(x.byRoute)}  avg turn ${x.avgTurn.toFixed(2)} PC ${x.avgPc.toFixed(1)} PO ${x.avgPo.toFixed(1)}`);
  }
}
