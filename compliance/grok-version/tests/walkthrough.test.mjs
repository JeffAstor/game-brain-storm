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
import { play } from '../tools/walkthrough/play.mjs';
import { runs as m01 } from '../tools/walkthrough/m01.mjs';
import { runs as m02, LO as lo2 } from '../tools/walkthrough/m02.mjs';
import { runs as m03, LO as lo3 } from '../tools/walkthrough/m03.mjs';
import { runs as m04, LO as lo4 } from '../tools/walkthrough/m04.mjs';
import { runs as m05, LO as lo5 } from '../tools/walkthrough/m05.mjs';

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
    expectWin('m03', m03, lo3, 'persuasion', 4, 'persuasion');
    expectWin('m03', m03, lo3, 'documentation', 4, 'documentation');
    expectWin('m04', m04, lo4, 'persuasion', 5, 'persuasion');
    expectWin('m05', m05, lo5, 'persuasion', 3, 'persuasion');
    expectWin('m05', m05, lo5, 'documentation', 5, 'documentation');
    expectWin('m05', m05, lo5, 'pressure', 2, 'pressure');
  });

  t('m04 Pressure does not win because the train left, and a Detain does not crash', () => {
    const row = m04.pressure;
    const missed = play('m04', { squad: row[0], plan: row[1], budget: 10, loadouts: lo4, force: 'fail', seed: 1 });
    assert.notEqual(missed.outcome && missed.outcome.result, 'win');
    assert.equal(missed.s.targets.haldane.removed, false);
    const held = play('m04', {
      squad: row[0], plan: () => [{ d: 'KES', o: 'e_custody', t: 'haldane' }], budget: 10, loadouts: lo4, force: 'success', seed: 1,
      patch: s => { s.ops.KES.location = 'platform2'; s.ops.KES.c = 4; s.ops.KES.r = 1; s.ops.TAM.location = 'platform2'; },
    });
    assert.equal(held.s.targets.haldane.removed, true);
    assert.equal(held.outcome && held.outcome.result, 'win');
    assert.equal(held.outcome.route, 'pressure');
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
