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
import { prepareMission } from '../js/game/mission.js';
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
    expectWin('m02', m02, lo2, 'documentation', 2, 'documentation');
    expectWin('m02', m02, lo2, 'pressure', 3, 'pressure');
    expectWin('m02', m02, lo2, 'persuasion', 5, 'persuasion');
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
