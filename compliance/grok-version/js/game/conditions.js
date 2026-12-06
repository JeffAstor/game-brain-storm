/**
 * One condition evaluator for win, partial, lose, script `when` and `unless`.
 * No per-event functions. State is a plain object the caller fills.
 *
 * state.flags, state.observed[id], state.failedAt[location], state.carried[item],
 * state.copied[item], state.copiedBy { item, by }, state.where[npcId] = location,
 * state.compliance[id], state.quiet[id], state.removed[id], state.left[id],
 * state.operativeOn[propId], state.pc, state.penalties, state.turn
 */

export function whenMet(state, when) {
  if (!when) return true;
  if (when.anyOf) return when.anyOf.some(w => whenMet(state, w));
  if (when.allOf) return when.allOf.every(w => whenMet(state, w));
  if (when.observed) return !!(state.observed && state.observed[when.observed]);
  if (when.failedActionAt) return !!(state.failedAt && state.failedAt[when.failedActionAt]);
  if (when.flag) return !!(state.flags && state.flags[when.flag]);
  if (when.itemPicked) return !!(state.carried && state.carried[when.itemPicked]);
  if (when.copied) return !!(state.copied && state.copied[when.copied]);
  if (when.copiedBy) return !!(state.copiedBy && state.copiedBy.item === when.item && state.copiedBy.by === when.copiedBy);
  if (when.targetAt) {
    const [id, loc] = when.targetAt;
    return state.where && state.where[id] === loc;
  }
  if (when.targetRemoved) return !!(state.removed && state.removed[when.targetRemoved]);
  if (when.targetQuiet) return !!(state.quiet && state.quiet[when.targetQuiet]);
  if (when.operativeOnProp) return !!(state.operativeOn && state.operativeOn[when.operativeOnProp]);
  if (when.optionSucceeded) return !!(state.succeeded && state.succeeded[when.optionSucceeded]);
  if (when.route) return state.route === when.route && (!when.flag || (state.flags && state.flags[when.flag]));
  if (when.outcome) return state.outcome === when.outcome;
  if (when.poisonUsed) return !!(state.poisonUsed || (state.flags && state.flags.poisonUsed));
  if (when.deployed) return (state.deployed || []).includes(when.deployed);
  if (when.propRead) return !!state.propRead;
  const known = new Set(['anyOf', 'allOf', 'observed', 'failedActionAt', 'flag', 'itemPicked', 'copied', 'copiedBy', 'item', 'targetAt', 'targetRemoved', 'targetQuiet', 'operativeOnProp', 'optionSucceeded', 'route', 'outcome', 'poisonUsed', 'deployed', 'propRead']);
  const rest = Object.keys(when).filter(k => !known.has(k));
  if (!rest.length) return false;
  const flags = state.flags || {};
  return rest.every(k => {
    const v = when[k];
    const got = flags[k];
    return typeof v === 'boolean' ? !!got === v : got === v;
  });
}

function siteAverage(state, location) {
  const ids = (state.sites && state.sites[location]) || [];
  if (!ids.length) return null;
  const sum = ids.reduce((n, id) => n + ((state.compliance && state.compliance[id]) || 0), 0);
  return sum / ids.length;
}

export function conditionMet(state, cond) {
  if (!cond) return false;
  switch (cond.type) {
    case 'flag': return !!(state.flags && state.flags[cond.flag]);
    case 'siteCompliance': {
      const avg = siteAverage(state, cond.location);
      return avg != null && avg + 1e-6 >= cond.atLeast;
    }
    case 'targetCompliance': return ((state.compliance && state.compliance[cond.target]) || 0) >= cond.atLeast;
    case 'targetRemoved': {
      if (!(state.removed && state.removed[cond.target])) return false;
      if (cond.beforeTurn != null && !(state.removedTurn && state.removedTurn[cond.target] < cond.beforeTurn)) return false;
      return true;
    }
    case 'targetLeft': return !!(state.left && state.left[cond.target]);
    case 'itemAtExit': return !!(state.atExit && state.atExit[cond.item] === (cond.exit || true));
    case 'itemCarried': return !!(state.carried && state.carried[cond.item]);
    case 'itemCarriedAnyOf': return (cond.items || []).some(id => state.carried && state.carried[id]);
    case 'pcAtMost': {
      if ((state.pc | 0) > cond.value) return false;
      if (cond.cause === 'penalty') return (state.penalties | 0) > 0;
      return true;
    }
    case 'publicOrderAtMost': return (state.po | 0) <= cond.value;
    case 'turnsExhausted': return (state.turn | 0) >= (state.turnLimit | 0);
    case 'anyOf': return (cond.of || []).some(c => conditionMet(state, c));
    case 'allOf': return (cond.of || []).every(c => conditionMet(state, c));
    default: return false;
  }
}

export function winRoute(mission, state) {
  for (const w of mission.win || []) {
    if (w.type === 'anyOf') {
      const hit = (w.of || []).find(c => conditionMet(state, c));
      if (hit) return hit;
    } else if (conditionMet(state, w)) return w;
  }
  return null;
}

/** Partial is the mission's own list. It is checked after a win and before a loss. */
export function classify(mission, state) {
  const win = winRoute(mission, state);
  if (win) return { outcome: 'win', route: win.route || null };
  if ((mission.partial || []).some(c => conditionMet(state, c))) return { outcome: 'partial', route: null };
  return { outcome: 'failure', route: null };
}

/** Flat flag lookup. The first matching true branch wins. */
export function startFrom(npc, flags) {
  const base = (npc.compliance && npc.compliance.start != null) ? npc.compliance.start : (npc.compliance | 0);
  let compliance = base;
  let note = null;
  for (const [flag, spec] of Object.entries(npc.startFrom || {})) {
    if (!flags[flag]) continue;
    const branch = spec.true || spec;
    if (branch.compliance != null) compliance = branch.compliance;
    if (branch.complianceStart != null) compliance = branch.complianceStart;
    if (branch.complianceDelta) compliance += branch.complianceDelta;
    note = branch.note || note;
    break;
  }
  return { compliance, note };
}

/** Where an NPC is at the start of `turn`, after earlier schedule steps. */
export function npcPlace(mission, id, turn, afterEnd = false) {
  let place = null;
  for (const loc of mission.locations || []) {
    const t = [...(loc.targets || []), ...(loc.guards || [])].find(x => x.id === id);
    if (t) place = { location: loc.id, cell: t.cell, left: false, npc: t };
  }
  if (!place) return null;
  const steps = (place.npc.schedule || []).filter(s => s.turn < turn || (s.turn === turn && (afterEnd || !s.atEndOfTurn)));
  for (const s of steps) {
    if (s.leave) place = { ...place, left: true, location: null };
    else place = { ...place, left: false, location: s.location || place.location, cell: s.cell || place.cell };
  }
  return place;
}
