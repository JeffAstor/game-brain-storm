import flagMap from '../../data/flag-map.json' with { type: 'json' };

/** True when this operative is in the squad on the table. Not tied to one person. */
export function operativeDeployed(state, id) {
  return (state.deployed || []).includes(id);
}

/** True when this operative is on the campaign staff, deployed or not. */
export function operativeOnRoster(state, id) {
  return (state.roster || []).some(r => r === id || (r && (r.id === id || r.code === id)));
}

function flagName(key) {
  return flagMap[key] || key;
}

/**
 * One condition evaluator for win, partial, lose, script `when` and `unless`.
 * No per-event functions. State is a plain object the caller fills.
 *
 * state.flags, state.observed[id], state.failedAt[location], state.carried[item],
 * state.copied[item], state.copiedBy { item, by }, state.where[npcId] = location,
 * state.compliance[id], state.quiet[id], state.removed[id], state.left[id],
 * state.operativeOn[propId], state.pc, state.penalties, state.turn
 */

function edits(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  }
  return dp[a.length][b.length];
}

/** A one-character slip off a real predicate is a typo, not a flag. */
function nearestPredicate(key, names) {
  if (key.includes('.') || key.length < 6) return null;
  let best = null;
  for (const name of names) {
    if (Math.abs(name.length - key.length) > 1) continue;
    if (edits(key.toLowerCase(), name.toLowerCase()) === 1) best = name;
  }
  return best;
}

export function whenMet(state, when) {
  if (!when) return true;
  if (when.anyOf) return when.anyOf.some(w => whenMet(state, w));
  if (when.allOf) return when.allOf.every(w => whenMet(state, w));
  const checks = [];
  if (when.observed) checks.push(!!(state.observed && state.observed[when.observed]));
  if (when.failedActionAt) checks.push(!!(state.failedAt && state.failedAt[when.failedActionAt]));
  if (when.flag) checks.push(!!(state.flags && state.flags[flagName(when.flag)]));
  if (when.itemPicked) checks.push(!!(state.carried && state.carried[when.itemPicked]));
  if (when.copied) checks.push(!!(state.copied && state.copied[when.copied]));
  if (when.copiedBy) checks.push(!!(state.copiedBy && state.copiedBy.item === when.item && state.copiedBy.by === when.copiedBy));
  if (when.targetAt) {
    const [id, loc] = when.targetAt;
    checks.push(!!(state.where && state.where[id] === loc));
  }
  if (when.targetRemoved) checks.push(!!(state.removed && state.removed[when.targetRemoved]));
  if (when.targetQuiet) checks.push(!!(state.quiet && state.quiet[when.targetQuiet]));
  if (when.operativeOnProp) checks.push(!!(state.operativeOn && state.operativeOn[when.operativeOnProp]));
  if (when.optionSucceeded) {
    const hit = state.succeeded && state.succeeded[when.optionSucceeded];
    const targetOk = !when.target || (hit && hit.target === when.target) || state.target === when.target;
    const propOk = !when.prop || (hit && hit.prop === when.prop);
    checks.push(!!hit && targetOk && propOk);
  }
  if (when.route) checks.push(state.route === when.route);
  if (when.outcome) {
    const word = v => (v === 'success' ? 'win' : v);
    checks.push(word(state.outcome) === word(when.outcome));
  }
  if (when.poisonUsed) checks.push(!!(state.poisonUsed || (state.flags && state.flags.poisonUsed)));
  if (when.deployed) checks.push(operativeDeployed(state, when.deployed));
  if (when.rosterIncludes) checks.push(operativeOnRoster(state, when.rosterIncludes));
  if (when.onRoster) checks.push(operativeOnRoster(state, when.onRoster));
  if (when.propRead) checks.push(!!state.propRead);
  if (when.mission) checks.push(state.mission === when.mission);
  if (typeof when.target === 'string' && !when.optionSucceeded) checks.push(String(when.target).split('|').includes(state.target));
  const known = new Set(['anyOf', 'allOf', 'observed', 'failedActionAt', 'flag', 'itemPicked', 'copied', 'copiedBy', 'item', 'targetAt', 'targetRemoved', 'targetQuiet', 'operativeOnProp', 'optionSucceeded', 'route', 'outcome', 'poisonUsed', 'deployed', 'rosterIncludes', 'onRoster', 'propRead', 'mission', 'target', 'prop', 'value', 'type', 'text']);
  const engineFlags = new Set(['refusalOverrideUsed', 'overrideUsed', 'poisonUsed', 'crisisLost', 'sanitationUsed', 'recorded', 'paperwork']);
  for (const [k, v] of Object.entries(when)) {
    if (known.has(k)) continue;
    if (v === 'on roster') { checks.push(operativeOnRoster(state, k)); continue; }
    const notDep = k.match(/^(.*) not deployed$/);
    if (notDep) { checks.push(v === true ? !operativeDeployed(state, notDep[1]) : false); continue; }
    const refuses = k.match(/^(.*) refuses$/);
    if (refuses) { checks.push(v === true ? (state.refused || []).includes(refuses[1]) : false); continue; }
    const name = flagName(k);
    const declared = (state.flags && (Object.prototype.hasOwnProperty.call(state.flags, k) || Object.prototype.hasOwnProperty.call(state.flags, name))) || k.includes('.') || name !== k || engineFlags.has(k) || /^[A-Za-z0-9_.]+$/.test(k);
    if (!declared) throw new Error('Unknown when key: ' + k);
    const near = nearestPredicate(k, known);
    if (near && !(state.flags && Object.prototype.hasOwnProperty.call(state.flags, k)) && !k.includes('.')) throw new Error('Unknown when key: ' + k + ' (did you mean ' + near + ')');
    const got = state.flags && state.flags[name];
    checks.push(typeof v === 'boolean' ? !!got === v : got === v);
  }
  return checks.length > 0 && checks.every(Boolean);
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
      let avg = null;
      if (cond.location) avg = siteAverage(state, cond.location);
      else if (state.compliance) {
        const ids = Object.keys(state.compliance).filter(id => !(state.guards && state.guards[id]) && !(state.removed && state.removed[id]) && !(cond.exclude || []).includes(id));
        if (ids.length) avg = ids.reduce((n, id) => n + (state.compliance[id] || 0), 0) / ids.length;
      }
      return avg != null && avg + 1e-6 >= cond.atLeast;
    }
    case 'propState': return !!(state.propStates && state.propStates[cond.prop] === cond.state);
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
  let leverage = npc.leverage || 0;
  let influence = npc.influence || 0;
  let behaviour = npc.behaviour || null;
  for (const [flag, spec] of Object.entries(npc.startFrom || {})) {
    const value = flags[flag];
    if (!value) continue;
    const branch = (spec && spec[value]) || spec.true || spec;
    if (branch.compliance != null) compliance = branch.compliance;
    if (branch.complianceStart != null) compliance = branch.complianceStart;
    if (branch.complianceDelta) compliance += branch.complianceDelta;
    if (branch.leverage) leverage = branch.leverage;
    if (branch.influence != null) influence = branch.influence;
    if (branch.behaviour) behaviour = branch.behaviour;
    note = branch.note || note;
    break;
  }
  return { compliance, note, leverage, influence, behaviour };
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
