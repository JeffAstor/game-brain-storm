/**
 * metrics.js — pure reads of tuning.js: Heat, wages, the PC stepper, off-role slots, cards, tiles.
 * No DOM. Imported by the rules and by the tests.
 */
import { TUNING } from '../data/tuning.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function publicOrderStart(unrest) {
  const p = TUNING.publicOrder;
  return p.startBase - Math.floor(Number(unrest || 0) / p.unrestDivisor);
}

export function heatBand(heat) {
  const h = clamp(heat | 0, TUNING.heat.min, TUNING.heat.max);
  return TUNING.heat.bands.find(b => h >= b.min && h <= b.max) || TUNING.heat.bands[0];
}

/** Effects for a Heat value. Display name is Referred where the rules name is Scrutinised. Heat 7 is Watched. */
export function heatEffects(heat) {
  const band = heatBand(heat);
  return {
    heat, band: band.id, name: band.name, display: band.display || band.name, warningOnly: false,
    warning: band.warning || null,
    alertAtStart: band.alertAtStart || 0,
    dailyPc: band.dailyPc || 0,
    levy: band.levy || 0,
    levyLabel: band.levyLabel || null,
    passiveDecay: !!band.passiveDecay,
    lieLowOnly: !!band.lieLowOnly,
    inquiry: !!band.inquiry,
  };
}

export function heatLabel(heat) {
  return heatEffects(heat).display;
}

export function worldMp(op, base = 2) {
  const trait = (op && op.trait) || (op && op.hired && TUNING.roster[op.hired] && TUNING.roster[op.hired].trait);
  return base + (trait === 'sensibleShoes' ? 1 : 0);
}

/** Halloway refuses detention orders. Fennick refuses sanitation. Override is once per campaign. */
export function refusalFor(operative, mission = {}, campaign = {}) {
  const sq = mission.squad || {};
  mission = { ...mission, detentionOrdered: !!(mission.detentionOrdered || sq.detentionOrdered), sanitation: !!(mission.sanitation || sq.sanitation) };
  if (campaign.overrideUsed || campaign.refusalOverrideUsed) return { refused: false };
  for (const r of mission.refusals || []) {
    const match = (r.hired && operative.hired === r.hired) || (r.id && operative.id === r.id) || (r.role && operative.role === r.role);
    if (!match) continue;
    if (r.when && !mission[r.when]) continue;
    return { refused: true, line: r.line, flavour: r.flavour || '', hired: operative.hired };
  }
  const who = operative.hired && TUNING.roster[operative.hired];
  if (!who || !who.refusal) return { refused: false };
  const hit = (who.refusal === 'detention' && mission.detentionOrdered) || (who.refusal === 'sanitation' && mission.sanitation);
  if (!hit) return { refused: false };
  return { refused: true, line: who.refusalLine, flavour: who.refusalFlavour, hired: operative.hired };
}

export function applyRefusalOverride(campaign) {
  if (campaign.refusalOverrideUsed) return { ok: false, reason: 'used' };
  return { ok: true, pc: TUNING.refusals.overridePc, campaign: { ...campaign, refusalOverrideUsed: true } };
}

export function chapterEnding({ quotaMet, heat, lostInquiries = 0 }) {
  const lines = TUNING.chapters.lines;
  const band = TUNING.chapters.heat;
  if ((lostInquiries | 0) >= band.lostInquiriesRetired || (!quotaMet && heat >= band.retiredAtLeast)) return { id: 'retired', line: lines.retired };
  if (quotaMet && heat <= band.commendedAtMost) return { id: 'commended', line: lines.commended };
  return { id: 'reassigned', line: lines.reassigned };
}

export function protestRider(cardId, unrest) {
  const card = TUNING.protests.cards[cardId];
  if (!card) return null;
  const major = unrest >= TUNING.protests.unrestMajor;
  return { district: card.district, major, text: major ? card.major : card.minor };
}

/**
 * Add Heat, then apply the daily gain cap and the day guard.
 * If the day started below 8, the result cannot pass 9.
 * `gainedToday` is Heat already added today, so a later gain cannot slip past the cap.
 * A negative gain is ignored. Heat that falls uses `reduceHeat`.
 */
export function applyHeatGain(heat, gain, { dayStartHeat = heat, gainedToday = 0 } = {}) {
  const t = TUNING.heat;
  const already = Math.max(0, gainedToday | 0);
  const room = Math.max(0, t.dailyGainCap - already);
  const wanted = Math.max(0, gain | 0);
  const capped = Math.min(room, wanted);
  let next = (heat | 0) + capped;
  let guarded = false;
  if ((dayStartHeat | 0) < t.guard.ifStartBelow && next > t.guard.cannotExceed) {
    next = t.guard.cannotExceed;
    guarded = true;
  }
  next = clamp(next, t.min, t.max);
  const gained = Math.max(0, next - (heat | 0));
  return { heat: next, gained, gainedToday: already + gained, guarded, cappedGain: capped };
}

/** Lower Heat. Does not count toward the daily gain cap. */
export function reduceHeat(heat, loss) {
  const next = clamp((heat | 0) - Math.max(0, loss | 0), TUNING.heat.min, TUNING.heat.max);
  return { heat: next, lost: (heat | 0) - next };
}

export function alertBand(alert) {
  const a = clamp(alert | 0, TUNING.alert.min, TUNING.alert.max);
  return TUNING.alert.bands.find(b => a >= b.min && a <= b.max) || TUNING.alert.bands[0];
}

export function wageFor(op = {}) {
  const w = TUNING.wages;
  let base;
  if (typeof op.wage === 'number') base = op.wage;
  else if (op.hired && w.hired[op.hired] != null) base = w.hired[op.hired];
  else base = w.standard;
  const total = base + (op.rank || 0) * w.rankUp;
  return op.hired ? Math.min(w.hiredCap, total) : total;
}

export function wagesFor(operatives) {
  return (operatives || []).reduce((sum, op) => sum + wageFor(op), 0);
}

/** suggested = max(0, min(12, wallet − wages, 6 + slotted card PC including off-role surcharges)). */
export function suggestedBudget({ wallet, wages, cardsPc = 0 }) {
  const s = TUNING.wallet.suggest;
  const left = wallet - wages;
  return Math.max(TUNING.wallet.minBudget, Math.min(s.budgetMax, left, s.base + (cardsPc | 0)));
}

export function offRoleSpec(card) {
  if (!card) return null;
  if (typeof card === 'string') return TUNING.offRole.cards[card] || null;
  if (card.offRole) return card.offRole;
  return TUNING.offRole.cards[card.id] || null;
}

/**
 * May this operative slot this card?
 * Same-role and "any" cards are not off-role. Signatures cannot be used off-role.
 * Locked cards (Poison, Sanitation) stay on their owner. At most one off-role card.
 */
export function canSlotOffRole({ card, operativeRole, offRoleCardId = null }) {
  if (!card) return { ok: false, reason: 'missing' };
  const spec = offRoleSpec(card);
  const same = !card.role || card.role === 'any' || card.role === operativeRole;
  if (same) return { ok: true, offRole: false, spec: null };
  if (card.signature || !TUNING.offRole.signatureAllowed && card.use === 'signature') {
    return { ok: false, reason: 'signature', spec };
  }
  if (spec && spec.locked) return { ok: false, reason: 'locked', spec };
  if (!spec) return { ok: false, reason: 'unset', spec: null };
  if (offRoleCardId && offRoleCardId !== card.id) return { ok: false, reason: 'limit', spec };
  return { ok: true, offRole: true, spec };
}

/** Printed PC of a slotted card, including its off-role surcharge when it is off-role. */
export function slottedPc(card, operativeRole) {
  const base = card.pc || 0;
  const gate = canSlotOffRole({ card, operativeRole, offRoleCardId: card.id });
  if (!gate.offRole) return base;
  return base + ((gate.spec && gate.spec.pc) || 0);
}

/** PC on the cards already locked into the case (role defaults and the signature). */
export function knownCardsPc(operatives, catalog) {
  const byId = Object.fromEntries(((catalog && catalog.options) || []).map(o => [o.id, o]));
  let n = 0;
  for (const op of operatives || []) {
    const ids = [...(TUNING.loadout.defaults[op.role] || [])];
    const hired = op.hired && TUNING.roster[op.hired];
    if (hired && hired.signature) ids.push(hired.signature);
    for (const id of ids) {
      const card = byId[id];
      if (card) n += slottedPc({ ...card, offRole: TUNING.offRole.cards[id] || card.offRole }, op.role);
    }
  }
  return n;
}

function combinations(pool, size) {
  const out = [];
  const rec = (start, acc) => {
    if (acc.length === size) { out.push(acc.slice()); return; }
    for (let i = start; i < pool.length; i++) { acc.push(pool[i]); rec(i + 1, acc); acc.pop(); }
  };
  if (size > 0 && pool && pool.length >= size) rec(0, []);
  return out;
}

/**
 * What the deploy screen can offer for this wallet.
 * Directed is offered only when no legal squad can hold the minimum budget, even with the loan.
 */
export function assessDeploy({ mission, pool, wallet }) {
  const people = pool || (mission.squad && mission.squad.pool) || [];
  const size = (mission.squad && mission.squad.size) || people.length;
  const legal = combinations(people, size).filter(S => S.every(op => !refusalFor(op, mission).refused));
  const minB = TUNING.wallet.minBudget;
  const loanPc = TUNING.wallet.loan.pc;
  const normal = [];
  const loan = [];
  for (const S of legal) {
    const wages = wagesFor(S);
    if (wallet - wages >= minB) normal.push({ squad: S, wages });
    else if (wallet + loanPc - wages >= minB) loan.push({ squad: S, wages });
  }
  const directed = (normal.length || loan.length) ? [] : legal.map(S => ({ squad: S, wages: 0 }));
  const mode = normal.length ? 'normal' : loan.length ? 'loan' : directed.length ? 'directed' : 'blocked';
  return { ok: mode !== 'blocked', mode, normal, loan, directed, legal };
}

/**
 * Pay wages, then move a budget into the mission.
 * A loan (+2 PC, +2 Heat, once) is taken only when asked and the leftover is below the minimum budget.
 * `directed` waives wages, sets the budget to the directed figure, and adds its Heat through the daily cap.
 * Pass `budget: null` for the suggestion, which is never below the minimum budget.
 * Pass a number to take that much, down to the stepper minimum.
 */
export function deployBudget({ wallet, heat = 0, dayStartHeat = heat, gainedToday = 0, operatives = [], cardsPc = 0, budget = null, takeLoan = false, directed = false }) {
  const start = dayStartHeat | 0;
  let gToday = gainedToday | 0;
  if (directed) {
    const g = applyHeatGain(heat, TUNING.wallet.directed.heat, { dayStartHeat: start, gainedToday: gToday });
    return {
      ok: true, mode: 'directed', directed: true, loan: false, wages: 0,
      budget: TUNING.wallet.directed.budget, wallet: wallet | 0, heat: g.heat,
      gainedToday: g.gainedToday, heatGained: g.gained, suggested: TUNING.wallet.directed.budget,
    };
  }
  const minB = TUNING.wallet.minBudget;
  const wages = wagesFor(operatives);
  let w = wallet | 0;
  let h = heat | 0;
  let loan = false;
  if (w - wages < minB) {
    if (!takeLoan) return { ok: false, reason: 'budget', mode: 'blocked', wages, wallet: w, heat: h, loan: false, directed: false };
    w += TUNING.wallet.loan.pc;
    const g = applyHeatGain(h, TUNING.wallet.loan.heat, { dayStartHeat: start, gainedToday: gToday });
    h = g.heat;
    gToday = g.gainedToday;
    loan = true;
    if (w - wages < minB) return { ok: false, reason: 'budget', mode: 'blocked', wages, wallet: w, heat: h, loan: true, directed: false, gainedToday: gToday };
  }
  w -= wages;
  const suggested = suggestedBudget({ wallet: w + wages, wages, cardsPc });
  const maxTake = Math.max(0, Math.min(TUNING.wallet.missionBudgetMax, w));
  const floor = budget == null ? minB : TUNING.wallet.stepperMin;
  const want = budget == null ? Math.max(suggested, minB) : budget;
  const take = Math.max(floor, Math.min(maxTake, want));
  if (take > maxTake) return { ok: false, reason: 'budget', wages, wallet: w, heat: h, loan, directed: false };
  w -= take;
  return {
    ok: true, mode: loan ? 'loan' : 'normal', directed: false, loan, wages, budget: take, wallet: w,
    heat: h, gainedToday: gToday, heatGained: gToday - (gainedToday | 0), suggested, maxTake,
  };
}

/**
 * Debrief, in order: unspent PC (not on a Directed assignment), route payout on a win,
 * Directorate fee, then the wallet cap once.
 * A partial pays the fee and no route payout. A failure pays nothing.
 * Positive payout Heat counts toward the daily cap. Negative payout Heat uses reduceHeat.
 */
export function debriefWallet({ wallet, missionPc = 0, penalties = 0, route = null, won = false, outcome = null, directed = false, heat = 0, dayStartHeat = 0, gainedToday = 0, fee = null }) {
  const kind = outcome === 'success' ? 'win' : (outcome || (won ? 'win' : 'failure'));
  const table = fee || TUNING.wallet.fee;
  const feeFor = (k) => (table[k] ?? (k === 'win' ? table.success : table[k === 'success' ? 'win' : k])) | 0;
  let w = wallet | 0;
  const refundedPenalties = TUNING.wallet.pcPenaltiesGoneForGood ? 0 : Math.max(0, penalties | 0);
  const unspent = directed ? 0 : Math.max(0, missionPc | 0);
  w += unspent + refundedPenalties;
  let h = heat | 0;
  let gToday = gainedToday | 0;
  let payout = null;
  if (kind === 'win' && route && TUNING.routePayout[route]) {
    const src = TUNING.routePayout[route];
    let pc = src.pc | 0;
    if (directed && TUNING.wallet.directed.halvePayout) pc = Math.floor(pc / 2);
    payout = { pc, heat: src.heat | 0, route };
    w += pc;
    if (payout.heat > 0) {
      const g = applyHeatGain(h, payout.heat, { dayStartHeat, gainedToday: gToday });
      h = g.heat;
      gToday = g.gainedToday;
    } else if (payout.heat < 0) {
      h = reduceHeat(h, -payout.heat).heat;
    }
  }
  let failureHeat = 0;
  if (kind === 'failure' && !directed) {
    const before = h;
    const g = applyHeatGain(h, TUNING.wallet.failureHeat || 1, { dayStartHeat, gainedToday: gToday });
    h = g.heat;
    gToday = g.gainedToday;
    failureHeat = h - before;
  }
  const feePaid = directed ? 0 : feeFor(kind);
  w += feePaid;
  w = Math.max(0, Math.min(TUNING.wallet.cap, w));
  return {
    wallet: w, refunded: unspent + refundedPenalties, refundedPenalties, unspent,
    payout, fee: feePaid, failureHeat, outcome: kind, heat: h, gainedToday: gToday,
    penalties: penalties | 0, route: route || null, directed: !!directed,
  };
}

/**
 * Win, or a partial only when a mission.partial condition matched and both meters
 * are still above collapse. Every other timeout is a plain failure.
 */
export function classifyOutcome(state) {
  if (state.outcome && state.outcome.result === 'win') return 'win';
  const collapse = (state.mission.scales && state.mission.scales.publicOrder && state.mission.scales.publicOrder.collapseLevel) ?? 0;
  const metersUp = (state.pc | 0) > 0 && (state.po | 0) > collapse;
  if (metersUp && state.outcome && state.outcome.partial) return 'partial';
  return 'failure';
}

export function cardFrameFor(card) {
  const f = TUNING.cards.frames;
  if (!card) return f.reusable;
  if (card.signature || card.oncePerMission) return f.exhaustOnce;
  if (card.use === 'single') return f.single;
  if (card.use === 'exhaust' && card.recharge === 3) return f.exhaustRecharge3;
  if (card.use === 'exhaust') return f.exhaust;
  return f.reusable;
}

/** Pixel box of the art window, and whether a tile should hang upward out of a 128px cell. */
export function cardWindow() {
  const win = TUNING.cards.window;
  return { x: win.x, y: win.y, w: win.x2 - win.x, h: win.y2 - win.y };
}

export function tileOverhangs(heightPx) {
  return Number(heightPx) > TUNING.cards.tileCell;
}

export function ladderIndex(id) {
  return TUNING.risk.ladder.findIndex(r => r.id === id);
}

export function shiftLadder(base, steps) {
  const i = ladderIndex(base);
  if (i < 0) throw new Error('Unknown risk rung: ' + base);
  const cap = TUNING.risk.cap;
  const net = clamp(steps | 0, -cap, cap);
  const n = clamp(i + net, 0, TUNING.risk.ladder.length - 1);
  return TUNING.risk.ladder[n].id;
}

export function chanceOf(id) {
  const row = TUNING.risk.ladder.find(r => r.id === id);
  return row ? row.chance : 0;
}
