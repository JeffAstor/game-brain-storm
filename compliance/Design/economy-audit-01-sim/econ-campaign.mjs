/**
 * econ-campaign.mjs — wallet (PC) simulation of m01..m05, built on the real rules (no re-implementation of
 * wages, loan, Levy, income, route payouts, debrief). Rules under test are passed in as `rules`.
 *   node tools/econ-campaign.mjs            -> prints all tables
 * "before" = the build on branch phase-2.5 (tuning.js). "after" = the proposal in economy-audit-01.md.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { playOnce } from './simulate-econ.mjs';
import { TUNING } from '../js/data/tuning.js';
import { wageFor, wagesFor, debriefWallet, applyHeatGain, heatEffects, suggestedBudget } from '../js/game/metrics.js';
import * as C from '../js/game/campaign.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = f => JSON.parse(readFileSync(path.join(ROOT, f), 'utf8'));
const catalog = J('missions/options.json'), props = J('data/props.json').props;
const MISSION = { m01: 'm01-form-14b.json', m02: 'm02-wellness-inspection.json', m03: 'm03-warehouse-3.json', m04: 'm04-lost-property.json', m05: 'm05-exit-interview.json' };
const missions = Object.fromEntries(Object.entries(MISSION).map(([k, f]) => [k, J('missions/' + f)]));

export const BEFORE = { name: 'before', chapterWallet: 18, standaloneWallet: 20, fee: { success: 0, partial: 0, failure: 0 }, directed: false, minBudget: 0, directedBudget: 0, directedHeat: 0, levyFloor: null, baseIncome: 0, loanMax: 1, wageOverride: null };

const poolOf = k => missions[k].squad.pool;
const wageOfPool = p => wageFor(p);

/** Choose the mission result: want 'win' | 'lose' | 'best' | 'any' by scanning seeds. */
function play(k, squad, route, opts, want, seed0) {
  const m = JSON.parse(JSON.stringify(missions[k]));
  if (opts.unrest != null && m.district) m.district.unrest = opts.unrest;
  let best = null;
  for (let i = 0; i < 40; i++) {
    const r = playOnce(m, catalog, props, squad, route, seed0 + i, null, opts);
    r.partial = !r.win && r.pc > 0 && r.po > 0;                         // lost on the turn limit (approximation of "partial")
    if (want === 'any') return r;
    if (want === 'win' && r.win) return r;
    if (want === 'lose' && !r.win) return r;
    if (want === 'best' && r.win && (!best || r.pc > best.pc)) best = r;
    if (want === 'best' && i === 19 && best) return best;
    if (!best) best = r;
  }
  return best;
}

/** Deploy under rules. Returns {ok, mode, wages, budget, wallet, heat, loans, directed}. */
function deploy(rules, camp, k, squadIds, take) {
  const ops = squadIds.map(id => poolOf(k).find(p => p.id === id));
  const wages = wagesFor(ops);
  let w = camp.wallet, h = camp.heat, loans = 0;
  const L = TUNING.wallet.loan;
  const need = wages + rules.minBudget;                       // minimum viable deploy
  while (w < need && loans < rules.loanMax) { w += L.pc; h = applyHeatGain(h, L.heat, { dayStartHeat: camp.dayStartHeat ?? camp.heat }).heat; loans++; }
  if (w >= wages && (w - wages >= rules.minBudget || (!rules.directed && w >= wages))) {
    w -= wages;
    const sug = suggestedBudget({ wallet: w + wages, wages, cardsPc: 0 });
    const b = Math.max(0, Math.min(take ?? sug, 12, w));
    return { ok: true, mode: loans ? 'loan' : 'normal', wages, budget: b, wallet: w - b, heat: h, loans, directed: false };
  }
  if (rules.directed) {                                         // Directed assignment fallback
    const h2 = applyHeatGain(camp.heat, rules.directedHeat, { dayStartHeat: camp.dayStartHeat ?? camp.heat }).heat;
    return { ok: true, mode: 'DIRECTED', wages: 0, budget: rules.directedBudget, wallet: camp.wallet, heat: h2, loans: 0, directed: true };
  }
  return { ok: false, mode: 'BLOCKED', wages, wallet: camp.wallet, loansTried: loans, needed: need };
}

function cheapestPair(k) {
  const p = poolOf(k); let best = null;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
    const w = wageOfPool(p[i]) + wageOfPool(p[j]); if (!best || w < best.w) best = { w, ids: [p[i].id, p[j].id] };
  }
  return best;
}

/** One chapter (m03..m05) or ladder (m01..m05 standalone) run. */
export function runLadder(rules, profile) {
  const camp = { wallet: rules.standaloneWallet, heat: 0, dayStartHeat: 0 };
  const rows = [];
  for (const step of profile.steps) {
    const k = step.m;
    const heatIn = Math.max(camp.heat, missions[k].heat || 0);
    const d = deploy(rules, { ...camp, heat: camp.heat }, k, step.squad, step.take);
    const row = { m: k, start: camp.wallet, squad: step.squad.join('+') };
    if (!d.ok) { row.blocked = `BLOCKED (wages ${d.wages}, need ${d.needed}, wallet ${camp.wallet} +loan)`; rows.push(row); return { rows, soft: k }; }
    Object.assign(row, { mode: d.mode, wages: d.wages, budget: d.budget, afterDeploy: d.wallet });
    camp.heat = d.heat;
    const g = play(k, step.squad, step.route, { budget: d.budget, heat: Math.max(camp.heat, missions[k].heat || 0) }, step.want || 'any', step.seed || 1);
    const win = g.win;
    const deb = debriefWallet({ wallet: d.wallet, missionPc: d.directed ? 0 : g.pc, penalties: g.penalties, route: g.route, won: win });
    let w2 = deb.wallet;
    if (d.directed && rules.directedPayoutHalf && deb.payout) w2 -= deb.payout.pc - Math.floor(deb.payout.pc / 2);
    const fee = d.directed ? 0 : (win ? rules.fee.success : (g.partial ? rules.fee.partial : rules.fee.failure));
    w2 = Math.min(TUNING.wallet.cap, w2 + fee);
    if (deb.payout && deb.payout.heat) camp.heat = applyHeatGain(camp.heat, deb.payout.heat, { dayStartHeat: camp.dayStartHeat }).heat;
    if (!win) camp.heat = applyHeatGain(camp.heat, 1, { dayStartHeat: camp.dayStartHeat }).heat;
    camp.wallet = w2;
    Object.assign(row, { win, route: g.route || '-', spent: d.budget - g.pc, pcLeft: g.pc, payout: ((deb.payout && deb.payout.pc) || 0) - (d.directed && rules.directedPayoutHalf && deb.payout ? deb.payout.pc - Math.floor(deb.payout.pc / 2) : 0), fee, end: w2, heat: camp.heat, partial: g.partial && !win });
    rows.push(row);
  }
  return { rows, soft: null };
}

/** Chapter (world map) run. `days` gives macro actions for the days before each deployment. */
export function runChapter(rules, profile) {
  const camp = C.createCampaign(); camp.wallet = rules.chapterWallet;
  const rows = [], log = [];
  const closeDay = () => {
    const before = camp.wallet; const inc = C.dailyIncome(camp);
    const r = C.closeDay(camp);
    // closeDay already added income.net (floor 0). Apply the proposed base income and Levy floor on top.
    let adj = rules.baseIncome;
    if (rules.levyFloor != null && inc.levy < 0) {                    // refund the part of the Levy that dips below the floor
      const preLevy = before + inc.allocation + rules.baseIncome;
      const wouldBe = camp.wallet + adj;
      const floor = Math.min(preLevy, rules.levyFloor);
      if (wouldBe < floor) adj += floor - wouldBe;
    }
    camp.wallet = Math.min(TUNING.wallet.cap, Math.max(0, camp.wallet + adj));
    log.push(`day ${camp.day - 1}->${camp.day}: wallet ${before} -> ${camp.wallet} (alloc ${inc.allocation}, levy ${inc.levy}, base ${rules.baseIncome}) heat ${camp.heat}`);
    return r;
  };
  const doDay = acts => { for (const a of acts || []) { if (a === 'lie') C.lieLow(camp); if (a === 'cult') C.cultivateContact(camp); if (a === 'surv') C.surveilSite(camp); if (a === 'patrol') C.patrolDistrict(camp); if (a === 'req') C.requisition(camp); if (a === 'stmt') C.officialStatement(camp); } };
  let di = 0;
  const preDays = profile.pre;                                         // list of day plans before m03 (days 1..3)
  C.travel(camp, 'dockside');
  for (const day of preDays) { doDay(day.acts); closeDay(); }
  let overrideUsed = false;
  for (const step of profile.steps) {
    const k = step.m;
    if (step.travel) C.travel(camp, step.travel);
    for (const day of (step.wait || [])) { doDay(day.acts); closeDay(); }
    const site = C.attendSite(camp);
    const row = { m: k, day: camp.day, start: camp.wallet, heatIn: camp.heat, squad: step.squad.join('+'), band: heatEffects(camp.heat).display };
    const ops = step.squad.map(id => poolOf(k).find(p => p.id === id));
    if (step.override && !overrideUsed) { camp.wallet = Math.max(0, camp.wallet - TUNING.refusals.overridePc); overrideUsed = true; row.override = -TUNING.refusals.overridePc; }
    const d = deploy(rules, camp, k, step.squad, step.take);
    if (!d.ok) { row.blocked = `BLOCKED: wages ${d.wages}, wallet ${camp.wallet}, needs ${d.needed} after loans`; rows.push(row); return { rows, soft: k, log, camp }; }
    Object.assign(row, { mode: d.mode, wages: d.wages, budget: d.budget, afterDeploy: d.wallet });
    camp.wallet = d.wallet; camp.heat = d.heat;
    const dist = camp.districts[camp.where];
    const g = play(k, step.squad, step.route, { budget: d.budget, heat: camp.heat, dayStartHeat: camp.dayStartHeat, alertBonus: site.alertBonus, unrest: dist.unrest }, step.want || 'any', step.seed || 1);
    const win = g.win;
    C.applyMissionResult(camp, { missionId: missions[k].id, won: win, route: g.route, po: g.po, poStart: g.poStart ?? g.po, heat: g.heat, alert: g.alert, operatives: step.squad.map(id => ({ id, condition: 'fit', exhausted: {} })), poisoned: false, detained: false, journalistDetained: false });
    const preWallet = camp.wallet;
    closeDay();
    const deb = debriefWallet({ wallet: camp.wallet, missionPc: d.directed ? 0 : g.pc, penalties: g.penalties, route: g.route, won: win });
    const fee = d.directed ? 0 : (win ? rules.fee.success : (g.partial ? rules.fee.partial : rules.fee.failure));
    const halfCut = (d.directed && rules.directedPayoutHalf && deb.payout) ? deb.payout.pc - Math.floor(deb.payout.pc / 2) : 0;
    camp.wallet = Math.min(TUNING.wallet.cap, deb.wallet - halfCut + fee);
    if (deb.payout && deb.payout.heat) camp.heat = applyHeatGain(camp.heat, deb.payout.heat, { dayStartHeat: camp.dayStartHeat }).heat;
    Object.assign(row, { win, route: g.route || '-', spent: d.budget - g.pc, pcLeft: g.pc, payout: ((deb.payout && deb.payout.pc) || 0) - halfCut, fee, end: camp.wallet, heatOut: camp.heat, partial: g.partial && !win, incomeThatDay: preWallet - (row.afterDeploy) });
    rows.push(row);
  }
  return { rows, soft: null, log, camp };
}

/* ------------------------------------------------------------ profiles */
export const CHAPTER = {
  normal: {
    pre: [{ acts: ['cult'] }, { acts: ['surv'] }, { acts: [] }],
    steps: [
      { m: 'm03', squad: ['HAL', 'KES'], route: 'persuasion', want: 'win', seed: 3 },
      { m: 'm04', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'win', seed: 3 },
      { m: 'm05', squad: ['KES', 'FEN'], route: 'pressure', want: 'win', seed: 3, travel: 'civic' },
    ],
  },
  weak: {
    pre: [{ acts: [] }, { acts: [] }, { acts: [] }],
    steps: [
      { m: 'm03', squad: ['KES', 'FEN'], route: 'pressure', want: 'lose', seed: 11 },
      { m: 'm04', squad: ['KES', 'FEN'], route: 'pressure', want: 'lose', seed: 11 },
      { m: 'm05', squad: ['KES', 'FEN'], route: 'pressure', want: 'win', seed: 11, travel: 'civic' },
    ],
  },
  strong: {
    pre: [{ acts: ['cult'] }, { acts: ['surv'] }, { acts: ['lie'] }],
    steps: [
      { m: 'm03', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4 },
      { m: 'm04', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4 },
      { m: 'm05', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4, travel: 'civic', override: true },
    ],
  },
};
export const LADDER = {
  normal: [
    { m: 'm01', squad: ['C3', 'D4'], route: 'documentation', want: 'win', seed: 3 },
    { m: 'm02', squad: ['HAL', 'KES'], route: 'pressure', want: 'win', seed: 3 },
    { m: 'm03', squad: ['HAL', 'KES'], route: 'persuasion', want: 'win', seed: 3 },
    { m: 'm04', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'win', seed: 3 },
    { m: 'm05', squad: ['KES', 'FEN'], route: 'pressure', want: 'win', seed: 3 },
  ],
  weak: [
    { m: 'm01', squad: ['C3', 'D4'], route: 'documentation', want: 'lose', seed: 11 },
    { m: 'm02', squad: ['KES', 'FEN'], route: 'pressure', want: 'lose', seed: 11 },
    { m: 'm03', squad: ['KES', 'FEN'], route: 'pressure', want: 'lose', seed: 11 },
    { m: 'm04', squad: ['KES', 'FEN'], route: 'pressure', want: 'lose', seed: 11 },
    { m: 'm05', squad: ['KES', 'FEN'], route: 'pressure', want: 'win', seed: 11 },
  ],
  strong: [
    { m: 'm01', squad: ['C3', 'D4'], route: 'documentation', want: 'best', seed: 5, take: 4 },
    { m: 'm02', squad: ['KES', 'FEN'], route: 'pressure', want: 'best', seed: 5, take: 6 },
    { m: 'm03', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4 },
    { m: 'm04', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4 },
    { m: 'm05', squad: ['HAL', 'FEN'], route: 'persuasion', want: 'best', seed: 5, take: 4 },
  ],
};

function show(title, res, kind) {
  console.log('\n## ' + title);
  for (const r of res.rows) {
    if (r.blocked) { console.log(`${r.m}${r.day ? ' day ' + r.day : ''}  start ${r.start}  ${r.squad}  ${r.blocked}`); continue; }
    console.log(`${r.m}${r.day ? ' day ' + r.day : ''}  start ${String(r.start).padStart(2)}  ${r.squad.padEnd(7)} ${r.mode.padEnd(8)} wages ${r.wages} budget ${String(r.budget).padStart(2)} after-deploy ${String(r.afterDeploy).padStart(2)} | ${r.win ? 'WIN ' : 'LOSE'}${r.partial ? '(partial)' : ''} ${String(r.route).padEnd(13)} spent ${r.spent} left ${r.pcLeft} payout ${r.payout} fee ${r.fee} | end ${String(r.end).padStart(2)} heat ${r.heatOut ?? r.heat}${r.override ? ' override ' + r.override : ''}${r.heatIn != null ? ' (band in: ' + r.band + ' heat ' + r.heatIn + ')' : ''}`);
  }
  if (res.soft) console.log(`>>> SOFT LOCK at ${res.soft}`);
  if (kind === 'log' && res.log) res.log.forEach(l => console.log('   ' + l));
}

export function reportAll(rules) {
  console.log(`\n######## RULES: ${rules.name} ########`);
  for (const p of ['normal', 'weak', 'strong']) show(`Chapter m03-m05, ${p}`, runChapter(rules, CHAPTER[p]), 'log');
  for (const p of ['normal', 'weak', 'strong']) show(`Ladder m01-m05 (standalone wallet), ${p}`, runLadder(rules, { steps: LADDER[p] }));
}

if (process.argv[1] && process.argv[1].endsWith('econ-campaign.mjs')) reportAll(BEFORE);
