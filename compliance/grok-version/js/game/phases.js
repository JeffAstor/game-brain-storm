/**
 * phases.js — the phase state machine: Movement -> Directive -> Resolution -> (Opposition) -> next turn.
 * Pure state transitions; the UI calls these and re-renders. No DOM.
 */
import { TUNING } from '../data/tuning.js';
import { logLine } from './state.js';
import { targetsFor, allActiveOps, resolveAll, checkOutcome, computeVision, initFog, runOppositionActors, noteSightings, applyScript, applyAlertStep, tickCards, changeAlert, changePC, tickTransit, liveSnap } from './rules.js';
import { conditionMet } from './mission.js';
import { drawLocationEvent, applyPendingEvent } from './events.js';

function applyInquiry(s) {
  const c = s.mission.crisis;
  if (!c || s.outcome) return;
  if ((s.heat || 0) < (c.atHeat != null ? c.atHeat : TUNING.heat.max)) return;
  const safe = c.success ? conditionMet(liveSnap(s), c.success) : false;
  if (!s.flags.crisis) {
    s.flags.crisis = true;
    s.flags.crisisLeft = c.turns || TUNING.events.crisisTurns;
    logLine(s, `The Committee of Inquiry is in session. The file must be off the desk within ${s.flags.crisisLeft} turns.`, 'bad');
    return;
  }
  s.flags.crisisLeft -= 1;
  if (s.flags.crisisLeft <= 0 && !safe) {
    s.outcome = { result: 'lose', reason: 'The Committee has the file.', partial: c.counts === 'partial' };
    s.flags.crisisLost = true;
    if (s.campaign) s.campaign.lostInquiries = (s.campaign.lostInquiries || 0) + 1;
    logLine(s, s.outcome.reason, 'bad');
  }
}

const addMinutes = (s, n) => { s.minutes += n; };

export function startMission(s) {
  initFog(s);
  applyScript(s);
  logLine(s, `Assignment opened: ${s.mission.name}.`);
  logLine(s, 'Movement phase started.');
}

/** Movement -> Directive. Unused MP is lost. Valid targets are computed now (doc 1). */
export function endMovement(s) {
  if (s.phase !== 'movement') return;
  addMinutes(s, s.mission.clock.minutesPerPhase);
  logLine(s, 'Movement phase ended. Unused movement points are lost.');
  for (const id of s.opOrder) {
    const o = s.ops[id];
    if (o.transit) { o.targets = []; o.dir = { pass: true, travel: true }; continue; }
    o.dir = null;
    o.targets = targetsFor(s, o);
  }
  const n = allActiveOps(s).length;
  logLine(s, 'Directive phase started.');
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
  logLine(s, `Directives filed (${filed} filed).`);
  s.phase = 'resolution';
  logLine(s, 'Resolution phase started.');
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
  logLine(s, 'Opposition phase started.');
  const ev = runOppositionActors(s);
  ev.push(...applyAlertStep(s));
  const drawn = drawLocationEvent(s);
  if (drawn) ev.push({ kind: 'event', text: drawn.name });
  if (!ev.length) logLine(s, 'Opposition turn: no activity recorded.');
  s.lastOpposition = ev;
  computeVision(s);
  const out = checkOutcome(s, { loseOnly: true });
  if (out) { s.outcome = out; logLine(s, `Assignment closed: ${out.reason}`, 'bad'); }
  return ev;
}

export function nextTurn(s) {
  tickTransit(s);
  s.turn++;
  for (const id of s.opOrder) { const o = s.ops[id]; o.mp = o.maxMp; o.dir = null; o.targets = []; }
  s.phase = 'movement';
  s.carbonOffer = null;
  const pending = applyPendingEvent(s);
  if (pending && pending.effect === 'alert') changeAlert(s, pending.amount || 1, pending.name);
  if (pending && pending.effect === 'pc') changePC(s, -(pending.amount || 1), pending.name, 'penalty');
  applyInquiry(s);
  tickCards(s);
  computeVision(s);
  applyScript(s);
  logLine(s, `Movement phase started. Turn ${s.turn} of ${s.mission.turnLimit}.`);
}
