/**
 * Replays a designer's walkthrough through the real phase loop.
 * A file with status "pending", or with no turns, is not played.
 * A turn that the engine refuses is reported with that turn, the action, and the state.
 */
import { createState } from './state.js';
import * as R from './rules.js';
import * as P from './phases.js';
import * as SQ from './squad.js';

function snapshot(s) {
  return {
    turn: s.turn,
    phase: s.phase,
    pc: s.pc,
    po: s.po,
    outcome: s.outcome ? { result: s.outcome.result, route: s.outcome.route || null, reason: s.outcome.reason } : null,
    flags: { ...s.flags },
    ops: Object.fromEntries(s.opOrder.map(id => {
      const o = s.ops[id];
      return [id, { c: o.c, r: o.r, location: o.location || null, mp: o.mp }];
    })),
  };
}

function diverge(s, action, detail) {
  return { pending: false, ok: false, turn: s.turn, action: action || null, detail, state: snapshot(s) };
}

export function playWalkthrough(spec, { mission, catalog, props }) {
  if (!spec || spec.status === 'pending' || !Array.isArray(spec.turns) || spec.turns.length === 0) {
    return { pending: true, ok: true, mission: spec && spec.mission, turns: (spec && spec.turns && spec.turns.length) || 0 };
  }
  const s = createState(SQ.buildMission(mission, spec.squad), catalog, spec.seed == null ? 1 : spec.seed, props);
  P.startMission(s);
  for (const step of spec.turns) {
    if (s.outcome) return diverge(s, null, 'the assignment had already closed');
    if (step.turn != null && s.turn !== step.turn) return diverge(s, null, `the engine is on turn ${s.turn}, the walkthrough says turn ${step.turn}`);
    for (const move of step.moves || []) {
      const ok = move.travel
        ? R.travelOperative(s, move.op, move.travel)
        : R.moveOperative(s, move.op, move.to[0], move.to[1]);
      if (!ok) return diverge(s, move, 'move was not legal');
    }
    P.endMovement(s);
    for (const play of step.plays || []) {
      const op = s.ops[play.op];
      if (play.option === 'pass' && (!op || !op.targets.length)) continue;
      if (!R.lockDirective(s, play.op, play.option, play.target)) return diverge(s, play, 'play was not legal');
    }
    if (!P.canLock(s)) return diverge(s, null, 'an operative with a target had neither filed nor passed');
    P.lockAndResolve(s);
    if (s.outcome) break;
    P.runOpposition(s);
    if (s.outcome) break;
    P.nextTurn(s);
  }
  const expect = spec.expect || null;
  if (expect && expect.result == null) {
    if (s.outcome) return diverge(s, null, 'expected the assignment to still be open');
    return { pending: false, ok: true, state: snapshot(s) };
  }
  if (expect) {
    if (!s.outcome || s.outcome.result !== expect.result) {
      return diverge(s, null, `expected ${expect.result}, the engine has ${s.outcome ? s.outcome.result : 'no outcome'}`);
    }
    if (expect.route && s.outcome.route !== expect.route) {
      return diverge(s, null, `expected route ${expect.route}, the engine closed ${s.outcome.route || 'without a route'}`);
    }
  }
  return { pending: false, ok: true, outcome: s.outcome || null, state: snapshot(s) };
}

/** Thrown when a supplied walkthrough does not match the engine. The message names the turn, the action and the state. */
export function assertWalkthrough(result) {
  if (result.pending || result.ok) return result;
  const err = new Error(`Walkthrough diverged on turn ${result.turn}: ${result.detail}. Action ${JSON.stringify(result.action)}. State ${JSON.stringify(result.state)}`);
  err.report = result;
  throw err;
}
