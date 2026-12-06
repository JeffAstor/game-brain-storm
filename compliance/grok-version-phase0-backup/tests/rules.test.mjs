// Run with:  node tests/rules.test.mjs   (needs node 18+, no dependencies)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createState } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';

const load = f => JSON.parse(readFileSync(new URL('../missions/' + f, import.meta.url)));
const mission = load('m00-test-notice.json'), catalog = load('options.json');
const fresh = seed => { const s = createState(mission, catalog, seed); P.startMission(s); return s; };
let n = 0; const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };

t('every mission listed in index.json loads and has required fields', () => {
  for (const f of load('index.json').missions) {
    const m = load(f);
    for (const k of ['id', 'name', 'description', 'turnLimit', 'briefing', 'scales', 'map', 'operatives', 'targets', 'options', 'win', 'lose']) assert.ok(m[k] !== undefined, f + ' missing ' + k);
    assert.equal(m.map.layout.length, m.map.size.rows);
    m.map.layout.forEach(row => assert.equal(row.length, m.map.size.cols));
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

console.log(`\n${n} tests passed`);
