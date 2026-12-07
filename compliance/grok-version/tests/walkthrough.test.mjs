/**
 * The designer's walkthroughs. Placeholders are empty. A supplied file is
 * replayed through the phase loop, and a refusal names the turn, the action and the state.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';
import { noteRemoval } from '../js/game/rules.js';
import { playWalkthrough, assertWalkthrough } from '../js/game/walkthrough.js';
import { prepareMission, freshState, applyCarry } from '../js/game/mission.js';
import { roleOptions } from '../js/game/optionInfo.js';
import { presentLadder, createLadder, heatingPending, answerHeating } from '../js/game/campaign.js';
import { play } from '../tools/walkthrough/play.mjs';
import { runs as m01 } from '../tools/walkthrough/m01.mjs';
import { runs as m02, LO as lo2 } from '../tools/walkthrough/m02.mjs';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const base = read('tests/fixtures/rules-board.json');
const catalog = read('missions/options.json');
const props = read('data/props.json').props;

export function runWalkthroughTests(t) {
  t('walkthrough placeholders carry no moves', () => {
    for (const id of ['m01', 'm02', 'm03', 'm04', 'm05']) {
      const spec = read('design/walkthroughs/' + id + '.json');
      assert.equal(spec.status, 'pending');
      assert.deepEqual(spec.turns, []);
      assert.deepEqual(spec.squad, []);
      const result = playWalkthrough(spec, { mission: base, catalog, props });
      assert.equal(result.pending, true);
      assert.equal(result.ok, true);
    }
  });

  t('a walkthrough the engine refuses names the turn, the action and the state', () => {
    const spec = {
      status: 'supplied',
      squad: ['A1', 'B2'],
      seed: 1,
      turns: [{ turn: 1, moves: [{ op: 'A1', to: [5, 5] }], plays: [] }],
    };
    const result = playWalkthrough(spec, { mission: base, catalog, props });
    assert.equal(result.ok, false);
    assert.equal(result.turn, 1);
    assert.deepEqual(result.action, { op: 'A1', to: [5, 5] });
    assert.equal(result.state.phase, 'movement');
    assert.equal(result.state.ops.A1.c, 5);
    assert.equal(result.state.ops.A1.r, 5);
    assert.throws(() => assertWalkthrough(result), /turn 1/);
  });

  t('a legal pass is replayed and the assignment stays open', () => {
    const spec = {
      status: 'supplied',
      squad: ['A1', 'B2'],
      seed: 1,
      expect: { result: null },
      turns: [{ turn: 1, moves: [], plays: [{ op: 'A1', option: 'pass' }, { op: 'B2', option: 'pass' }] }],
    };
    const result = playWalkthrough(spec, { mission: base, catalog, props });
    assert.equal(result.ok, true, result.detail);
    assert.equal(result.state.turn, 2);
    assert.equal(result.state.outcome, null);
  });

  t('the designer lines win on a seeded all-success run', () => {
    const line = (mid, runs, lo, name) => {
      const row = runs[name];
      return play(mid, { squad: row[0], plan: row[1], budget: 10, loadouts: row[2] || lo, force: 'success', seed: 1 });
    };
    const expectWin = (mid, runs, lo, name, turn, route) => {
      const r = line(mid, runs, lo, name);
      assert.equal(r.outcome && r.outcome.result, 'win', mid + ' ' + name + ' ' + (r.problems[0] || ''));
      assert.equal(r.outcome.route, route);
      if (turn) assert.equal(r.turn, turn);
    };
    expectWin('m01', m01, null, 'pressure', 4, 'pressure');
    expectWin('m01', m01, null, 'persuasion', 5, 'persuasion');
    expectWin('m01', m01, null, 'documentation', 7, 'documentation');
    expectWin('m02', m02, lo2, 'documentation', 4, 'documentation');
    expectWin('m02', m02, lo2, 'pressure', 3, 'pressure');
    expectWin('m02', m02, lo2, 'persuasion', 5, 'persuasion');
  });

  function openM02(squad) {
    const prepared = prepareMission(read('missions/m02-wellness-inspection.json'));
    const s = createState(SQ.buildMission(prepared, squad), catalog, 1, props);
    P.startMission(s);
    return s;
  }
  function stand(s, id, loc, c, r) {
    s.ops[id].location = loc;
    s.ops[id].c = c;
    s.ops[id].r = r;
  }
  function finish(s) {
    for (const id of s.opOrder) if (s.ops[id].targets.length && !s.ops[id].dir) R.lockDirective(s, id, 'pass');
    P.lockAndResolve(s);
  }

  t('Detain on Petra is 25% until her locker is searched, then 65%', () => {
    const s = openM02(['KES', 'TAM']);
    stand(s, 'KES', 'canteen', 3, 3);
    stand(s, 'TAM', 'locker_room', 1, 1);
    const plain = R.assessRisk(s, s.ops.KES, s.options.e_custody, s.targets.petra);
    assert.equal(plain.rung, 'veryHigh');
    assert.equal(Math.round(plain.chance * 100), 25);
    R.switchView(s, 'locker_room');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'TAM', 'x_search', 'petra_locker'), true, 'TAM can search the locker');
    s.ops.TAM.dir.chance = 1;
    finish(s);
    assert.ok(s.targets.petra.leverage > 0);
    const safer = R.assessRisk(s, s.ops.KES, s.options.e_custody, s.targets.petra);
    assert.equal(safer.rung, 'moderate');
    assert.equal(Math.round(safer.chance * 100), 65);
    if (!s.outcome) { P.runOpposition(s); P.nextTurn(s); }
    R.switchView(s, 'canteen');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'KES', 'e_custody', 'petra'), true);
    s.ops.KES.dir.chance = 1;
    finish(s);
    assert.equal(s.targets.petra.leverage, 0);
  });

  t('the hygiene report is not offered until the clipboard is searched', () => {
    const s = openM02(['SAR', 'TAM']);
    stand(s, 'SAR', 'kitchen', 2, 2);
    stand(s, 'TAM', 'kitchen', 1, 2);
    R.switchView(s, 'kitchen');
    P.endMovement(s);
    const before = R.menuOptions(s, s.ops.SAR, s.ops.SAR.targets.find(t => t.id === 'rusk') || { id: 'rusk', kind: 'clerk', adjacent: true });
    assert.equal(before.some(o => o.id === 'p_hygiene'), false);
    s.ops.SAR.c = 4; s.ops.SAR.r = 3;
    s.phase = 'movement';
    for (const id of s.opOrder) s.ops[id].dir = null;
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'SAR', 'x_search', 'clipboard'), true);
    s.ops.SAR.dir.chance = 1;
    finish(s);
    assert.ok(s.targets.rusk.leverage > 0);
    s.ops.SAR.c = 2; s.ops.SAR.r = 2;
    const after = R.menuOptions(s, s.ops.SAR, { id: 'rusk', kind: 'clerk', name: 'Bea Rusk', adjacent: true });
    assert.equal(after.some(o => o.id === 'p_hygiene'), true);
  });

  t('a failed Detain with budget 6 costs the filing fee and one Public Order', () => {
    const s = openM02(['KES', 'TAM']);
    s.pc = 6;
    const po = s.po;
    stand(s, 'KES', 'canteen', 3, 3);
    stand(s, 'TAM', 'canteen', 1, 4);
    R.switchView(s, 'canteen');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'KES', 'e_custody', 'petra'), true);
    s.ops.KES.dir.chance = 0;
    finish(s);
    assert.equal(s.pc, 4);
    assert.equal(s.po, po - 1);
  });

  t('reading the time clock puts Petra on file', () => {
    const s = openM02(['TAM', 'KES']);
    stand(s, 'TAM', 'loom_floor', 1, 3);
    stand(s, 'KES', 'loom_floor', 2, 3);
    R.switchView(s, 'loom_floor');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'TAM', 'x_read', 'time_clock'), true);
    s.ops.TAM.dir.chance = 1;
    finish(s);
    assert.equal(s.intel.petra, true);
  });

  t('Carbon Copy is listed as playable on m01 and m02', () => {
    for (const file of ['m01-form-14b.json', 'm02-wellness-inspection.json']) {
      const mission = prepareMission(read('missions/' + file));
      const row = roleOptions(mission, catalog, 'talker', props).find(o => o.id === 'carbon_copy');
      assert.ok(row, file);
      assert.equal(row.usableHere, true, file);
    }
  });

  t('an operative in the stairwell stops the tenants meeting', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const blocked = createState(SQ.buildMission(prepared, ['HAL', 'SAR']), catalog, 1, props);
    P.startMission(blocked);
    blocked.ops.HAL.location = 'block7_stairwell';
    blocked.ops.SAR.location = 'block7_stairwell';
    blocked.turn = 6;
    R.applyScript(blocked);
    assert.equal(blocked.scriptDone.meeting, undefined);
    const clear = createState(SQ.buildMission(prepared, ['HAL', 'SAR']), catalog, 1, props);
    P.startMission(clear);
    clear.turn = 6;
    R.applyScript(clear);
    assert.equal(clear.scriptDone.meeting, true);
    assert.ok(clear.log.some(line => /meeting convenes/.test(line.text)));
  });

  t('a Persuasion win after the pens draws the Heating Schedule Query', () => {
    const mission = prepareMission(read('missions/m01-form-14b.json'));
    const st = freshState(mission, { everyFlat: true });
    for (const id of st.sites.block7_stairwell || []) st.compliance[id] = 80;
    applyCarry(mission, st);
    assert.equal(st.flags['protest.heating'], true);
    const camp = presentLadder(createLadder(read('data/campaigns.json').ladder));
    camp.flags = { 'protest.heating': true };
    camp.wallet = 20;
    assert.equal(heatingPending(camp), true);
    assert.equal(answerHeating(camp, true).paid, true);
    assert.equal(camp.wallet, 19);
    assert.equal(heatingPending(camp), false);
  });

  t('the speech gives Union +15 and the log names the Heat', () => {
    const s = openM02(['HAL', 'SAR']);
    const before = { petra: s.targets.petra.compliance, table_a: s.targets.table_a.compliance, vey: s.targets.vey.compliance };
    s.turn = 5;
    R.applyScript(s);
    assert.equal(s.targets.petra.compliance, before.petra + 15);
    assert.equal(s.targets.table_a.compliance, before.table_a + 15);
    assert.equal(s.targets.vey.compliance, before.vey + 15);
    assert.ok(s.log.some(line => /Heat \+2/.test(line.text)));
  });

  t('a target who has left is not offered', () => {
    const prepared = prepareMission(read('missions/m02-wellness-inspection.json'));
    const s = createState(SQ.buildMission(prepared, ['KES', 'TAM']), catalog, 1, props);
    s.ops.KES.location = 'canteen';
    s.ops.KES.c = 3;
    s.ops.KES.r = 3;
    s.ops.TAM.location = 'canteen';
    s.ops.TAM.c = 1;
    s.ops.TAM.r = 4;
    P.startMission(s);
    R.switchView(s, 'canteen');
    assert.equal(R.targetsFor(s, s.ops.KES).some(t => t.id === 'petra'), true);
    s.targets.petra.left = true;
    assert.equal(R.targetsFor(s, s.ops.KES).some(t => t.id === 'petra'), false);
  });

  t('a removal records its turn, so a beforeTurn win can see it', () => {
    const s = createState(SQ.buildMission(base, ['A1', 'B2']), catalog, 1, props);
    P.startMission(s);
    noteRemoval(s, s.targets.org);
    assert.equal(s.removedTurn.org, 1);
    assert.ok(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 5 }));
    assert.equal(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 1 }), null);
  });
}
