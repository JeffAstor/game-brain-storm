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
export function refusalFor(operative, mission, campaign = {}) {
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
  if (!quotaMet && (heat >= 8 || lostInquiries >= 2)) return { id: 'retired', line: lines.retired };
  if (quotaMet && heat <= 7) return { id: 'commended', line: lines.commended };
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
 */
export function applyHeatGain(heat, gain, { dayStartHeat = heat } = {}) {
  const t = TUNING.heat;
  const wanted = Math.max(0, gain | 0);
  const capped = Math.min(t.dailyGainCap, wanted);
  let next = (heat | 0) + capped;
  let guarded = false;
  if ((dayStartHeat | 0) < t.guard.ifStartBelow && next > t.guard.cannotExceed) {
    next = t.guard.cannotExceed;
    guarded = true;
  }
  next = clamp(next, t.min, t.max);
  return { heat: next, gained: next - (heat | 0), guarded, cappedGain: capped };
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
  return Math.max(0, Math.min(s.budgetMax, left, s.base + cardsPc));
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

/**
 * Pay wages from the wallet first, then move `budget` PC (or the suggestion) into the mission.
 * One Directorate loan (+2 PC, +2 Heat) if wages cannot be paid.
 */
export function deployBudget({ wallet, heat = 0, dayStartHeat = heat, operatives = [], cardsPc = 0, budget = null, takeLoan = false }) {
  let w = wallet | 0;
  let h = heat | 0;
  const start = dayStartHeat | 0;
  let loan = false;
  const wages = wagesFor(operatives);
  if (w < wages) {
    if (!takeLoan) return { ok: false, reason: 'wages', wages, wallet: w, heat: h, loan: false };
    w += TUNING.wallet.loan.pc;
    h = applyHeatGain(h, TUNING.wallet.loan.heat, { dayStartHeat: start }).heat;
    loan = true;
    if (w < wages) return { ok: false, reason: 'wages', wages, wallet: w, heat: h, loan: true };
  }
  w -= wages;
  const suggested = suggestedBudget({ wallet: wallet + (loan ? TUNING.wallet.loan.pc : 0), wages, cardsPc });
  const maxTake = Math.max(0, Math.min(TUNING.wallet.missionBudgetMax, w));
  const want = budget == null ? suggested : budget;
  const take = Math.max(0, Math.min(maxTake, want));
  w -= take;
  return { ok: true, wallet: w, budget: take, wages, heat: h, loan, suggested, maxTake };
}

/**
 * Unspent mission PC returns to the wallet.
 * Penalty PC is returned only when `pcPenaltiesGoneForGood` is turned off for a test.
 */
export function debriefWallet({ wallet, missionPc, penalties = 0, route = null, won = false }) {
  const cap = TUNING.wallet.cap;
  let w = Math.min(cap, (wallet | 0) + Math.max(0, missionPc | 0));
  const refundPenalties = !TUNING.wallet.pcPenaltiesGoneForGood;
  if (refundPenalties) w = Math.min(cap, w + Math.max(0, penalties | 0));
  const pay = won && route ? TUNING.routePayout[route] : null;
  if (pay) w = Math.min(cap, w + (pay.pc || 0));
  return { wallet: w, refundedPenalties: refundPenalties ? Math.max(0, penalties | 0) : 0, payout: pay };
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
