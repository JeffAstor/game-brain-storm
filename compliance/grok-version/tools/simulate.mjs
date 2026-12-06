/**
 * simulate.mjs - plays a mission many times with simple scripted strategies, per squad and per route.
 *   node tools/simulate.mjs [games=1000] [missionFile=missions/m01-form-14b.json]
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
import { createCampaign, travel, applyMissionResult, closeDay } from '../js/game/campaign.js';
import { asPlayable } from '../js/game/mission.js';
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

const M01_JOBS = {
  persuade: {
    goals: s => {
      const id = ['ostrova', 'draskovic', 'vey'].sort((a, b) => s.targets[a].compliance - s.targets[b].compliance)[0];
      return standCells(s, ent(s, id));
    },
    act: (s, op, l) => {
      const ids = ['ostrova', 'draskovic', 'vey'].sort((a, b) => s.targets[a].compliance - s.targets[b].compliance);
      return pick(l, ...ids.flatMap(id => [`t_stipend@${id}`, `t_present@${id}`, `t_cite@${id}`]), 's_observe@draskovic');
    }
  },
  supportM: {
    goals: (s, op) => op.role === 'scout' ? standCells(s, ent(s, 'draskovic')).concat([[4, 2], [6, 2]]) : standCells(s, ent(s, 'ostrova')),
    act: (s, op, l) => pick(l, 's_observe@draskovic', 'p_counter@ostrova', 'e_presence@ostrova', 'x_talk@vey')
  },
  papers: {
    goals: s => s.items.register.holder.op ? standCells(s, ent(s, 'draskovic')) : standCells(s, ent(s, 'cab1')),
    act: (s, op, l) => pick(l, 'p_sign@draskovic', 'x_search@cab1', 'p_file@cab2')
  },
  openerM: {
    goals: s => s.items.register.holder.op ? [] : standCells(s, ent(s, 'cab1')),
    act: (s, op, l) => pick(l, 'x_search@cab1', 's_observe@guard')
  },
  order: {
    goals: s => (s.flags.officeClear && s.props.desk.holds.length && (s.ops[s.opOrder.find(i => s.ops[i].role === 'scout' || s.ops[i].role === 'paper')] || {}).role)
      ? standCells(s, ent(s, 'desk')) : standCells(s, ent(s, 'draskovic')),
    act: (s, op, l) => pick(l, 'e_declare@draskovic', 'x_ledger@desk', 's_observe@draskovic')
  },
  ledger: {
    goals: s => s.flags.officeClear && s.props.desk.holds.length ? standCells(s, ent(s, 'desk')) : standCells(s, ent(s, 'draskovic')),
    act: (s, op, l) => pick(l, 'x_ledger@desk', 's_observe@draskovic', 'p_file@cab2')
  }
};

const M01_ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', paper: 'supportM', scout: 'supportM', enforcer: 'supportM' } },
  documentation: { need: 'paper', jobs: { paper: 'papers', scout: 'openerM', enforcer: 'openerM', talker: 'persuade' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'order', scout: 'ledger', paper: 'ledger', talker: 'persuade' } }
};

const M02_JOBS = {
  vote: {
    goals: s => standCells(s, ent(s, 'petra')),
    act: (s, op, l) => pick(l, 't_stipend@petra', 't_present@petra', 't_cite@w1', 't_present@w1', 't_present@w2')
  },
  stop: {
    goals: s => s.targets.petra.removed ? [] : standCells(s, ent(s, 'petra')),
    act: (s, op, l) => pick(l, 'e_custody@petra', 'e_poison@petra', 'e_presence@petra')
  },
  watchMill: {
    goals: s => standCells(s, ent(s, 'guard')),
    act: (s, op, l) => pick(l, 's_observe@petra', 's_observe@guard')
  }
};
const M02_ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'vote', enforcer: 'stop', scout: 'watchMill' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'stop', talker: 'vote', scout: 'watchMill' } },
  documentation: { need: 'talker', jobs: { talker: 'vote', enforcer: 'stop', scout: 'watchMill' } }
};

const M03_JOBS = {
  persuade: {
    goals: s => standCells(s, ent(s, 'foreman')),
    act: (s, op, l) => pick(l, 't_stipend@foreman', 't_present@foreman', 't_cite@foreman')
  },
  ledger: {
    goals: s => standCells(s, ent(s, 'smuggler')),
    act: (s, op, l) => pick(l, 'x_contraband@smuggler', 's_observe@smuggler')
  },
  stop: {
    goals: s => (s.targets.smuggler.removed ? [] : standCells(s, ent(s, 'smuggler'))),
    act: (s, op, l) => pick(l, 'e_custody@smuggler', 'e_presence@foreman')
  }
};
const M05_JOBS = {
  persuade: {
    goals: s => standCells(s, ent(s, 'ivo')),
    act: (s, op, l) => pick(l, 'x_affidavit@ivo', 't_stipend@ivo', 't_present@ivo', 't_cite@ivo')
  },
  file: {
    goals: s => standCells(s, ent(s, 'deputy')),
    act: (s, op, l) => pick(l, 'x_dossier@deputy', 'p_amend@deputy')
  },
  stop: {
    goals: s => (s.flags.ivoDetained ? [] : standCells(s, ent(s, 'ivo'))),
    act: (s, op, l) => pick(l, 'e_custody@ivo', 'e_presence@ivo')
  }
};
const M05_ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', enforcer: 'stop', scout: 'file' } },
  documentation: { need: 'talker', jobs: { talker: 'file', scout: 'file', enforcer: 'stop' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'stop', talker: 'persuade', scout: 'file' } }
};

const M04_JOBS = {
  persuade: {
    goals: s => standCells(s, ent(s, 'stationmaster')),
    act: (s, op, l) => pick(l, 't_stipend@stationmaster', 't_present@stationmaster', 't_cite@stationmaster')
  },
  file: {
    goals: s => standCells(s, ent(s, 'clerk')),
    act: (s, op, l) => pick(l, 'x_dossier@clerk', 's_observe@clerk')
  },
  stop: {
    goals: s => (s.targets.journalist.removed ? [] : standCells(s, ent(s, 'journalist'))),
    act: (s, op, l) => pick(l, 'e_custody@journalist', 'e_presence@journalist')
  }
};
const M04_ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', enforcer: 'stop', scout: 'file' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'stop', talker: 'persuade', scout: 'file' } },
  documentation: { need: 'talker', jobs: { talker: 'file', scout: 'file', enforcer: 'stop' } }
};

const M03_ROUTES = {
  persuasion: { need: 'talker', jobs: { talker: 'persuade', enforcer: 'stop', scout: 'ledger' } },
  pressure: { need: 'enforcer', jobs: { enforcer: 'stop', talker: 'persuade', scout: 'ledger' } },
  documentation: { need: 'scout', jobs: { scout: 'ledger', talker: 'persuade', enforcer: 'stop' } }
};

const HOLD = {
  routes: {
    persuasion: { need: 'talker', jobs: { talker: 'hold', paper: 'hold', scout: 'hold', enforcer: 'hold' } },
    documentation: { need: 'paper', jobs: { talker: 'hold', paper: 'hold', scout: 'hold', enforcer: 'hold' } },
    pressure: { need: 'enforcer', jobs: { talker: 'hold', paper: 'hold', scout: 'hold', enforcer: 'hold' } },
  },
  jobs: { hold: { goals: () => [], act: () => null } },
};

function kitFor(mission) {
  if (mission.locations && mission.locations[0] && mission.locations[0].board) return HOLD;
  if (mission.id === 'm01-form-14b') return { routes: M01_ROUTES, jobs: M01_JOBS };
  if (mission.id === 'm02-wellness-inspection') return { routes: M02_ROUTES, jobs: M02_JOBS };
  if (mission.id === 'm03-warehouse-3') return { routes: M03_ROUTES, jobs: M03_JOBS };
  if (mission.id === 'm04-lost-property') return { routes: M04_ROUTES, jobs: M04_JOBS };
  if (mission.id === 'm05-exit-interview') return { routes: M05_ROUTES, jobs: M05_JOBS };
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
export function playOnce(mission, catalog, props, squad, route, seed, trace) {
  const s = createState(SQ.buildMission(mission, squad), catalog, seed, props);
  P.startMission(s);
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

export function simulate({ games = 1000, missionFile = 'missions/m01-form-14b.json' } = {}) {
  const mission = asPlayable(J(missionFile)), catalog = J('missions/options.json'), props = J('data/props.json').props;
  const pool = mission.squad.pool, rows = [];
  const kit = kitFor(mission);
  for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
    const a = pool[i], b = pool[j], roles = [a.role, b.role];
    const row = { squad: `${a.id}+${b.id}`, roles: roles.join('+'), routes: {} };
    for (const [name, plan] of Object.entries(kit.routes)) {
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

/** Play Warehouse 3, then Lost Property, then the Exit Interview on one save. */
export function playCampaign(seed = 1) {
  const catalog = J('missions/options.json'), props = J('data/props.json').props;
  const camp = createCampaign();
  travel(camp, 'dockside');
  const steps = [
    ['m03-warehouse-3.json', ['HAL', 'KES'], 'pressure'],
    ['m04-lost-property.json', ['HAL', 'KES'], 'documentation'],
    ['m05-exit-interview.json', ['HAL', 'FEN'], 'persuasion'],
  ];
  const played = [];
  for (const [file, squad, route] of steps) {
    if (file.startsWith('m05')) travel(camp, 'civic');
    const mission = asPlayable(J('missions/' + file));
    const g = playOnce(mission, catalog, props, squad, route, seed);
    applyMissionResult(camp, {
      missionId: mission.id, won: g.win, route: g.route, po: g.po, poStart: g.po, heat: camp.heat, alert: 1,
      journalistDetained: mission.id === 'm04-lost-property' && g.win && g.route === 'pressure',
      detained: mission.id === 'm03-warehouse-3' && g.win && g.route === 'pressure',
      operatives: squad.map(id => ({ id, condition: 'fit', exhausted: {} })),
    });
    if (!camp.done) closeDay(camp);
    played.push({ id: mission.id, win: g.win, route: g.route, turn: g.turn });
  }
  return { played, done: camp.done, ending: camp.ending, consequences: camp.consequences, wallet: camp.wallet, heat: camp.heat };
}

if (process.argv[1] && process.argv[1].endsWith('simulate.mjs')) {
  if (process.argv[3] === 'campaign') {
    const r = playCampaign(+(process.argv[2] || 1));
    for (const p of r.played) console.log(`${p.id}  ${p.win ? 'win' : 'lose'}  ${p.route || ''}  turn ${p.turn}`);
    console.log(r.ending ? `${r.ending.id}: ${r.ending.line}` : 'no ending');
    process.exit(0);
  }
  const games = +(process.argv[2] || 1000);
  const rows = simulate({ games, ...(process.argv[3] ? { missionFile: process.argv[3] } : {}) });
  for (const r of rows) {
    console.log(`${r.squad.padEnd(6)} ${r.roles.padEnd(16)} best ${(r.best * 100).toFixed(1)}%`);
    for (const [n, x] of Object.entries(r.routes)) console.log(`    ${n.padEnd(20)} ${(x.win * 100).toFixed(1).padStart(5)}%  order ${x.order}  wins by ${JSON.stringify(x.byRoute)}  avg turn ${x.avgTurn.toFixed(2)} PC ${x.avgPc.toFixed(1)} PO ${x.avgPo.toFixed(1)}`);
  }
}
