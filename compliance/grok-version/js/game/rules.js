/**
 * rules.js — the game rules from the design document, as pure functions over the state.
 * Sections referenced: 1 (core rules), 2 (roles), 3 (directive system), 4 (meters), 7 (fog).
 * No DOM access here, so these can be tested from node (see tests/rules.test.mjs).
 */
import { key, inBounds, cellDef, enterCost, isAdjacent, manhattan, hasLineOfSight, edgeBetween, edgeBlocksMove, edgeBlocksSight } from './board.js';
import { isOccupied, opByRole, nextRandom, randInt, logLine, propAt, propBlocksSight, entityById, opAt, targetAt, propBlocksMove } from './state.js';
import { TUNING } from '../data/tuning.js';
import { alertBand, applyHeatGain, canSlotOffRole, shiftLadder, chanceOf } from './metrics.js';
import { fireScripts, boardImage } from './mission.js';
import { npcPlace, conditionMet as met, classify, winRoute, whenMet } from './conditions.js';
import { partialCopy, turnsExhaustedText } from './narrative.js';
import { standardTrait } from './roster.js';

const RISK_ORDER = TUNING.risk.rungOrder;
const RESOLVE_ORDER = ['low', 'medium', 'high'];

/* ------------------------------------------------------------------ movement */

/**
 * Cells an operative can reach this phase (design doc 1: orthogonal, cost per cell, unused MP lost).
 * Dijkstra over the grid. Cells holding another operative/target and impassable cells are blocked.
 * @returns {{dist:Object<string,number>, prev:Object<string,string>}}
 */
export function reachable(s, op) {
  const map = boardOf(s, op.location), dist = {}, prev = {}, best = {};
  const open = [{ c: op.c, r: op.r, d: 0 }];
  dist[key(op.c, op.r)] = 0;
  best[key(op.c, op.r)] = 0;
  while (open.length) {
    open.sort((a, b) => a.d - b.d);
    const cur = open.shift();
    if (cur.d > best[key(cur.c, cur.r)]) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = cur.c + dc, nr = cur.r + dr;
      if (edgeBlocksMove(edgeBetween(map, cur.c, cur.r, nc, nr))) continue;
      const cost = enterCost(map, nc, nr);
      if (cost === Infinity) continue;
      const loc = op.location;
      if (propBlocksMove(propAt(s, nc, nr, loc), s.turn) || targetAt(s, nc, nr, loc)) continue;
      const ally = opAt(s, nc, nr, loc);
      const nd = cur.d + cost;
      if (nd > op.mp) continue;
      const k = key(nc, nr);
      if (best[k] !== undefined && nd >= best[k]) continue;
      best[k] = nd;
      prev[k] = key(cur.c, cur.r);
      open.push({ c: nc, r: nr, d: nd });
      // An ally can be crossed. The move still has to finish on an empty cell.
      if (!ally || ally === op) dist[k] = nd;
    }
  }
  return { dist, prev };
}

/** Path (list of {c,r}, excluding the start) from the result of reachable(). */
export function pathTo(reach, op, c, r) {
  const path = [];
  let k = key(c, r);
  while (k && k !== key(op.c, op.r)) { const [pc, pr] = k.split(',').map(Number); path.unshift({ c: pc, r: pr }); k = reach.prev[k]; }
  return path;
}

/** Move an operative to a reachable cell and spend the MP. Returns false when illegal. */
export function moveOperative(s, opId, c, r) {
  const op = s.ops[opId];
  if (s.phase !== 'movement' || !op) return false;
  const map = boardOf(s, op.location);
  const reach = reachable(s, op), cost = reach.dist[key(c, r)];
  if (cost === undefined || cost === 0) return false;
  let pc = op.c, pr = op.r;
  for (const step of pathTo(reach, op, c, r)) {                 // closed (unlocked) doors open as you walk through
    const p = propAt(s, step.c, step.r);
    if (p && p.state === 'closed') { p.state = 'open'; logLine(s, `${op.id} opens the ${p.name.toLowerCase()}.`); }
    const edge = edgeBetween(map, pc, pr, step.c, step.r);
    if (edge && edge.kind === 'door' && edge.state === 'closed') { edge.state = 'open'; logLine(s, `${op.id} opens the ${edge.name || 'door'}.`); }
    pc = step.c; pr = step.r;
  }
  op.c = c; op.r = r; op.mp -= cost;
  computeVision(s);
  return true;
}

/** Sight blocker for hasLineOfSight: closed doors and tall props. */
export const sightBlocker = (s, loc) => (c, r) => propBlocksSight(propAt(s, c, r, loc || s.view), s.turn);

/** Two pieces share a board. A piece with no location is on the single legacy board. */
export function sameBoard(a, b) {
  if (!a || !b) return false;
  if (!a.location || !b.location) return true;
  return a.location === b.location;
}

/** The grid the actor is standing on, not whichever board the camera last showed. */
export function boardOf(s, locId) {
  if (!locId || !s.mission.playLocations || locId === s.view) return s.mission.map;
  const loc = s.mission.playLocations.find(l => l.id === locId);
  if (!loc || !loc.board) return s.mission.map;
  const blocked = new Set((loc.board.blocked || []).map(([c, r]) => c + ',' + r));
  const layout = [];
  for (let r = 0; r < loc.board.rows; r++) {
    let line = '';
    for (let c = 0; c < loc.board.cols; c++) line += blocked.has(c + ',' + r) ? '#' : '.';
    layout.push(line);
  }
  return {
    size: { cols: loc.board.cols, rows: loc.board.rows },
    layout,
    legend: s.mission.map.legend,
    edges: loc.board.edges || [],
  };
}

/* ----------------------------------------------------------------------- fog */

/** Recompute which cells are visible now; seen cells are remembered (doc section 7). */
export function computeVision(s) {
  const map = s.mission.map;
  s.visible = {};
  for (const id of s.opOrder) {
    const o = s.ops[id], v = o.vision;
    for (let r = o.r - v; r <= o.r + v; r++) for (let c = o.c - v; c <= o.c + v; c++) {
      if (!inBounds(map, c, r)) continue;
      if ((c - o.c) ** 2 + (r - o.r) ** 2 > v * v + 1) continue;
      if (hasLineOfSight(map, o.c, o.r, c, r, sightBlocker(s))) { s.visible[key(c, r)] = true; s.explored[key(c, r)] = true; }
    }
  }
}

export function revealArea(s, c0, r0, rad) {
  const map = s.mission.map;
  for (let r = r0 - rad; r <= r0 + rad; r++) for (let c = c0 - rad; c <= c0 + rad; c++) if (inBounds(map, c, r)) s.explored[key(c, r)] = true;
}

/** Initial exploration from mission.fog. */
export function initFog(s) {
  const fog = s.mission.fog || { enabled: false };
  const map = s.mission.map;
  if (!fog.enabled || fog.initiallyExplored === 'all') {
    for (let r = 0; r < map.size.rows; r++) for (let c = 0; c < map.size.cols; c++) s.explored[key(c, r)] = true;
  }
  computeVision(s);
}

/* --------------------------------------------------------------- directives */

/** Valid targets for an operative: adjacent ones, plus visible ones within 5 cells for the Scout (doc 2). */
export function targetsFor(s, op) {
  const map = s.mission.map, list = [];
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    if (t.removed || t.left || !sameBoard(op, t)) continue;
    const board = boardOf(s, op.location);
    const adj = isAdjacent(op, t) && !edgeBlocksSight(edgeBetween(board, op.c, op.r, t.c, t.r));
    const los = hasLineOfSight(board, op.c, op.r, t.c, t.r, sightBlocker(s, op.location));
    const far = op.role === 'scout' && !adj && manhattan(op, t) <= 5 && los;
    const seen = !adj && !far && manhattan(op, t) <= op.vision && los;
    const presenceReach = op.trait === 'longStanding' && !adj && manhattan(op, t) <= 2 && los;
    if (adj || far) list.push({ id: t.id, kind: t.kind, name: t.name, adjacent: adj, los, presenceReach: false });
    else if (presenceReach) list.push({ id: t.id, kind: t.kind, name: t.name, adjacent: false, los, presenceReach: true });
    else if (seen) {
      const entry = { id: t.id, kind: t.kind, name: t.name, adjacent: false, los: true };
      if (optionsFor(s, op, entry).length || basicOptions(s, op, entry).length) list.push(entry);
    }
  }
  for (const id of s.propOrder) {                                           // interactable props: adjacent only
    const p = s.props[id];
    if (!p.interact || p.hidden || !sameBoard(op, p) || !isAdjacent(op, p)) continue;
    if (p.state === 'locked' && !optionsFor(s, op, { id: p.id, kind: 'door', name: p.name, adjacent: true, prop: true }).some(o => o.ok && o.ok.unlock)) {
      /* a locked prop is still a target for the card that opens it */
    }
    const entry = { id: p.id, kind: p.interact, name: p.name, adjacent: true, prop: true };
    if (optionsFor(s, op, entry).length) list.push(entry);                  // only list props this operative can use now
  }
  return list;
}

/** Item ids carried by this operative or by an operative standing next to it (documents can be handed across). */
export function itemsAtHand(s, op) {
  const out = [...op.carry];
  for (const id of s.opOrder) { const o = s.ops[id]; if (o !== op && sameBoard(op, o) && isAdjacent(o, op)) out.push(...o.carry); }
  return out;
}

/**
 * Guards (targets with behaviour.watch) that can see this operative: within the watch radius, in line of sight,
 * not quiet, and the Scout has not observed them (an observation on file means the patrol is timed).
 */
export function watchersOf(s, op) {
  return s.targetOrder.map(i => s.targets[i]).filter(t => {
    const w = t.behaviour && t.behaviour.watch;
    if (!w || t.removed || !sameBoard(op, t) || isQuiet(t) || s.intel[t.id]) return false;
    const board = boardOf(s, op.location);
    const locAlert = (op.location && s.alertByLoc && s.alertByLoc[op.location] != null) ? s.alertByLoc[op.location] : (s.alert || 0);
    const bonus = alertBand(locAlert).guardVision || 0;
    return manhattan(op, t) <= w.radius + bonus && hasLineOfSight(board, t.c, t.r, op.c, op.r, sightBlocker(s, op.location));
  });
}

/** An operative was in a watcher's sight this turn (Alert does not fall). */
export function noteSightings(s) {
  if (s.spotted) return;
  for (const id of s.opOrder) if (watchersOf(s, s.ops[id]).length) { s.spotted = true; return; }
}

/** A target with a quietAt threshold stops acting in the Opposition phase once its compliance reaches it. */
export const isQuiet = t => t.quietAt !== null && t.quietAt !== undefined && t.compliance >= t.quietAt;

/** Supporting factors that improve risk by one step (doc 3 "Risk Levels"). */
export function supportsFor(s, op, targetId) {
  const out = [];
  if (op.role === 'talker') {
    const paper = opByRole(s, 'paper'), enf = opByRole(s, 'enforcer');
    if (paper && sameBoard(op, paper) && isAdjacent(op, paper)) out.push('Paper adjacent: countersigned copy');
    else if (s.countersign[targetId]) out.push('Countersigned copy supplied this turn');
    const enfReach = enf && sameBoard(op, enf) && (isAdjacent(op, enf) || (enf.trait === 'longStanding' && manhattan(op, enf) <= 2));
  if (enfReach) out.push('Enforcer adjacent: visible intimidation modifier');
    else if (s.presence[targetId]) out.push('Visible presence maintained here');
  }
  if (op.role === 'enforcer' && s.countersign[targetId]) out.push('Custody paperwork countersigned this turn');
  if (s.intel[targetId]) out.push('Scout observation on file');
  if (s.assist && s.assist[targetId]) out.push('An operative is assisting');
  return out;
}

/** One step for any support, one step if watched, clamped to Low–High. */
export function effectiveRisk(risk, supports, watched = false) {
  let i = RISK_ORDER.indexOf(risk);
  if (i < 0) i = TUNING.risk.ladder.findIndex(r => r.id === risk);
  if (supports.length) i -= 1;
  if (watched) i += 1;
  return RISK_ORDER[Math.max(0, Math.min(RISK_ORDER.length - 1, i))];
}

/** Chance for a rung. A mission table wins when it names that rung; otherwise tuning.js. */
export function chanceFor(s, rung) {
  const table = (s.mission && s.mission.rules && s.mission.rules.successChance) || {};
  if (table[rung] !== undefined) return table[rung];
  return chanceOf(rung);
}

/**
 * Five-step ladder with the ±2 cap. Low, moderate and high still clamp when the only
 * modifiers are support and a watching guard.
 * Hidden Resolve returns a chance range; the roll itself uses the true tier.
 */
export function assessRisk(s, op, opt, ent, { crossRole = false } = {}) {
  const sup = ent && ent.id ? supportsFor(s, op, ent.id) : [];
  const watched = !!(opt.covert && watchersOf(s, op).length);
  const isNpc = !!(ent && s.targets && s.targets[ent.id]);
  const cares = isNpc && (opt.vsResolve === true || (opt.vsResolve !== false && (opt.role === 'talker' || opt.role === 'enforcer')));
  const resName = isNpc ? (ent.resolve || 'medium') : 'medium';
  const resStep = TUNING.risk.steps.resolve[resName] ?? 0;
  const lev = !!(isNpc && ent.leverage > 0 && (op.role === 'talker' || op.role === 'enforcer') && TUNING.leverage.auto);
  const ignore = lev && TUNING.leverage.ignoreResolve;
  const band = alertBand(s.alert || 0);
  const offSteps = crossRole && opt.offRole ? (opt.offRole.riskSteps || 0) : 0;
  const trait = (op.rank || 0) >= 1 ? standardTrait(op) : null;
  let traitSteps = 0;
  if (trait && trait.effect && trait.effect.type === 'riskStepBetter') {
    const fx = trait.effect;
    const once = fx.perMission && s.traitUsed && s.traitUsed[op.id];
    if (!once && fx.cardClass && opt.class === fx.cardClass && ent && ent.kind === fx.targetKind) traitSteps -= fx.steps || 1;
    if (!once && fx.option && opt.id === fx.option) traitSteps -= fx.steps || 1;
  }
  const hidden = cares && !ent.resolveRevealed;

  function rungFor(resolveDelta) {
    const modern = !!((cares && !ignore && resolveDelta) || lev || offSteps || (opt.covert && band.covertSteps));
    if (!modern) return effectiveRisk(opt.risk, sup, watched);
    let steps = sup.length ? TUNING.risk.steps.roleBonus : 0;
    if (opt.covert && band.covertSteps) steps += band.covertSteps;
    else if (watched) steps += 1;
    if (cares && !ignore) steps += resolveDelta;
    if (lev) steps += TUNING.leverage.riskSteps;
    steps += offSteps + traitSteps;
    return shiftLadder(opt.risk, steps);
  }

  const trueDelta = cares && !ignore ? resStep : 0;
  const rung = rungFor(trueDelta);
  let deltas = [trueDelta];
  if (hidden && !ignore) {
    if (ent.resolveHint === 'low') deltas = [-1];
    else if (ent.resolveHint === 'mediumOrHigher') deltas = [0, 1];
    else deltas = [-1, 0, 1];
  }
  const chances = deltas.map(d => chanceFor(s, rungFor(d)));
  const min = Math.min(...chances), max = Math.max(...chances);
  const pct = c => Math.round(c * 100);
  const label = pct(min) === pct(max) ? `${pct(max)}%` : `${pct(max)}-${pct(min)}%`;
  return {
    rung, chance: chanceFor(s, rung), min, max, label, hidden, supports: sup, watched,
    leverage: lev, ignoreResolve: ignore, resolveStep: cares ? resStep : 0, offSteps, band: band.id, crossRole: !!crossRole,
  };
}

function passesCommonGates(s, op, target, o, pc) {
  const ent = entityById(s, target.id);
  if (!o.kinds || !o.kinds.includes(target.kind)) return false;
  if (!target.adjacent && !o.range && !(o.los && target.los) && !(o.presence && target.presenceReach)) return false;
  if (o.uses && (s.resources[o.uses] || 0) <= 0) return false;
  if ((pc || 0) > s.pc) return false;
  return requirementsMet(s, op, ent, o.requires || {});
}

/** Options that pass every gate for this operative and target. Role-gated, as in Phase 1. */
function cardReady(s, op, o) {
  if (o.reaction) return false;
  if (Array.isArray(op.cards) && !op.cards.includes(o.id) && !o.basic) return false;
  const left = s.exhausted && s.exhausted[op.id] && s.exhausted[op.id][o.id];
  if (left) return false;
  return true;
}

export function optionsFor(s, op, target) {
  return Object.values(s.options).filter(o => {
    if (o.basic) return false;
    if (o.role !== op.role && o.role !== 'any') return false;
    if (!cardReady(s, op, o)) return false;
    return passesCommonGates(s, op, target, o, o.pc || 0);
  });
}

/**
 * Role options plus at most one off-role card, when the mission allows it.
 * The surcharge comes from that card's own off-role data.
 */
export function menuOptions(s, op, target) {
  const own = optionsFor(s, op, target);
  if (!s.mission.rules || !s.mission.rules.allowOffRole) return own;
  const cross = [];
  for (const o of Object.values(s.options)) {
    if (o.basic || o.role === op.role || o.role === 'any') continue;
    const gate = canSlotOffRole({ card: o, operativeRole: op.role, offRoleCardId: op.offRoleCard || null });
    if (!gate.ok || !gate.offRole) continue;
    if (!cardReady(s, op, o)) continue;
    const pc = (o.pc || 0) + ((gate.spec && gate.spec.pc) || 0);
    if (!passesCommonGates(s, op, target, o, pc)) continue;
    cross.push(Object.assign({}, o, { crossRole: true, offRole: gate.spec, pc }));
  }
  return own.concat(cross);
}

/** Shared verbs that cost the directive (Observe, Talk, Assist) for this target. */
export function basicOptions(s, op, target) {
  return Object.values(s.options).filter(o => o.basic && (o.role === op.role || o.role === 'any') && passesCommonGates(s, op, target, o, o.pc || 0));
}

/** Option `requires` gates. Every listed requirement must hold. */
export function requirementsMet(s, op, ent, req) {
  if (req.flag && !s.flags[req.flag]) return false;                         // information / document gate
  if (req.notFlag && s.flags[req.notFlag]) return false;
  if (req.complianceAtLeast !== undefined && !(ent && ent.compliance >= req.complianceAtLeast)) return false;
  if (req.state && !(ent && ent.state === req.state)) return false;         // e.g. a door that is 'locked'
  if (req.holds && !(ent && ent.holds && ent.holds.length)) return false;   // a cabinet that still holds something
  if (req.keyFor) {
    const doorId = ent && ent.keyFor;
    const door = doorId && (s.props[doorId] || (s.mission.playLocations || []).flatMap(l => l.exits || []).find(e => e.id === doorId));
    if (!(door && (door.state === 'locked' || door.locked))) return false;
  }
  if (req.carrying && !itemsAtHand(s, op).some(i => req.carrying === true || i === req.carrying)) return false;
  if (req.targetRemoved && !(s.targets[req.targetRemoved] && s.targets[req.targetRemoved].removed)) return false;
  if (req.canSign && !(ent && (ent.condition || 'fit') === 'fit')) return false;
  if (req.target && !(ent && ent.id === req.target)) return false;
  if (req.leverage && !(ent && ent.leverage > 0)) return false;
  if (req.dossier && !(ent && ent.dossier && ent.dossier.length)) return false;
  if (req.beforeTurn != null && !(s.turn < req.beforeTurn)) return false;
  if (req.carryingAny && !itemsAtHand(s, op).some(i => req.carryingAny.includes(i))) return false;
  if (req.carryingAlso && !itemsAtHand(s, op).includes(req.carryingAlso)) return false;
  if (req.targetAt && !(ent && (ent.location === req.targetAt || (ent.cell && false)))) return false;
  if (req.adjacentProp) {
    const prop = Object.values(s.props).find(p => p.prop === req.adjacentProp || p.id === req.adjacentProp);
    if (!prop || !isAdjacent(op, prop)) return false;
  }
  if (req.adjacentPropInteract) {
    const prop = Object.values(s.props).find(p => p.interact === req.adjacentPropInteract && isAdjacent(op, p));
    if (!prop) return false;
  }
  if (req.prop) {
    const prop = Object.values(s.props).find(p => (p.prop === req.prop || p.id === req.prop) && isAdjacent(op, p));
    if (!prop) return false;
  }
  const known = new Set(['flag', 'notFlag', 'complianceAtLeast', 'state', 'holds', 'keyFor', 'carrying', 'targetRemoved', 'canSign', 'target', 'leverage', 'dossier', 'beforeTurn', 'carryingAny', 'carryingAlso', 'targetAt', 'anyLocation', 'adjacentProp', 'adjacentPropInteract', 'prop']);
  for (const k of Object.keys(req)) if (!known.has(k)) throw new Error('Unknown requires key: ' + k);
  return true;
}

export const allActiveOps = s => s.opOrder.map(i => s.ops[i]).filter(o => o.targets.length > 0);

/* --------------------------------------------------------------- meters */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function changePC(s, n, why, kind) {
  const sc = s.mission.scales.pc, before = s.pc;
  s.pc = clamp(s.pc + n, sc.min, sc.max);
  if (s.pc !== before) logLine(s, `${sc.label} ${n > 0 ? '+' : ''}${n}${why ? ' (' + why + ')' : ''}.`, n < 0 ? 'bad' : 'good');
  if (kind === 'penalty' && s.pc < before) s.stats.pcPenalties = (s.stats.pcPenalties || 0) + (before - s.pc);
}

const hasTag = (t, name) => (t.tags || []).some(x => String(x).toLowerCase() === String(name).toLowerCase());

function spendCard(s, op, opt, ok) {
  if (!opt.use && !opt.oncePerMission && !opt.signature) return;
  s.exhausted = s.exhausted || {};
  s.exhausted[op.id] = s.exhausted[op.id] || {};
  if (!ok && op.trait === 'spareCopy' && opt.role === 'paper' && !s.spareCopyUsed) {
    s.spareCopyUsed = true;
    logLine(s, `${op.id} Spare Copy: the failed Paper card is not exhausted.`);
    return;
  }
  if (opt.oncePerMission || opt.signature || opt.use === 'single') s.exhausted[op.id][opt.id] = 99;
  else if (opt.use === 'exhaust') s.exhausted[op.id][opt.id] = opt.recharge || TUNING.loadout.exhaustRecharge;
}

export function tickCards(s) {
  for (const id of Object.keys(s.exhausted || {})) {
    for (const card of Object.keys(s.exhausted[id])) {
      if (s.exhausted[id][card] >= 99) continue;
      s.exhausted[id][card] -= 1;
      if (s.exhausted[id][card] <= 0) delete s.exhausted[id][card];
    }
  }
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    if (t.poisonAt != null && s.turn >= t.poisonAt && t.condition !== 'out') {
      t.condition = 'out';
      t.tags = [...(t.tags || []), 'Hospitalised'];
      noteRemoval(s, t);
      logLine(s, `${t.name} is Hospitalised.`, 'bad');
    }
  }
}
const sharesTag = (a, b) => (a.tags || []).some(tag => hasTag(b, tag));

export function changeAlert(s, n, why, locId) {
  const loc = locId || s.view;
  const before = (loc && s.alertByLoc && s.alertByLoc[loc] != null) ? s.alertByLoc[loc] : (s.alert || 0);
  const next = clamp(before + n, TUNING.alert.min, TUNING.alert.max);
  if (s.alertByLoc && loc) s.alertByLoc[loc] = next;
  if (!loc || loc === s.view) s.alert = next;
  if (next === before) return next;
  const band = alertBand(next);
  logLine(s, `Alert ${next > before ? '+' : ''}${next - before} to ${next} (${band.name})${why ? ' — ' + why : ''}.`, next > before ? 'bad' : 'good');
  if (before < TUNING.alert.max && next >= TUNING.alert.max && !s.exposureHeat) {
    s.exposureHeat = true;
    const gain = applyHeatGain(s.heat || 0, TUNING.heat.sources.exposure, { dayStartHeat: s.dayStartHeat ?? s.heat ?? 0, gainedToday: s.heatGainedToday || 0 });
    s.heat = gain.heat;
    s.heatGainedToday = (s.heatGainedToday || 0) + gain.gained;
    logLine(s, `Heat +${gain.gained} (a site reached Alert ${TUNING.alert.max}).`, 'bad');
  }
  return next;
}

function bumpResolve(t, dir) {
  const i = RESOLVE_ORDER.indexOf(t.resolve || 'medium');
  t.resolve = RESOLVE_ORDER[clamp((i < 0 ? 1 : i) + dir, 0, RESOLVE_ORDER.length - 1)];
}

export function changePO(s, delta, where) {
  const sc = s.mission.scales.publicOrder, before = s.po, top = sc.levels[0].level;
  s.po = clamp(s.po + delta, sc.collapseLevel, top);
  if (s.po === before) return;
  const name = sc.levels.find(l => l.level === s.po).name.toUpperCase();
  logLine(s, `${sc.label} ${s.po < before ? 'degraded' : 'improved'} to ${name}. (${String(where || 'DISTRICT').toUpperCase()})`, s.po < before ? 'bad' : 'good');
  s.stats.poLowest = Math.min(s.stats.poLowest, s.po);
  const d = sc.disturbance;
  const disturbed = d && (d.level != null ? d.level : d.atOrBelow);
  // Only a change that lands on Disturbed, from above it, during the assignment.
  // Opening already there does not call this. Falling past it does not charge.
  if (d && before > disturbed && s.po === disturbed) {
    logLine(s, 'Public Order fell to Disturbed.', 'bad');
    changePC(s, -d.pcCost, `${sc.label} fell to Disturbed`, 'penalty');
  }
}

export function changeCompliance(s, targetId, n) {
  const t = s.targets[targetId], max = s.mission.scales.compliance.max;
  t.compliance = clamp(t.compliance + n, 0, max);
}

/* -------------------------------------------------------- lock & resolution */

/**
 * Lock one operative's directive (or pass). PC is paid at lock time (doc 4 "Spending").
 * @returns {boolean} true when accepted
 */
export function lockDirective(s, opId, optionId, targetId) {
  const op = s.ops[opId];
  if (s.phase !== 'directive' || !op || op.dir || !op.targets.length) return false;
  if (optionId === 'pass') { op.dir = { pass: true, title: 'Pass' }; logLine(s, `${op.id} passes this turn.`); return true; }
  const squadDebts = s.mission.squad && s.mission.squad.personal && s.mission.squad.personal.oldDebts;
  const legacyDebts = !!(s.mission.personal && s.mission.personal.kesslerIvo);
  const debtsOn = squadDebts
    ? op.id === squadDebts.operative && targetId === squadDebts.against
    : legacyDebts && (op.hired === 'kessler' || op.id === 'KES') && targetId === 'ivo';
  if (debtsOn) {
    if (s.flags.kesslerRefusesIvo) { logLine(s, 'Kessler will not act against Ivo.', 'bad'); return false; }
    if (!s.flags.oldDebtsUsed) {
      s.flags.oldDebtsUsed = true;
      const ok = nextRandom(s) < chanceOf(TUNING.macros.oldDebtsRung);
      if (!ok) {
        s.flags.kesslerRefusesIvo = true;
        s.exhausted[op.id] = s.exhausted[op.id] || {};
        s.exhausted[op.id].old_debts = 99;
        logLine(s, 'Old Debts. Kessler refuses. The card is exhausted for the mission.', 'bad');
        return false;
      }
      logLine(s, 'Old Debts. Kessler acts.');
    }
  }
  const opt = s.options[optionId], tg = op.targets.find(t => t.id === targetId);
  if (!opt || !tg) return false;
  const menu = menuOptions(s, op, tg).concat(basicOptions(s, op, tg));
  const picked = menu.find(o => o.id === optionId);
  if (!picked) return false;
  const pay = picked.pc || 0;
  if (pay) { s.pc = clamp(s.pc - pay, s.mission.scales.pc.min, s.mission.scales.pc.max); s.stats.pcSpent += pay; logLine(s, `${s.mission.scales.pc.label} -${pay} paid on lock (${picked.title}).`, 'bad'); }
  if (picked.crossRole) op.offRoleCard = picked.id;
  const filed = assessRisk(s, op, picked, entityById(s, targetId), { crossRole: !!picked.crossRole });
  op.dir = { pass: false, optId: optionId, title: picked.title, targetId, crossRole: !!picked.crossRole, offRole: picked.offRole || null, pcPaid: pay, risk: filed.rung, chance: filed.chance, baseRisk: picked.risk, watched: filed.watched };
  if (optionId === 'p_counter') s.countersign[targetId] = true;
  if (picked.presence) s.presence[targetId] = true;
  if (picked.assist) { s.assist = s.assist || {}; s.assist[targetId] = true; }
  logLine(s, `${op.id} locks: ${picked.title} (${tg.name}).`);
  return true;
}

/**
 * Resolve one operative's locked directive: risk-weighted random result (doc 3, "Resolution").
 * Returns an outcome record (used by the result pop-up) or null for a pass / no directive.
 */
function resolveOne(s, op) {
  const d = op.dir;
  if (!d) return null;
  if (d.pass) { logLine(s, `${op.id} passes. No directive filed.`); return null; }
  const opt = s.options[d.optId], t = entityById(s, d.targetId), isProp = !!s.props[d.targetId];
  if (!requirementsMet(s, op, t, opt.requires || {}) || (isProp && t.removed)) {   // e.g. the cabinet was emptied earlier this phase
    if (opt.pc) changePC(s, opt.pc, 'refund: no longer applicable');
    logLine(s, `${op.id}: ${opt.title} no longer applies (${t.name}). Directive withdrawn.`);
    d.result = 'void';
    return null;
  }
  const before = { comp: t.compliance, pc: s.pc, po: s.po };
  const optUse = d.crossRole ? Object.assign({}, opt, { offRole: d.offRole }) : opt;
  const assessed = assessRisk(s, op, optUse, t, { crossRole: !!d.crossRole });
  const sup = assessed.supports, watched = d.watched != null ? d.watched : assessed.watched;
  const risk = d.risk || assessed.rung;
  const chance = d.chance != null ? d.chance : assessed.chance;
  const ok = nextRandom(s) < chance;
  if (ok && opt.class === 'paper') s.flags.paperClassSucceeded = true;
  const trait = (op.rank || 0) >= 1 ? standardTrait(op) : null;
  if (trait && trait.effect && trait.effect.option === opt.id) {
    s.traitUsed = s.traitUsed || {};
    s.traitUsed[op.id] = true;
  }
  const res = ok ? opt.ok : opt.bad;
  if (ok && res.poison) { s.poisonUsed = true; s.flags.poisonUsed = true; }
  let text = res.text.replace('{target}', t.name);
  const fx = { unlocked: null, picked: null, flag: null, filed: null };
  if (res.comp && !isProp) {
    let n = randInt(s, res.comp[0], res.comp[1]);
    const paper = opByRole(s, 'paper');
    if (ok && res.paperBonus && paper && isAdjacent(op, paper)) n += res.paperBonus;
    const cap = opt.talkCap ? TUNING.talkCap : opt.cap;
    if (cap != null && n > 0) n = Math.min(n, Math.max(0, cap - t.compliance));
    changeCompliance(s, t.id, n);
    text += ` ${s.mission.scales.compliance.label} ${n >= 0 ? '+' : ''}${n}%.`;
  }
  if (ok && assessed.leverage && !isProp) {
    t.leverage = Math.max(0, (t.leverage || 0) - 1);
    const bonus = TUNING.leverage.compliance;
    changeCompliance(s, t.id, bonus);
    text += ` Leverage applied (+${bonus}%).`;
  }
  logLine(s, `${op.id} ${s.mission.roles[op.role].label}: ${text}`, ok ? 'good' : 'bad');
  s.stats.filed++; ok ? s.stats.ok++ : s.stats.bad++;
  if (res.pc) changePC(s, res.pc, opt.title, res.pc < 0 ? 'penalty' : undefined);
  if (res.po && (res.poChance === undefined || nextRandom(s) < res.poChance)) changePO(s, res.po, t.name);
  if (ok && res.poUp && nextRandom(s) < res.poUp) changePO(s, 1, t.name);
  if (ok && res.remove && !isProp) { noteRemoval(s, t); logLine(s, `${t.name} removed from the board.`, 'good'); }
  if (ok && res.intel && !isProp) s.intel[t.id] = true;
  if (ok && res.revealResolve && !isProp) { t.resolveRevealed = true; t.tagsRevealed = true; }
  if (ok && res.revealTags && !isProp) t.tagsRevealed = true;
  if (ok && res.revealDossier && t.dossier) {
    for (const id of t.dossier) if (s.targets[id]) { s.targets[id].resolveRevealed = true; s.targets[id].tagsRevealed = true; }
  }
  if (!ok && assessed.resolveStep !== undefined && !isProp && !t.resolveRevealed && (opt.vsResolve || opt.role === 'talker' || opt.role === 'enforcer')) {
    if ((t.resolve || 'medium') === 'low') { t.resolveHint = 'low'; logLine(s, `${t.name} seems close to agreeing.`); }
    else { t.resolveHint = 'mediumOrHigher'; logLine(s, `${t.name} seems unmoved.`); }
  }
  if (!ok && !isProp && hasTag(t, 'gossip')) {
    for (const id of s.targetOrder) {
      const other = s.targets[id];
      if (other !== t && !other.removed && sameBoard(t, other) && isAdjacent(t, other)) {
        changeCompliance(s, other.id, TUNING.gossip.compliance);
        logLine(s, `${t.name} gossips to ${other.name}.`, 'bad');
      }
    }
  }
  const smooth = !ok && op.trait === 'smooth' && opt.role === 'talker' && !s.smoothUsed;
  if (smooth) { s.smoothUsed = true; logLine(s, `${op.id} Smooth: this failure does not raise Alert.`); }
  if (opt.covert && watched && !smooth) changeAlert(s, TUNING.alert.sources.covertSeen, 'covert action seen');
  if (!ok && s.mission.alert && s.mission.alert.onFailure && !smooth) changeAlert(s, TUNING.alert.sources.failedAction, 'failed action');
  if (res.alert && !smooth) changeAlert(s, res.alert, opt.title);
  if (res.heat) {
    const gain = applyHeatGain(s.heat || 0, res.heat, { dayStartHeat: s.dayStartHeat ?? s.heat ?? 0, gainedToday: s.heatGainedToday || 0 });
    s.heat = gain.heat;
    s.heatGainedToday = (s.heatGainedToday || 0) + gain.gained;
    if (gain.gained) logLine(s, `Heat +${gain.gained}.`, 'bad');
  }
  if (ok && res.disappeared && !isProp) t.tags = [...(t.tags || []), 'Disappeared'];
  if (res.hurtOperative) {
    const shield = (op.rank || 0) >= 1 ? standardTrait(op) : (op.pickedTrait || null);
    const ignore = (shield && shield.effect && shield.effect.type === 'ignoreCondition') || (op.pickedTrait && op.pickedTrait.effect && op.pickedTrait.effect.type === 'ignoreCondition');
    const spec = (shield && shield.effect && shield.effect.type === 'ignoreCondition') ? shield : op.pickedTrait;
    if (ignore && spec && !(s.traitUsed && s.traitUsed[op.id])) {
      s.traitUsed = s.traitUsed || {};
      s.traitUsed[op.id] = true;
      logLine(s, `${op.id} ${spec.name || 'Unflappable'}: the first Hurt is ignored.`);
    } else { op.condition = 'hurt'; logLine(s, `${op.id} is Hurt.`, 'bad'); }
  }
  if (res.condition && !isProp) {
    t.condition = res.condition;
    logLine(s, `${t.name} is ${res.condition}.`, 'bad');
    if (res.condition !== 'fit') {
      changeAlert(s, TUNING.harm.alert, 'harm');
      changePO(s, TUNING.harm.publicOrder, t.name);
      for (const id of s.targetOrder) {
        const other = s.targets[id];
        if (other !== t && !other.removed && isAdjacent(t, other) && sharesTag(t, other)) bumpResolve(other, 1);
      }
    }
  }
  if (ok && res.reveal) revealArea(s, t.c, t.r, res.reveal);
  if (ok && res.paperwork) s.flags.paperwork = true;
  if (ok && res.unlock) {                                                   // a door (the target, or the door this NPC holds the key for)
    const door = isProp ? t : s.props[t.keyFor];
    if (door && door.state === 'locked') { door.state = 'open'; fx.unlocked = door.name; logLine(s, `${door.name} unlocked.`, 'good'); computeVision(s); }
  }
  if (ok && opt.id === 't_present' && itemsAtHand(s, op).includes('claim_ticket') && s.props.shelves && s.items.dossier) {
    s.flags['m04.prefiled'] = true;
    s.flags.claimPresented = true;
    s.props.shelves.holds = (s.props.shelves.holds || []).filter(i => i !== 'dossier');
    s.items.dossier.holder = { op: op.id };
    if (!op.carry.includes('dossier')) op.carry.push('dossier');
    logLine(s, `${op.id} presents the claim. The briefcase is released.`, 'good');
  }
  if (ok && res.pickup && t.holds && t.holds.length) {                      // take the first thing the prop holds
    const itemId = t.holds.shift(), item = s.items[itemId];
    item.holder = { op: op.id }; op.carry.push(itemId); fx.picked = item.name;
    logLine(s, `${op.id} takes ${item.name}.`, 'good');
    if (item.leverageOn && (op.role === 'scout' || op.role === 'paper') && s.targets[item.leverageOn]) {
      const npc = s.targets[item.leverageOn];
      npc.leverage = (npc.leverage || 0) + (item.leverage || 1);
      if (!npc.leverageName) npc.leverageName = item.name;
      logLine(s, `Leverage on ${npc.name}: ${item.name}.`, 'good');
    }
  }
  if (ok && res.amend) {                                                    // amend a carried document (this op's or an adjacent op's)
    const itemId = itemsAtHand(s, op).find(i => res.amend === true || i === res.amend);
    if (itemId) { s.items[itemId].altered = true; fx.filed = s.items[itemId].name; }
  }
  if (ok && res.setFlag) { s.flags[res.setFlag] = true; fx.flag = res.setFlag; }
  if (ok && Array.isArray(res.alsoSet)) for (const flag of res.alsoSet) s.flags[flag] = true;
  if (ok && (res.creates || res.alsoCreates)) {
    for (const itemId of [res.creates, res.alsoCreates].filter(Boolean)) {
      if (!s.items[itemId]) s.items[itemId] = { id: itemId, name: itemId, holder: { op: op.id }, altered: false, leverage: 1 };
      s.items[itemId].holder = { op: op.id };
      if (!op.carry.includes(itemId)) op.carry.push(itemId);
      logLine(s, `${op.id} has ${s.items[itemId].name}.`, 'good');
    }
  }
  if (ok && isProp && t.setsFlag) s.flags[t.setsFlag] = true;
  if (ok) s.flags['option.' + opt.id] = true;
  if (!ok && op.location) { s.failedAt = s.failedAt || {}; s.failedAt[op.location] = true; }
  if (ok && !isProp && t.talkReveals && t.compliance >= (t.talkReveals.atLeast || 0)) {
    for (const id of t.talkReveals.onFile || []) s.intel[id] = true;
    if (t.talkReveals.setFlag) s.flags[t.talkReveals.setFlag] = true;
    if (t.talkReveals.log) logLine(s, t.talkReveals.log);
  }
  if (ok && opt.atTurn5OnPetra && s.turn === 5 && t.id === 'petra' && opt.atTurn5OnPetra.setFlag) s.flags[opt.atTurn5OnPetra.setFlag] = true;
  if (ok && res.leverageOn && s.targets[res.leverageOn]) {
    const npc = s.targets[res.leverageOn];
    npc.leverage = (npc.leverage || 0) + (res.leverage || 1);
    if (!npc.leverageName) npc.leverageName = res.leverageName || 'Leverage';
    logLine(s, `Leverage on ${npc.name}: ${npc.leverageName}.`, 'good');
  }
  if (ok && res.intelOn && t.reveals) { for (const id of t.reveals) s.intel[id] = true; fx.intelOn = t.reveals.map(id => s.targets[id] && s.targets[id].name).filter(Boolean); }
  if (ok && (res.poison || opt.delayedTarget)) {
    const who = (opt.delayedTarget && s.targets[opt.delayedTarget]) || (!isProp ? t : null);
    if (who) {
      who.poisonAt = s.turn + 1;
      s.poisonUsed = true;
      s.flags.poisonUsed = true;
      logLine(s, `${who.name} will feel it next turn.`, 'bad');
    }
  }
  if (opt.uses) s.resources[opt.uses]--;
  spendCard(s, op, opt, ok);
  const signedCopy = op.hired && TUNING.roster[op.hired] && TUNING.roster[op.hired].signature === 'carbon_copy';
  const holdsCopy = signedCopy || !Array.isArray(op.cards) || op.cards.includes('carbon_copy');
  if (ok && !isProp && opt.role === 'talker' && !opt.signature && holdsCopy && !(s.exhausted[op.id] && s.exhausted[op.id].carbon_copy)) {
    s.carbonOffer = { opId: op.id, targetId: t.id, optId: opt.id, base: opt.risk, comp: (opt.ok && opt.ok.comp) || null };
  }
  d.result = ok ? 'ok' : 'bad';
  return {
    opId: op.id, role: op.role, optId: opt.id, title: opt.title, targetId: t.id, targetName: t.name,
    ok, risk, baseRisk: opt.risk, chance, chanceLabel: assessed.label, supports: sup, watched, leverage: assessed.leverage, text, isProp, targetKind: isProp ? t.interact : t.kind, ...fx,
    pcPaid: opt.pc || 0,                                    // already paid at lock time
    compBefore: before.comp, compAfter: t.compliance, comp: t.compliance - before.comp,
    pc: s.pc - before.pc, poBefore: before.po, poAfter: s.po, po: s.po - before.po,
    removed: !!(ok && res.remove && !isProp), intel: !!(ok && res.intel), reveal: ok && res.reveal ? res.reveal : 0, paperwork: !!(ok && res.paperwork)
  };
}

/**
 * Resolve every locked directive in the mission's default order (doc: Talker, Paper, Enforcer, Scout).
 * Returns the outcome records in resolution order and keeps them on s.lastResolution.
 */
export function resolveAll(s) {
  const out = [];
  for (const role of s.mission.rules.resolutionOrder) {
    for (const id of s.opOrder) { const op = s.ops[id]; if (op.role === role) { const r = resolveOne(s, op); if (r) out.push(r); } }
  }
  s.countersign = {}; s.presence = {}; s.assist = {};
  computeVision(s);
  s.lastResolution = out;
  return out;
}

/* ------------------------------------------------------------------ outcome */

/* ---------------------------------------------------------------- opposition */

/**
 * Opposition phase (design doc 1, step 4): every target with a `behaviour` acts once.
 *   undermine {target, comp}         — lowers another target's compliance (the organiser talks to the clerk)
 *   agitate   {group, poChance, calmAt} — may lower Public Order unless the group is calm (compliance >= calmAt)
 *   patrol    [[c,r], ...]           — walks to the next waypoint (stays put if it is occupied)
 *   watch     {radius}               — no action here; covert directives in its sight are one risk step worse
 * A target whose compliance reaches its `quietAt` does nothing. Removed targets do nothing.
 * @returns {Array<{npc, kind, text, comp?, target?, po?}>} events (also logged)
 */
export function runOppositionActors(s) {
  const ev = [];
  const occupied = new Set(s.opOrder.map(i => s.ops[i]).filter(o => !o.transit).map(o => o.location).filter(Boolean));
  for (const id of s.targetOrder) {
    const t = s.targets[id], b = t.behaviour;
    if (t.location && !occupied.has(t.location)) continue;
    if (!b || t.removed) continue;
    if (isQuiet(t)) { if (b.undermine || b.agitate) { ev.push({ npc: id, kind: 'quiet', text: `${t.name} stays quiet.` }); logLine(s, `${t.name} stays quiet.`, 'good'); } }
    else {
      if (b.undermine) {
        const times = t.kind === 'organiser' ? (alertBand(s.alert || 0).organiserActions || 1) : 1;
        for (let nTime = 0; nTime < times; nTime++) {
          const v = s.targets[b.undermine.target];
          if (v && !v.removed) {
            const before = v.compliance; changeCompliance(s, v.id, b.undermine.comp);
            const n = v.compliance - before;
            if (n) { const txt = `${t.name} talks ${v.name} out of it. ${s.mission.scales.compliance.label} ${n}%.`; logLine(s, txt, 'bad'); ev.push({ npc: id, kind: 'undermine', target: v.id, comp: n, text: txt }); }
          }
        }
      }
      if (b.agitate) {
        const g = s.targets[b.agitate.group];
        const calm = !g || g.removed || g.compliance >= (b.agitate.calmAt ?? 101);
        if (g) g.agitated = !calm;
        if (!calm && nextRandom(s) < b.agitate.poChance) {
          const txt = `${t.name} stirs up ${g.name}.`; logLine(s, txt, 'bad'); changePO(s, -1, g.name); ev.push({ npc: id, kind: 'agitate', target: g.id, po: -1, text: txt });
        }
      }
    }
    if ((t.influence || 0) > 0 && !isQuiet(t) && !t.removed) {
      for (const oid of s.targetOrder) {
        const other = s.targets[oid];
        if (other === t || other.removed || !isAdjacent(t, other)) continue;
        const before = other.compliance;
        changeCompliance(s, other.id, TUNING.influence.compliance);
        const n = other.compliance - before;
        if (n) { const txt = `${t.name} leans on ${other.name}. ${s.mission.scales.compliance.label} ${n}%.`; logLine(s, txt, 'bad'); ev.push({ npc: id, kind: 'influence', target: other.id, comp: n, text: txt }); }
      }
    }
    if (b.patrol && b.patrol.length) {                                       // patrols even when quiet: guards walk their beat
      const nextStep = (t.patrolStep + 1) % b.patrol.length, [c, r] = b.patrol[nextStep];
      const free = !opAt(s, c, r, t.location) && !(targetAt(s, c, r, t.location) && targetAt(s, c, r, t.location) !== t) && !propBlocksMove(propAt(s, c, r, t.location));
      if (free) { t.c = c; t.r = r; t.patrolStep = nextStep; ev.push({ npc: id, kind: 'patrol', text: `${t.name} moves on.` }); }
      else ev.push({ npc: id, kind: 'patrol', text: `${t.name} waits; the way is blocked.` });
    }
  }
  return ev;
}

/* ------------------------------------------------------------------ outcome */

const WIN_TYPES = new Set(['flag', 'siteCompliance', 'targetCompliance', 'targetRemoved', 'targetLeft', 'itemAtExit', 'itemCarried', 'itemCarriedAnyOf', 'pcAtMost', 'publicOrderAtMost', 'turnsExhausted', 'propState', 'anyOf', 'allOf']);

/** Record the turn a person leaves the board. A beforeTurn win reads this, and only the first removal counts. */
export function noteRemoval(s, t) {
  if (!t) return;
  s.removedTurn = s.removedTurn || {};
  if (s.removedTurn[t.id] == null) s.removedTurn[t.id] = s.turn;
  t.removed = true;
}

/**
 * One win condition. Returns the condition that was met
 * (for anyOf: the first met child, so its route and name can be reported) or null.
 * The check itself is conditions.conditionMet.
 */
export function conditionMet(s, w) {
  if (!w || !w.type) return null;
  if (!WIN_TYPES.has(w.type)) throw new Error('Unknown win condition type: ' + w.type);
  if (w.type === 'anyOf') {
    for (const c of w.of || []) {
      const hit = conditionMet(s, c);
      if (hit) return c.route || c.name ? c : hit;
    }
    return null;
  }
  if (w.type === 'allOf') return (w.of || []).every(c => conditionMet(s, c)) ? w : null;
  const snap = s.targets ? liveSnap(s) : s;
  return met(snap, w) ? w : null;
}

/** One line per win route, with the current value of each condition. */
export function winProgress(s) {
  const snap = s.targets ? liveSnap(s) : s;
  const names = Object.fromEntries(((s.mission.playLocations || s.mission.locations) || []).map(l => [l.id, l.name]));
  const bit = st => {
    if (!st) return '';
    if (st.type === 'allOf' || st.type === 'anyOf') return (st.of || []).map(bit).filter(Boolean).join('; ');
    if (st.type === 'targetCompliance') {
      const t = s.targets && s.targets[st.target];
      const n = t ? t.compliance : ((snap.compliance && snap.compliance[st.target]) || 0);
      return `${t ? t.name : st.target} ${n}% / ${st.atLeast}%`;
    }
    if (st.type === 'siteCompliance') {
      const ids = (snap.sites && snap.sites[st.location]) || [];
      const avg = ids.length ? Math.round(ids.reduce((n, id) => n + ((snap.compliance && snap.compliance[id]) || 0), 0) / ids.length) : 0;
      return `${names[st.location] || st.location} ${avg}% / ${st.atLeast}%`;
    }
    if (st.type === 'flag') return `${st.flag}: ${snap.flags && snap.flags[st.flag] ? 'done' : 'not yet'}`;
    if (st.type === 'targetRemoved') return `${st.target}: ${snap.removed && snap.removed[st.target] ? 'removed' : 'still present'}`;
    return st.text || st.type || '';
  };
  const lines = [];
  for (const w of s.mission.win || []) {
    const list = w.type === 'anyOf' ? (w.of || []) : [w];
    for (const branch of list) {
      lines.push({
        route: branch.route || '',
        text: branch.text || '',
        met: !!conditionMet(s, branch),
        bits: (branch.type === 'allOf' ? (branch.of || []) : [branch]).map(bit).filter(Boolean),
      });
    }
  }
  return lines;
}

/** Carry heat that will be charged once at debrief. The campaign heat is not changed here. */
export function debriefHeatLines(s) {
  const snap = s && s.targets ? liveSnap(s) : s;
  const rows = (s.mission && s.mission.carry && s.mission.carry.writes) || [];
  return rows.filter(row => row && row.heat && whenMet(snap, row.when))
    .map(row => `At debrief: Heat +${row.heat}: ${row.label || ''}`);
}

/**
 * Win / lose conditions from the mission JSON, checked at the end of every Resolution phase (doc 1)
 * and, for losses, after the Opposition phase. Win is tested first; the top-level `win` list is any-of.
 * Returns {result, reason, route?, routeName?} or null.
 */
export function liveSnap(s) {
  const compliance = {}, atExit = {}, left = {}, removed = {}, sites = {}, where = {}, guards = {}, propStates = {};
  const removedTurn = { ...(s.removedTurn || {}) };
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    compliance[id] = t.compliance;
    where[id] = t.location;
    if (t.removed) { left[id] = true; removed[id] = true; }
    else if (t.left) left[id] = true;
    if (t.kind === 'guard') guards[id] = true;
    if (t.kind !== 'guard' && t.location) { sites[t.location] = sites[t.location] || []; sites[t.location].push(id); }
  }
  for (const id of s.propOrder || []) if (s.props[id]) propStates[id] = s.props[id].state;
  for (const id of s.opOrder) {
    const o = s.ops[id];
    const loc = (s.mission.playLocations || s.mission.locations || []).find(l => l.id === o.location);
    const door = ((loc && loc.exits) || []).find(e => (e.to === 'out' || e.to === 'exit') && e.cell && e.cell[0] === o.c && e.cell[1] === o.r);
    if (door) atExit[id] = door.id || true;
  }
  const quiet = {}, behaviour = {}, operativeOn = {}, succeeded = {};
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    behaviour[id] = t.behaviour;
    if (isQuiet(t)) quiet[id] = true;
  }
  for (const id of s.opOrder) {
    const o = s.ops[id];
    if (!o || o.transit) continue;
    for (const pid of s.propOrder || []) {
      const p = s.props[pid];
      if (p && sameBoard(o, p) && p.c === o.c && p.r === o.r) operativeOn[p.id] = o.id;
    }
  }
  for (const [flag, on] of Object.entries(s.flags || {})) if (on && flag.startsWith('option.')) succeeded[flag.slice(7)] = true;
  const held = {};
  for (const it of Object.values(s.items)) {
    if (!(it.holder && it.holder.op)) continue;
    held[it.id] = true;
    if (atExit[it.holder.op]) atExit[it.id] = atExit[it.holder.op];
  }
  return {
    compliance, atExit, left, removed, removedTurn, sites, where, guards, propStates, flags: s.flags, deployed: s.opOrder.slice(),
    observed: { ...(s.intel || {}) }, failedAt: { ...(s.failedAt || {}) }, quiet, operativeOn, succeeded, behaviour,
    roster: (s.campaign && s.campaign.roster && s.campaign.roster.staff) || s.opOrder.map(id => ({ id })),
    operativeAt: Object.fromEntries(s.opOrder.filter(id => s.ops[id] && !s.ops[id].transit && s.ops[id].location).map(id => [s.ops[id].location, true])),
    penalties: s.stats.pcPenalties | 0, pc: s.pc, po: s.po, turn: s.turn, turnLimit: s.mission.turnLimit,
    itemPicked: held, carried: held, poisonUsed: !!(s.poisonUsed || s.flags.poisonUsed),
  };
}

/** Show a different location. The pieces stay where they are. */
export function switchView(s, locId) {
  const loc = (s.mission.playLocations || []).find(l => l.id === locId);
  if (!loc || !loc.board) return false;
  const blocked = new Set((loc.board.blocked || []).map(([c, r]) => c + ',' + r));
  const layout = [];
  for (let r = 0; r < loc.board.rows; r++) {
    let line = '';
    for (let c = 0; c < loc.board.cols; c++) line += blocked.has(c + ',' + r) ? '#' : '.';
    layout.push(line);
  }
  s.view = locId;
  s.mission.map = {
    size: { cols: loc.board.cols, rows: loc.board.rows }, layout, legend: s.mission.map.legend,
    edges: (loc.board.edges || []).map(e => ({ ...e })),
    image: boardImage(s.mission, loc),
  };
  s.alert = s.alertByLoc[locId] ?? s.alert;
  return true;
}

/** Moving to another board spends that operative's turn. They arrive after the link's turns. */
export function travelOperative(s, opId, exitId) {
  const op = s.ops[opId];
  if (!op || op.transit || (op.dir && op.dir.optId)) return false;
  const loc = (s.mission.playLocations || []).find(l => l.id === op.location);
  const ex = loc && (loc.exits || []).find(e => e.id === exitId);
  if (!ex || ex.to === 'out' || ex.to === 'exit') return false;
  if (ex.state === 'locked' || ex.locked) {
    const ids = (ex.requires && ex.requires.anyOf) || [];
    const open = ids.some(id => id === 'unlocked' ? s.flags.unlocked : s.flags['option.' + id]);
    if (!open) return false;
    ex.state = 'unlocked';
    ex.locked = false;
  }
  if (ex.closesAfterTurn != null && s.turn + (ex.turns || 1) > ex.closesAfterTurn) return false;
  op.transit = ex.turns || 1;
  op.transitTo = ex.to;
  op.transitCell = ex.toCell || [0, 0];
  op.mp = 0;
  op.dir = { pass: true, travel: true };
  if (ex.unlocks) {
    for (const board of s.mission.playLocations || []) {
      for (const other of board.exits || []) {
        if (other.id === ex.unlocks) { other.state = 'unlocked'; other.locked = false; }
      }
    }
    s.flags['link.' + ex.unlocks] = true;
  }
  logLine(s, `${op.label || op.name || op.id} is in transit.`);
  s.camHold = false;
  return true;
}

/** An empty cell next to an arrival, skipping the one the first operative keeps. A prop that does not block movement still counts as taken, so the pair does not stand on the notice in the only corridor. */
function nearestOpenCell(s, loc, from, taken) {
  const map = boardOf(s, loc);
  let best = null;
  for (let r = 0; r < map.size.rows; r++) for (let c = 0; c < map.size.cols; c++) {
    const k = c + ',' + r;
    if (taken.has(k) || enterCost(map, c, r) === Infinity) continue;
    if (targetAt(s, c, r, loc) || propBlocksMove(propAt(s, c, r, loc), s.turn)) continue;
    const clutter = propAt(s, c, r, loc) ? 1 : 0;
    const dist = Math.abs(c - from.c) + Math.abs(r - from.r);
    if (!best || dist < best.dist || (dist === best.dist && (clutter < best.clutter || (clutter === best.clutter && (c < best.c || (c === best.c && r < best.r)))))) {
      best = { c, r, dist, clutter };
    }
  }
  return best;
}

export function tickTransit(s) {
  const landed = [];
  for (const id of s.opOrder) {
    const op = s.ops[id];
    if (!op.transit) continue;
    op.transit -= 1;
    if (op.transit > 0) continue;
    op.location = op.transitTo;
    op.c = op.transitCell[0];
    op.r = op.transitCell[1];
    op.transitTo = null;
    op.landed = false;
    landed.push(id);
    logLine(s, `${op.label || op.name || op.id} arrives.`);
  }
  s.justArrived = landed;
  const groups = new Map();
  for (const id of landed) {
    const op = s.ops[id];
    const k = op.location + '@' + op.c + ',' + op.r;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(id);
  }
  for (const ids of groups.values()) {
    if (ids.length < 2) continue;
    const loc = s.ops[ids[0]].location;
    const taken = new Set();
    for (const id of s.opOrder) {
      const o = s.ops[id];
      if (o.location === loc && !o.transit) taken.add(o.c + ',' + o.r);
    }
    for (let i = 1; i < ids.length; i++) {
      const op = s.ops[ids[i]];
      const spot = nearestOpenCell(s, loc, op, taken);
      if (!spot) continue;
      op.c = spot.c;
      op.r = spot.r;
      taken.add(spot.c + ',' + spot.r);
    }
  }
}

export function checkOutcome(s, { loseOnly = false } = {}) {
  const snap = liveSnap(s);
  const m = s.mission;
  if (!loseOnly) {
    const hit = winRoute(m, snap);
    if (hit) return { result: 'win', reason: hit.text || 'The route is complete.', route: hit.route || null, routeName: hit.name || null };
  }
  for (const l of m.lose || []) {
    if (l.type === 'pcAtMost' && s.pc <= l.value && (l.cause !== 'penalty' || ((s.stats && s.stats.pcPenalties) | 0) > 0)) return { result: 'lose', reason: l.text };
    if (l.type === 'publicOrderAtMost' && s.po <= l.value) return { result: 'lose', reason: l.text };
    if (l.type === 'targetLeft' && snap.left && snap.left[l.target] && !(snap.removed && snap.removed[l.target])) return { result: 'lose', reason: l.text, partial: false };
  }
  if (!loseOnly && s.turn >= m.turnLimit) {
    applyEndOfTurn(s);
    const late = liveSnap(s);
    const partial = (m.partial || []).find(c => met(late, c));
    const metersUp = (s.pc | 0) > 0 && (s.po | 0) > ((m.scales && m.scales.publicOrder && m.scales.publicOrder.collapseLevel) || 0);
    if (partial && metersUp) {
      const copy = partialCopy(m.id);
      return { result: 'lose', reason: copy.text || partial.text, partial: true };
    }
    const left = (m.lose || []).find(l => l.type === 'targetLeft' && late.left && late.left[l.target] && !(late.removed && late.removed[l.target]));
    if (left) return { result: 'lose', reason: left.text, partial: false };
    const line = (m.lose || []).find(l => l.type === 'turnsExhausted');
    return { result: 'lose', reason: (line && line.text) || turnsExhaustedText(m.id), partial: false };
  }
  return null;
}

/** End-of-turn schedule steps, such as Ivo's taxi. A departure is left, not removed. */
function applyEndOfTurn(s) {
  if (s.endOfTurnApplied === s.turn) return;
  s.endOfTurnApplied = s.turn;
  const boards = s.mission.playLocations || s.mission.locations || [];
  for (const id of s.targetOrder || []) {
    const npc = boards.flatMap(l => [...(l.targets || []), ...(l.guards || [])]).find(t => t.id === id);
    const due = (npc && npc.schedule || []).some(step => step.turn === s.turn && step.atEndOfTurn);
    if (!due || !s.targets[id]) continue;
    const place = npcPlace(s.mission, id, s.turn, true);
    if (!place) continue;
    if (place.left) { s.targets[id].left = true; s.flags[id + 'Left'] = true; }
    else if (place.cell) { s.targets[id].c = place.cell[0]; s.targets[id].r = place.cell[1]; s.targets[id].location = place.location; }
  }
}

/** Scripted mission beats. One reader (fireScripts), then the board is updated from what it recorded. */
export function applyScript(s) {
  const snap = liveSnap(s);
  snap.alert = { ...(s.alertByLoc || {}) };
  snap.fired = s.scriptDone || {};
  fireScripts(s.mission, snap);
  Object.assign(s.flags, snap.flags || {});
  s.scriptDone = snap.fired;
  if (snap.alert) s.alertByLoc = { ...(s.alertByLoc || {}), ...snap.alert };
  for (const id of s.targetOrder || []) {
    if (snap.compliance && snap.compliance[id] != null && s.targets[id]) s.targets[id].compliance = snap.compliance[id];
    const place = npcPlace(s.mission, id, s.turn);
    const npc = (s.mission.playLocations || s.mission.locations || []).flatMap(l => [...(l.targets || []), ...(l.guards || [])]).find(t => t.id === id);
    const today = (npc && npc.schedule || []).some(step => step.turn === s.turn && !step.atEndOfTurn);
    if (!place || !s.targets[id] || !today) continue;
    if (place.left) { s.targets[id].left = true; s.flags[id + 'Left'] = true; }
    else if (place.cell) { s.targets[id].c = place.cell[0]; s.targets[id].r = place.cell[1]; s.targets[id].location = place.location; }
  }
  for (const id of s.targetOrder || []) if (snap.behaviour && snap.behaviour[id] !== undefined) s.targets[id].behaviour = snap.behaviour[id];
  for (const id of [].concat(snap.propOff || [])) if (s.props[id]) { s.props[id].hidden = true; s.props[id].interact = null; }
  for (const id of [].concat(snap.showProp || [])) if (s.props[id]) s.props[id].hidden = false;
  for (const mv of snap.scriptMoves || []) {
    const t = s.targets[mv.target];
    if (t && mv.cell) { t.c = mv.cell[0]; t.r = mv.cell[1]; }
  }
  for (const row of snap.leaves || []) {
    const t = s.targets[row.id];
    if (!t || t.removed) continue;
    const keep = (row.unless || []).some(f => s.flags[f]) || (row.unlessCompliance != null && t.compliance >= row.unlessCompliance);
    if (keep) continue;
    noteRemoval(s, t);
    if (row.flag) s.flags[row.flag] = true;
    if (row.lose) { s.outcome = { result: 'lose', reason: row.lose }; logLine(s, row.lose, 'bad'); }
  }
  for (const id of snap.departs || []) {
    const t = s.targets[id];
    if (t && !t.removed) { noteRemoval(s, t); logLine(s, `${t.name} boards the train. That route closes.`, 'bad'); }
  }
  for (const row of snap.influenceDeltas || []) {
    const t = s.targets[row.target];
    if (t) t.influence = (t.influence || 0) + (row.delta || 0);
  }
  for (const row of snap.siteDeltas || []) {
    for (const id of s.targetOrder) {
      const t = s.targets[id];
      if (!t || t.removed || t.kind === 'guard' || (row.exclude || []).includes(id)) continue;
      if (row.location && t.location !== row.location) continue;
      changeCompliance(s, id, row.delta || 0);
    }
  }
  for (const line of snap.lines || []) if (typeof line === 'string') logLine(s, line);
  return [];
}

/** One orthogonal step from `from` toward `to` that is free to enter. */
function stepToward(s, from, to) {
  const map = boardOf(s, from.location);
  const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dc, dr]) => ({ c: from.c + dc, r: from.r + dr }))
    .filter(p => inBounds(map, p.c, p.r) && enterCost(map, p.c, p.r) !== Infinity)
    .filter(p => !opAt(s, p.c, p.r, from.location) && !targetAt(s, p.c, p.r, from.location) && !propBlocksMove(propAt(s, p.c, p.r, from.location), s.turn));
  opts.sort((a, b) => (Math.abs(a.c - to.c) + Math.abs(a.r - to.r)) - (Math.abs(b.c - to.c) + Math.abs(b.r - to.r)));
  return opts[0] || null;
}

/**
 * Alert reactions after the opposition actors: an alarmed guard steps toward the nearest operative,
 * an alarmed organiser hardens the room, and Alert falls when nobody was seen.
 */
export function applyAlertStep(s) {
  const ev = [];
  const band = alertBand(s.alert || 0);
  if (band.guardDetains) {
    for (const id of s.targetOrder) {
      const g = s.targets[id];
      if (g.removed || !g.behaviour || !g.behaviour.watch) continue;
      let best = null;
      for (const oid of s.opOrder) {
        const op = s.ops[oid];
        if (!hasLineOfSight(s.mission.map, g.c, g.r, op.c, op.r, sightBlocker(s))) continue;
        const d = manhattan(g, op);
        if (!best || d < best.d) best = { op, d };
      }
      if (!best) continue;
      const step = stepToward(s, g, best.op);
      if (step) { g.c = step.c; g.r = step.r; const txt = `${g.name} moves to detain ${best.op.id}.`; logLine(s, txt, 'bad'); ev.push({ npc: id, kind: 'detain', text: txt }); }
    }
  }
  if (band.resolveAura) {
    for (const id of s.targetOrder) {
      const org = s.targets[id];
      if (org.removed || org.kind !== 'organiser') continue;
      for (const oid of s.targetOrder) {
        const other = s.targets[oid];
        if (other === org || other.removed || manhattan(org, other) > 3) continue;
        bumpResolve(other, band.resolveAura);
      }
      const txt = `${org.name} hardens the room. Resolve rises.`;
      logLine(s, txt, 'bad');
      ev.push({ npc: id, kind: 'aura', text: txt });
    }
  }
  noteSightings(s);
  if (!s.spotted && (s.alert || 0) > 0) {
    const before = s.alert;
    changeAlert(s, -TUNING.alert.fallWhenUnseen, 'no operative seen');
    if (s.alert < before) ev.push({ npc: null, kind: 'alert', text: 'Alert falls. No operative was seen.' });
  }
  s.spotted = false;
  return ev;
}

const sharesRoom = (s, a, b) => !!a && !!b && sameBoard(a, b) && manhattan(a, b) <= TUNING.signatures.roomDistance
  && hasLineOfSight(boardOf(s, a.location), a.c, a.r, b.c, b.r, sightBlocker(s, a.location));

/**
 * Carbon Copy candidates: another NPC in the same room who shares a tag with the first.
 * The follow-up play itself (interrupt resolution and roll) waits for the card phase.
 * `carbonCopyRung` is one step safer than the normal rung, still inside the ±2 cap when given steps.
 */
export function carbonCopyCandidates(s, firstId) {
  const first = s.targets[firstId];
  if (!first) return [];
  return s.targetOrder.filter(id => {
    const t = s.targets[id];
    return id !== firstId && t && !t.removed && sharesTag(first, t) && sharesRoom(s, first, t);
  });
}

/** Play Carbon Copy against a second NPC. One step safer than the Talker card. Failure raises Alert. */
export function playCarbonCopy(s, secondId) {
  const offer = s.carbonOffer;
  if (!offer) return { ok: false, reason: 'none' };
  const op = s.ops[offer.opId];
  const first = s.targets[offer.targetId];
  const second = s.targets[secondId];
  if (!op || !second || second.removed) return { ok: false, reason: 'target' };
  if (!carbonCopyCandidates(s, offer.targetId).includes(secondId)) return { ok: false, reason: 'illegal' };
  const rung = carbonCopyRung(offer.base || 'low', 0);
  const chance = chanceFor(s, rung);
  const success = nextRandom(s) < chance;
  if (success && offer.comp) {
    const n = randInt(s, offer.comp[0], offer.comp[1]);
    changeCompliance(s, secondId, n);
    logLine(s, `Carbon Copy: ${second.name} receives the same effect (${n >= 0 ? '+' : ''}${n}%).`, 'good');
  } else if (success) logLine(s, `Carbon Copy reaches ${second.name}.`, 'good');
  else {
    changeAlert(s, TUNING.cards.specimens.carbon_copy.failAlert || 1, 'Carbon Copy failed');
    logLine(s, `Carbon Copy fails. Alert +1.`, 'bad');
  }
  s.exhausted = s.exhausted || {};
  s.exhausted[op.id] = s.exhausted[op.id] || {};
  s.exhausted[op.id].carbon_copy = 99;
  s.carbonOffer = null;
  return { ok: true, success, rung, chance, secondId, firstId: first && first.id };
}

export function carbonCopyRung(base, normalSteps) {
  return shiftLadder(base, (normalSteps | 0) + (TUNING.cards.specimens.carbon_copy.riskSteps || -1));
}

/** Free Hand over: move one carried item to an adjacent operative. Does not spend the directive. */
export function handOver(s, fromId, toId, itemId) {
  const a = s.ops[fromId], b = s.ops[toId];
  if (!a || !b || a === b || !sameBoard(a, b) || !isAdjacent(a, b)) return false;
  const id = itemId || a.carry[0];
  if (!id || !a.carry.includes(id)) return false;
  a.carry = a.carry.filter(x => x !== id);
  b.carry.push(id);
  s.items[id].holder = { op: b.id };
  logLine(s, `${a.id} hands ${s.items[id].name} to ${b.id}.`);
  return true;
}
