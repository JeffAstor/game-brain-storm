/**
 * phases.js — the phase state machine: Movement -> Directive -> Resolution -> (Opposition) -> next turn.
 * Pure state transitions; the UI calls these and re-renders. No DOM.
 */
import { logLine } from './state.js';
import { targetsFor, allActiveOps, resolveAll, checkOutcome, computeVision, initFog, runOppositionActors, noteSightings, applyScript, applyAlertStep, tickCards } from './rules.js';

const addMinutes = (s, n) => { s.minutes += n; };

export function startMission(s) {
  initFog(s);
  applyScript(s);
  logLine(s, `Assignment opened: ${s.mission.name}.`);
  logLine(s, 'Movement Phase started.');
}

/** Movement -> Directive. Unused MP is lost. Valid targets are computed now (doc 1). */
export function endMovement(s) {
  if (s.phase !== 'movement') return;
  addMinutes(s, s.mission.clock.minutesPerPhase);
  logLine(s, 'Movement Phase ended. Unused movement points are lost.');
  for (const id of s.opOrder) { const o = s.ops[id]; o.dir = null; o.targets = targetsFor(s, o); }
  const n = allActiveOps(s).length;
  logLine(s, 'Directive Phase started.');
  logLine(s, n ? `${n} operative${n === 1 ? '' : 's'} with a valid target.` : 'No operative has a valid target.');
  noteSightings(s);
  s.phase = 'directive';
}

/** The Lock button is enabled once every operative with a target has chosen or passed. */
export const canLock = s => s.phase === 'directive' && allActiveOps(s).every(o => !!o.dir);

/** Directive -> Resolution: resolve everything now, then check win/lose. */
export function lockAndResolve(s) {
  if (!canLock(s)) return;
  addMinutes(s, s.mission.clock.minutesPerPhase);
  const filed = s.opOrder.filter(i => s.ops[i].dir && !s.ops[i].dir.pass).length;
  logLine(s, `Directives locked (${filed} filed).`);
  s.phase = 'resolution';
  logLine(s, 'Resolution Phase started.');
  resolveAll(s);
  addMinutes(s, s.mission.clock.minutesPerPhase);
  s.outcome = checkOutcome(s);
  if (s.outcome) logLine(s, `Assignment closed: ${s.outcome.reason}`, s.outcome.result === 'win' ? 'good' : 'bad');
}

/**
 * Resolution -> Opposition -> next Movement. Every target with a `behaviour` acts (rules.runOppositionActors).
 * Losses (PC 0, Public Order collapse) are checked again afterwards. Events are kept on s.lastOpposition.
 */
export function runOpposition(s) {
  s.phase = 'opposition';
  addMinutes(s, s.mission.clock.minutesPerPhase);
  logLine(s, 'Opposition Phase started.');
  const ev = runOppositionActors(s);
  ev.push(...applyAlertStep(s));
  if (!ev.length) logLine(s, 'Opposition turn: no activity recorded.');
  s.lastOpposition = ev;
  computeVision(s);
  const out = checkOutcome(s, { loseOnly: true });
  if (out) { s.outcome = out; logLine(s, `Assignment closed: ${out.reason}`, 'bad'); }
  return ev;
}

export function nextTurn(s) {
  s.turn++;
  for (const id of s.opOrder) { const o = s.ops[id]; o.mp = o.maxMp; o.dir = null; o.targets = []; }
  s.phase = 'movement';
  s.carbonOffer = null;
  tickCards(s);
  computeVision(s);
  applyScript(s);
  logLine(s, `Movement Phase started. Turn ${s.turn} of ${s.mission.turnLimit}.`);
}
