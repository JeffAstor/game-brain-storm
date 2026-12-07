// BGD scripted-walkthrough harness (scratch, not for commit). Drives the real engine turn by turn.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createState, applyStart } from '../../js/game/state.js';
import * as R from '../../js/game/rules.js';
import * as P from '../../js/game/phases.js';
import * as SQ from '../../js/game/squad.js';
import { prepareMission } from '../../js/game/mission.js';
import { TUNING } from '../../js/data/tuning.js';
import { key } from '../../js/game/board.js';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const J = f => JSON.parse(readFileSync(path.join(ROOT, f), 'utf8'));
export const catalog = J('missions/options.json'), props = J('data/props.json').props;
export const FILES = { m01: 'missions/m01-form-14b.json', m02: 'missions/m02-wellness-inspection.json', m03: 'missions/m03-warehouse-3.json', m04: 'missions/m04-lost-property.json', m05: 'missions/m05-exit-interview.json' };

function moveTo(s, op, [c, r]) {
  R.switchView(s, op.location);
  if (op.c === c && op.r === r) return true;
  const reach = R.reachable(s, op);
  if (reach.dist[key(c, r)] !== undefined) return R.moveOperative(s, op.id, c, r);
  return false;
}

/** opts: {squad, plan(s,turn)->steps[], seed, flags, budget, loadouts, log, patch(s)} */
export function play(mid, opts) {
  const raw = J(FILES[mid]); if (opts.pre) opts.pre(raw);
  const mission = prepareMission(raw);
  const s = createState(SQ.buildMission(mission, opts.squad), catalog, opts.seed || 1, props);
  if (opts.budget != null) { s.pc = opts.budget; s.budget = opts.budget; }
  if (opts.flags) { Object.assign(s.flags, opts.flags); applyStart(s); }
  if (opts.loadouts) for (const [id, cards] of Object.entries(opts.loadouts)) if (s.ops[id]) s.ops[id].cards = cards;
  if (opts.patch) opts.patch(s);
  if (opts.force === 'success' || opts.force === 'fail') {
    const table = opts.force === 'success' ? 1 : 0;
    s.mission.rules = { ...(s.mission.rules || {}), successChance: { veryLow: table, low: table, moderate: table, high: table, veryHigh: table } };
  }
  P.startMission(s);
  const trace = [], problems = [];
  let guard = 0;
  while (!s.outcome && guard++ < 20) {
    const T = s.turn;
    const steps = opts.plan(s, T) || [];
    for (const st of steps) {
      const op = s.ops[st.mv || st.tr];
      if (st.mv) { if (!op.transit && !moveTo(s, op, st.to)) problems.push(`T${T} ${st.mv} cannot reach ${st.to} from ${op.location}[${op.c},${op.r}]`); }
      if (st.tr) { R.switchView(s, op.location); if (!R.travelOperative(s, st.tr, st.exit)) problems.push(`T${T} ${st.tr} cannot take ${st.exit}`); }
    }
    P.endMovement(s);
    const chances = [];
    for (const id of s.opOrder) {
      const op = s.ops[id];
      if (op.transit) { op.targets = []; continue; }        // the traveller spends the whole turn (spec 1.2)
      R.switchView(s, op.location);
      op.targets = R.targetsFor(s, op);
      const st = steps.find(x => x.d === id);
      if (st) {
        const tg = op.targets.find(t => t.id === st.t);
        const menu = tg ? R.menuOptions(s, op, tg).concat(R.basicOptions(s, op, tg)) : [];
        const pick = menu.find(o => o.id === st.o);
        if (pick) { const ent = s.targets[st.t] || s.props[st.t]; const a = R.assessRisk(s, op, pick, ent, { crossRole: !!pick.crossRole }); chances.push(`${id}:${st.o}@${st.t} ${a.rung} ${Math.round(a.chance * 100)}%`); }
        if (!R.lockDirective(s, id, st.o, st.t)) problems.push(`T${T} ${id} cannot file ${st.o}@${st.t} (targets: ${op.targets.map(t => t.id).join(',') || 'none'}; menu: ${menu.map(o => o.id).join(',')})`);
      }
      if (op.targets.length && !op.dir) R.lockDirective(s, id, 'pass');
    }
    P.lockAndResolve(s);
    const res = s.lastResolution.map(r => `${r.opId} ${r.optId}@${r.targetId} ${r.ok ? 'OK' : 'FAIL'} ${r.isProp ? '' : r.compBefore + '->' + r.compAfter}`);
    for (const st of steps) if (st.cc && s.carbonOffer) { const r = R.playCarbonCopy(s, st.cc); res.push(`CC@${st.cc} ${r.ok && r.success ? 'OK' : 'FAIL ' + (r.reason || '')}`); }
    for (const st of steps) if (st.ho) R.handOver(s, ...st.ho);
    if (!s.outcome) { P.runOpposition(s); }
    const snap = Object.fromEntries(s.targetOrder.map(id => [id, s.targets[id].removed ? 'X' : s.targets[id].compliance]));
    trace.push({ T, chances, res, pc: s.pc, po: s.po, snap, ops: s.opOrder.map(id => `${id}@${s.ops[id].transit ? 'transit>' + s.ops[id].transitTo : s.ops[id].location + '[' + s.ops[id].c + ',' + s.ops[id].r + ']'}${s.ops[id].carry.length ? '+' + s.ops[id].carry.join('/') : ''}`) });
    if (!s.outcome) {
      const keep = opts.keepPos ? s.targetOrder.filter(id => !(s.mission.targets.find(t => t.id === id) || {}).schedule).map(id => [id, s.targets[id].c, s.targets[id].r]) : [];
      P.nextTurn(s);
      for (const [id, c, r] of keep) { s.targets[id].c = c; s.targets[id].r = r; }   // stands in for the npcPlace fix
    }
  }
  return { s, trace, problems, outcome: s.outcome, turn: s.turn };
}

export function many(mid, opts, n = 500) {
  let win = 0, partial = 0, turns = {}, routes = {}, probs = new Set();
  for (let seed = 1; seed <= n; seed++) {
    const r = play(mid, { ...opts, seed });
    if (r.outcome && r.outcome.result === 'win') { win++; turns[r.turn] = (turns[r.turn] || 0) + 1; routes[r.outcome.route] = (routes[r.outcome.route] || 0) + 1; }
    else if (r.outcome && r.outcome.partial) partial++;
    r.problems.forEach(p => probs.add(p.replace(/T\d+ /, '')));
  }
  return { win: win / n, partial: partial / n, turns, routes, problems: [...probs].slice(0, 8) };
}

export function show(r) {
  for (const t of r.trace) console.log(`T${t.T} pc${t.pc} po${t.po} | ${t.ops.join(' ')}\n    ${t.chances.join(' ; ')}\n    ${t.res.join(' ; ')}\n    ${JSON.stringify(t.snap)}`);
  console.log('OUTCOME', JSON.stringify(r.outcome), 'turn', r.turn);
  if (r.problems.length) console.log('PROBLEMS\n  ' + r.problems.join('\n  '));
}
