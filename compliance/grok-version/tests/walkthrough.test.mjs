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

  t('a removal records its turn, so a beforeTurn win can see it', () => {
    const s = createState(SQ.buildMission(base, ['A1', 'B2']), catalog, 1, props);
    P.startMission(s);
    noteRemoval(s, s.targets.org);
    assert.equal(s.removedTurn.org, 1);
    assert.ok(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 5 }));
    assert.equal(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 1 }), null);
  });
}
