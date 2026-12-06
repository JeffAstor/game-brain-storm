// Run with:  node tests/rules.test.mjs   (needs node 18+, no dependencies)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createState } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';
import { describeOption, roleOptions, effectsOf } from '../js/game/optionInfo.js';

const load = f => JSON.parse(readFileSync(new URL('../missions/' + f, import.meta.url)));
const base = load('m00-test-notice.json'), catalog = load('options.json');
// Phase 0 tests use the original Talker + Scout squad (A1 at the first start cell, B2 at the second).
const mission = SQ.buildMission(base, ['A1', 'B2']);
const fresh = (seed, m = mission) => { const s = createState(m, catalog, seed); P.startMission(s); return s; };
let n = 0; const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };

t('every mission listed in index.json loads and has required fields', () => {
  for (const f of load('index.json').missions) {
    const m = load(f);
    for (const k of ['id', 'name', 'description', 'turnLimit', 'briefing', 'scales', 'map', 'targets', 'options', 'win', 'lose']) assert.ok(m[k] !== undefined, f + ' missing ' + k);
    assert.equal(m.map.layout.length, m.map.size.rows);
    assert.ok(m.operatives || m.squad, f + ' needs operatives or squad');
    m.map.layout.forEach(row => assert.equal(row.length, m.map.size.cols));
    for (const id of m.options.available) assert.ok(catalog.options.some(o => o.id === id), 'unknown option ' + id);
    if (m.squad) for (const p of m.squad.pool) assert.ok(m.roles[p.role], 'pool role without roles entry: ' + p.role);
    for (const ch of m.map.layout.join('')) assert.ok(m.map.legend[ch], 'unknown legend char ' + ch);
  }
});

t('movement: 4 MP, rubble costs 2, buildings block', () => {
  const s = fresh(1), a = s.ops.A1, reach = R.reachable(s, a);
  assert.equal(reach.dist['5,5'], 2);               // rubble
  assert.equal(reach.dist['6,4'], 4);               // rubble + 2 street
  assert.equal(reach.dist['4,4'], undefined);       // building
  assert.ok(Math.max(...Object.values(reach.dist)) <= 4);
});

t('moveOperative spends MP and rejects unreachable cells', () => {
  const s = fresh(1);
  assert.ok(R.moveOperative(s, 'A1', 6, 4));
  assert.equal(s.ops.A1.mp, 0);
  assert.equal(R.moveOperative(s, 'A1', 6, 5), false);
});

t('directive targets need adjacency (Scout may use range)', () => {
  const s = fresh(1);
  R.moveOperative(s, 'A1', 6, 4); R.moveOperative(s, 'B2', 6, 5); // B2: (9,5)->(6,5) cost 3
  P.endMovement(s);
  assert.equal(s.ops.A1.targets.length, 1);
  assert.ok(s.ops.A1.targets[0].adjacent);
  const names = R.optionsFor(s, s.ops.A1, s.ops.A1.targets[0]).map(o => o.id);
  assert.ok(names.includes('t_stipend') && !names.includes('e_custody'));
});

t('Scout range options available, non-range options not, when not adjacent', () => {
  const s = fresh(1);
  R.moveOperative(s, 'B2', 6, 5); // distance 2 from target? (6,3): manhattan 2
  P.endMovement(s);
  const tg = s.ops.B2.targets[0];
  assert.ok(tg && !tg.adjacent);
  const ids = R.optionsFor(s, s.ops.B2, tg).map(o => o.id);
  assert.deepEqual(ids.sort(), ['s_observe', 's_radio']);
});

t('Lock charges PC; Lock button needs all active operatives decided', () => {
  const s = fresh(1);
  R.moveOperative(s, 'A1', 6, 4); R.moveOperative(s, 'B2', 6, 5);
  P.endMovement(s);
  assert.equal(P.canLock(s), false);
  assert.ok(R.lockDirective(s, 'A1', 't_stipend', 't1'));
  assert.equal(s.pc, 11);
  assert.equal(P.canLock(s), false);
  assert.ok(R.lockDirective(s, 'B2', 's_observe', 't1'));
  assert.ok(P.canLock(s));
});

t('same seed, same result; different seed can differ', () => {
  const play = seed => {
    const s = fresh(seed);
    R.moveOperative(s, 'A1', 6, 4); R.moveOperative(s, 'B2', 6, 5); P.endMovement(s);
    R.lockDirective(s, 'A1', 't_stipend', 't1'); R.lockDirective(s, 'B2', 's_observe', 't1'); P.lockAndResolve(s);
    return s.targets.t1.compliance + '/' + s.pc;
  };
  assert.equal(play(7), play(7));
  const seen = new Set(); for (let i = 0; i < 40; i++) seen.add(play(i));
  assert.ok(seen.size > 1);
});

t('risk is weighted: Low succeeds more often than High', () => {
  const rate = risk => {
    let ok = 0;
    for (let i = 0; i < 2000; i++) {
      const s = fresh(i + 1);
      s.options.t_present.risk = risk;
      R.moveOperative(s, 'A1', 6, 4); P.endMovement(s);
      R.lockDirective(s, 'A1', 't_present', 't1'); P.lockAndResolve(s);
      if (s.ops.A1.dir.result === 'ok') ok++;
    }
    return ok / 2000;
  };
  const lo = rate('low'), hi = rate('high');
  assert.ok(lo > 0.8 && lo < 0.9, 'low ' + lo);
  assert.ok(hi > 0.4 && hi < 0.5, 'high ' + hi);
});

t('Scout observation improves risk one step', () => {
  const s = fresh(1);
  assert.equal(R.effectiveRisk('moderate', []), 'moderate');
  s.intel.t1 = true;
  assert.equal(R.effectiveRisk('moderate', R.supportsFor(s, s.ops.A1, 't1')), 'low');
});

t('win: compliance reaching 100 ends the mission as a win', () => {
  const s = fresh(1);
  s.targets.t1.compliance = 100;
  assert.equal(R.checkOutcome(s).result, 'win');
});

t('lose: PC 0, Public Order collapse and turn limit', () => {
  let s = fresh(1); s.pc = 0; assert.equal(R.checkOutcome(s).result, 'lose');
  s = fresh(1); s.po = 0; assert.equal(R.checkOutcome(s).result, 'lose');
  s = fresh(1); assert.equal(R.checkOutcome(s), null);
  s.turn = 3; assert.equal(R.checkOutcome(s).result, 'lose');
});

t('Public Order disturbance costs PC when crossing the threshold', () => {
  const s = fresh(1);
  R.changePO(s, -1, 'x'); R.changePO(s, -1, 'x'); // 4 -> 3 -> 2 (Unrest): disturbance, PC -3
  assert.equal(s.po, 2); assert.equal(s.pc, 9);
});

t('fog: visible cells are explored and remembered', () => {
  const s = fresh(1);
  assert.ok(s.visible['4,5'] && s.explored['4,5']);
  const before = Object.keys(s.explored).length;
  R.moveOperative(s, 'A1', 6, 4);
  assert.ok(Object.keys(s.explored).length >= before);
});

/* ------------------------------------------------------------- Phase 1 */

t('squad: pool has all four roles; m00 takes 2 and requires a Talker', () => {
  assert.deepEqual(base.squad.pool.map(p => p.role).sort(), ['enforcer', 'paper', 'scout', 'talker']);
  assert.equal(base.squad.size, 2);
  assert.deepEqual(base.squad.required, ['talker']);
});

t('squad: toggle adds, removes, refuses when full; status tracks fullness', () => {
  const free = { ...base, squad: { ...base.squad, required: [] } };   // no required role, to test plain toggling
  let sel = [];
  sel = SQ.toggle(free, sel, 'C3'); sel = SQ.toggle(free, sel, 'A1');
  assert.deepEqual(sel, ['C3', 'A1']);
  assert.equal(SQ.squadStatus(free, sel).full, true);
  assert.equal(SQ.canToggle(free, sel, 'D4').ok, false);
  assert.deepEqual(SQ.toggle(free, sel, 'D4'), sel);               // refused: unchanged
  sel = SQ.toggle(free, sel, 'C3');
  assert.deepEqual(sel, ['A1']);
  assert.equal(SQ.squadStatus(free, sel).valid, false);
});

t('squad: required roles reserve the last slot', () => {
  const m = base;                                                  // m00 requires a Talker
  let sel = SQ.toggle(m, [], 'B2');
  assert.equal(SQ.canToggle(m, sel, 'C3').ok, false);
  assert.equal(SQ.canToggle(m, sel, 'A1').ok, true);
  assert.deepEqual(SQ.squadStatus(m, ['B2', 'C3']).missing, ['talker']);
});

t('squad: buildMission fills start cells in pick order and rejects bad squads', () => {
  assert.throws(() => SQ.buildMission(base, ['D4', 'C3']));         // no Talker: refused by m00
  const m = SQ.buildMission({ ...base, squad: { ...base.squad, required: [] } }, ['D4', 'C3']);
  assert.deepEqual(m.operatives.map(o => [o.id, o.role, o.start.join(',')]), [['D4', 'enforcer', '4,5'], ['C3', 'paper', '9,5']]);
  assert.equal(base.operatives, undefined);                        // original mission untouched
  assert.throws(() => SQ.buildMission(base, ['A1']));
  assert.throws(() => SQ.buildMission(base, ['A1', 'A1']));
  assert.throws(() => SQ.buildMission(base, ['A1', 'ZZ']));
  const s = fresh(3, m);
  assert.equal(s.ops.D4.c, 4); assert.equal(s.ops.C3.r, 5);
});

t('every squad pair can start and play a turn', () => {
  const free = { ...base, squad: { ...base.squad, required: [] } };
  const ids = base.squad.pool.map(p => p.id);
  for (const a of ids) for (const b of ids) if (a !== b) {
    const s = fresh(1, SQ.buildMission(free, [a, b]));
    P.endMovement(s); P.lockAndResolve(s);                           // nobody adjacent at start: lock is allowed with 0 directives
    assert.equal(s.phase, 'resolution');
  }
});

t('mission overrides apply: Enforcer can cite 14-B at a clerk, Paper can file the log', () => {
  const s = fresh(1, SQ.buildMission(base, ['D4', 'A1']));
  R.moveOperative(s, 'D4', 6, 4); P.endMovement(s);
  const ids = R.optionsFor(s, s.ops.D4, s.ops.D4.targets[0]).map(o => o.id);
  assert.deepEqual(ids.sort(), ['e_cite', 'e_presence']);
  assert.ok(s.options.p_log.kinds.includes('clerk'));
});

t('optionInfo: risk, PC, base chance and effects come from the data', () => {
  const d = describeOption({ ...catalog.options.find(o => o.id === 't_stipend') }, base);
  assert.equal(d.risk, 'moderate'); assert.equal(d.pc, 1); assert.equal(d.chance, 0.65);
  assert.deepEqual(d.onSuccess, ['+20\u201330% compliance']);
  assert.deepEqual(d.onFailure, ['Public Order \u22121']);
  assert.equal(d.usableHere, true);
  assert.ok(d.plain.length > 10);
  assert.deepEqual(effectsOf({ pc: 2, comp: [5, 5] }, base), ['+5% compliance', 'PC +2']);
});

t('optionInfo: each role lists its four signature options; unusable ones are flagged', () => {
  for (const role of ['talker', 'paper', 'enforcer', 'scout']) assert.equal(roleOptions(base, catalog, role).length, 4, role);
  const enf = Object.fromEntries(roleOptions(base, catalog, 'enforcer').map(o => [o.id, o.usableHere]));
  assert.deepEqual(enf, { e_cite: true, e_custody: false, e_incident: false, e_presence: true });
});

t('resolution returns one outcome record per filed directive with deltas', () => {
  const s = fresh(7);
  R.moveOperative(s, 'A1', 6, 4); R.moveOperative(s, 'B2', 6, 5); P.endMovement(s);
  R.lockDirective(s, 'A1', 't_stipend', 't1'); R.lockDirective(s, 'B2', 'pass'); P.lockAndResolve(s);
  assert.equal(s.lastResolution.length, 1);
  const r = s.lastResolution[0];
  assert.equal(r.opId, 'A1'); assert.equal(r.pcPaid, 1);
  assert.equal(r.compAfter - r.compBefore, r.comp);
  assert.equal(r.compAfter, s.targets.t1.compliance);
  assert.equal(r.ok, s.ops.A1.dir.result === 'ok');
  if (r.ok) assert.ok(r.comp >= 20 && r.comp <= 30); else assert.equal(r.po, -1);
});

t('records follow resolution order Talker, Paper, Enforcer, Scout', () => {
  const s = fresh(2, SQ.buildMission(base, ['B2', 'A1']));         // Scout picked first, Talker second
  R.moveOperative(s, 'B2', 6, 4);
  R.moveOperative(s, 'A1', 6, 5); P.endMovement(s);
  for (const id of ['A1', 'B2']) { const op = s.ops[id]; if (op.targets.length) R.lockDirective(s, id, R.optionsFor(s, op, op.targets[0])[0].id, 't1'); }
  P.lockAndResolve(s);
  const roles = s.lastResolution.map(r => r.role);
  assert.deepEqual(roles, [...roles].sort((a, b) => base.rules.resolutionOrder.indexOf(a) - base.rules.resolutionOrder.indexOf(b)));
});

console.log(`\n${n} tests passed`);
