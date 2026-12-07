/**
 * The browser path: createState, startMission, the phase loop, checkOutcome, debrief.
 * m03 is played with a split squad and one travel. The ladder then runs m01 to m05.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState } from '../js/game/state.js';
import * as P from '../js/game/phases.js';
import * as R from '../js/game/rules.js';
import * as SQ from '../js/game/squad.js';
import { prepareMission } from '../js/game/mission.js';
import { createLadder, presentLadder, advanceDay, applyMissionResult } from '../js/game/campaign.js';
import { debriefWallet } from '../js/game/metrics.js';
import { rosterAt } from '../js/game/roster.js';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const catalog = read('missions/options.json');
const props = read('data/props.json').props;
const IDS = ['m01-form-14b', 'm02-wellness-inspection', 'm03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'];

function open(id) {
  const raw = read('missions/' + id + '.json');
  const play = prepareMission(raw);
  const ids = play.squad.pool.filter(o => !o.refused).slice(0, play.squad.size || 2).map(o => o.id);
  const mission = SQ.buildMission(play, ids);
  const s = createState(mission, catalog, 3, props);
  P.startMission(s);
  return s;
}

export function runLiveTests(t) {
  t('live: a win pays the mission fee of 6', () => {
    const m = read('missions/m01-form-14b.json');
    const d = debriefWallet({ wallet: 20, missionPc: 5, route: 'persuasion', won: true, outcome: 'win', fee: m.economy.fee, heat: 0, dayStartHeat: 0, gainedToday: 0 });
    assert.equal(d.fee, 6);
    assert.ok(d.wallet > 20);
  });

  t('live: m02 keeps a refused operative in the pool', () => {
    const m = read('missions/m02-wellness-inspection.json');
    const pool = rosterAt('m02-wellness-inspection').deployable(m).pool;
    const hal = pool.find(o => o.id === 'HAL' || o.hired === 'halloway');
    assert.ok(hal, 'Halloway is in the pool');
    assert.equal(hal.refused, true);
  });

  t('live: m03 split squad travels through the phase loop', () => {
    const s = open('m03-warehouse-3');
    const boards = new Set(s.targetOrder.map(id => s.targets[id].location));
    assert.ok(boards.size >= 2, 'every location is in the state');
    const [a, b] = s.opOrder;
    s.ops[b].location = 'quay';
    s.ops[b].c = 0;
    s.ops[b].r = 1;
    assert.equal(R.travelOperative(s, a, 'ta_to_quay'), true);
    assert.ok(s.ops[a].transit > 0);
    const before = s.ops[a].transit;
    P.endMovement(s);
    for (const id of s.opOrder) s.ops[id].dir = { pass: true };
    P.lockAndResolve(s);
    R.runOppositionActors(s);
    P.nextTurn(s);
    assert.ok(s.ops[a].transit < before);
    assert.equal(s.ops[a].location, 'quay');
    assert.equal(s.ops[b].location, 'quay');
    for (const id of s.targetOrder) {
      const t = s.targets[id];
      if (t.location === 'block7_stairwell' || t.kind !== 'guard') t.compliance = 80;
    }
    s.flags.registerCountersigned = true;
    const out = R.checkOutcome(s);
    assert.equal(out && out.result, 'win');
  });

  t('live: the ladder m01 to m05 runs the same loop', () => {
    let wallet = 20;
    let heat = 0;
    const flags = {};
    for (const id of IDS) {
      const s = open(id);
      Object.assign(s.flags, flags);
      s.heat = heat;
      P.endMovement(s);
      for (const oid of s.opOrder) s.ops[oid].dir = { pass: true };
      if (!s.outcome) P.lockAndResolve(s);
      R.runOppositionActors(s);
      if (!s.outcome) P.nextTurn(s);
      s.flags.registerCountersigned = true;
      s.flags.declarationOrdered = true;
      s.flags.manifestAmended = true;
      s.flags.figureOrdered = true;
      for (const tid of s.targetOrder) s.targets[tid].compliance = 90;
      s.turn = s.mission.turnLimit;
      const out = s.outcome || R.checkOutcome(s);
      assert.ok(out, id + ' reaches an outcome');
      const raw = read('missions/' + id + '.json');
      const d = debriefWallet({
        wallet, missionPc: s.pc, route: (out && out.route) || 'persuasion', won: out.result === 'win',
        outcome: out.result === 'win' ? 'win' : 'failure', fee: raw.economy.fee,
        heat, dayStartHeat: heat, gainedToday: 0,
      });
      assert.equal(d.fee, out.result === 'win' ? 6 : 0, id);
      wallet = d.wallet;
      heat = d.heat;
      Object.assign(flags, s.flags);
    }
    assert.ok(wallet >= 5);
  });

  t('two wins bring Tenement Row to Cooperative and meet the quota', () => {
    const camp = presentLadder(createLadder(read('data/campaigns.json').ladder));
    camp.where = 'tenement';
    applyMissionResult(camp, { missionId: 'm01-form-14b', won: true, route: 'pressure', po: 4, poStart: 4, heat: 0, operatives: [] });
    assert.equal(camp.districts.tenement.control, 'Neutral');
    assert.ok(!camp.done);
    applyMissionResult(camp, { missionId: 'm02-wellness-inspection', won: true, route: 'documentation', po: 4, poStart: 4, heat: 0, operatives: [] });
    assert.equal(camp.districts.tenement.control, 'Cooperative');
    assert.equal(camp.done, true);
    assert.equal(camp.ending.quotaMet, true);
    assert.equal(camp.ending.id, 'commended');
    assert.equal(camp.ending.line, 'The quota is recorded as met. Your cooperation has been noted.');
  });

  t('one loss on the demo ladder is reassigned, not commended', () => {
    const camp = presentLadder(createLadder(read('data/campaigns.json').ladder));
    camp.where = 'tenement';
    applyMissionResult(camp, { missionId: 'm01-form-14b', won: true, route: 'pressure', po: 4, poStart: 4, heat: 0, operatives: [] });
    applyMissionResult(camp, { missionId: 'm02-wellness-inspection', won: false, route: null, po: 4, poStart: 4, heat: 0, operatives: [] });
    assert.equal(camp.done, true);
    assert.equal(camp.wins, 1);
    assert.equal(camp.ending.quotaMet, false);
    assert.equal(camp.ending.id, 'reassigned');
    assert.equal(camp.ending.line, 'Your cooperation is noted. You are required elsewhere.');
  });

  t('the demo ladder ends after m02 and keeps the day inside its cap', () => {
    const def = read('data/campaigns.json').ladder;
    const camp = presentLadder(createLadder(def));
    assert.deepEqual(camp.missions, ['m01-form-14b', 'm02-wellness-inspection']);
    advanceDay(camp);
    advanceDay(camp);
    for (let i = 0; i < camp.missions.length; i++) {
      const gap = camp.daysBetween || 0;
      for (let g = 0; g < gap; g++) advanceDay(camp);
      camp.index = i + 1;
    }
    assert.equal(camp.index, camp.missions.length);
    assert.ok(camp.day <= camp.dayMax, 'day ' + camp.day + ' of ' + camp.dayMax);
    assert.ok(camp.day >= 1);
  });
}

import path from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let n = 0;
  const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
  runLiveTests(t);
  console.log(`\n${n} tests passed`);
}
