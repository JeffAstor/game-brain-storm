/**
 * campaign.js — the m03–m05 save.
 * m04 and m05 should read this same object: wallet, heat, day, districts,
 * squad[].condition, squad[].exhausted, flags, and where.
 * No DOM. The world-map screen is the only writer besides the result screen.
 */
import { TUNING } from '../data/tuning.js';
import { applyHeatGain, heatEffects, publicOrderStart, chapterEnding } from './metrics.js';
import { drawCityCard, peekCity } from './events.js';

export const CONTROL = ['Hostile', 'Neutral', 'Cooperative', 'Compliant'];

export function stepControl(name, dir) {
  const i = Math.max(0, CONTROL.indexOf(name));
  return CONTROL[Math.max(0, Math.min(CONTROL.length - 1, i + dir))];
}

export function createCampaign() {
  return {
    id: 'chapter',
    kind: 'chapter',
    name: 'Reallocation of Optimism',
    chapter: 1,
    day: 1,
    days: 5,
    carryWallet: true,
    missionIds: ['m03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'],
    wallet: TUNING.wallet.campaignStart,
    heat: 3,
    dayStartHeat: 3,
    heatGainedToday: 0,
    doneMissions: [],
    forced: [],
    where: 'civic',
    squad: [
      { id: 'HAL', hired: 'halloway', role: 'talker', name: 'Dorian Halloway', condition: 'fit', exhausted: {}, acted: false },
      { id: 'KES', hired: 'kessler', role: 'enforcer', name: 'Matthias Kessler', condition: 'fit', exhausted: {}, acted: false },
      { id: 'FEN', hired: 'fennick', role: 'scout', name: 'Livia Fennick', condition: 'fit', exhausted: {}, acted: false },
    ],
    districts: {
      dockside: { id: 'dockside', name: 'Dockside', file: 'D-03', unrest: 3, control: 'Neutral', site: 'Warehouse 3', missionId: 'm03-warehouse-3' },
      tenement: { id: 'tenement', name: 'Tenement Row', file: 'D-05', unrest: 2, control: 'Hostile' },
      civic: { id: 'civic', name: 'Civic Centre', file: 'D-02', unrest: 0, control: 'Cooperative' },
    },
    flags: {},
    consequences: [],
    log: ['Circular 41 announced.'],
    warehouseDone: false,
    missionToday: false,
    done: false,
    ending: null,
    refusalOverrideUsed: false,
  };
}

/**
 * A campaign definition lists its missions and whether the wallet carries.
 * The ladder is one wallet across m01–m05. The chapter is the world map.
 */
/** Districts and a roster so the world map can show a ladder, not only the old chapter. */
export function presentLadder(camp) {
  if (!camp || camp.kind !== 'ladder' || camp.districts) return camp;
  camp.name = 'The Quarterly Return';
  camp.days = (camp.missions && camp.missions.length) || 5;
  camp.where = 'tenement';
  camp.prepLeft = 0;
  camp.prepFor = null;
  camp.macros = camp.macros || [];
  camp.flags = camp.flags || {};
  camp.log = camp.log && camp.log.length ? camp.log : ['Circular 41 announced.'];
  camp.districts = {
    dockside: { id: 'dockside', name: 'Dockside', unrest: 3, control: 'Neutral' },
    tenement: { id: 'tenement', name: 'Tenement Row', unrest: 2, control: 'Hostile' },
    civic: { id: 'civic', name: 'Civic Centre', unrest: 0, control: 'Cooperative' },
  };
  return camp;
}

export function createLadder(def) {
  const heat = def.startHeat ?? 0;
  return {
    id: def.id || 'ladder',
    kind: 'ladder',
    name: def.name || 'Ladder',
    carryWallet: def.carryWallet !== false,
    daysBetween: def.daysBetween ?? 1,
    wallet: TUNING.wallet[def.startWallet || 'campaignStart'] ?? TUNING.wallet.campaignStart,
    heat,
    dayStartHeat: heat,
    heatGainedToday: 0,
    day: 1,
    missions: (def.missions || []).slice(),
    missionIds: (def.missions || []).slice(),
    index: 0,
    doneMissions: [],
    forced: [],
    refusalOverrideUsed: false,
    log: [],
    deployment: null,
  };
}

/** Read `forcedOn` off the mission files. Nothing here names a day number. */
export function bindForced(camp, missions) {
  if (!camp) return camp;
  const ids = new Set(camp.missionIds || camp.missions || []);
  camp.forced = (missions || [])
    .filter(m => m.forcedOn && (ids.size === 0 || ids.has(m.id)))
    .map(m => ({ mission: m.id, day: m.forcedOn.day, heatAtLeast: m.forcedOn.heatAtLeast }));
  return camp;
}

export function isDirected(camp) {
  if (!camp) return false;
  return (camp.forced || []).some(f => {
    if ((camp.doneMissions || []).includes(f.mission)) return false;
    if (f.day != null && camp.day === f.day) return true;
    if (f.heatAtLeast != null && (camp.heat | 0) >= f.heatAtLeast) return true;
    return false;
  });
}

export function districtList(camp) {
  return ['dockside', 'tenement', 'civic'].map(id => camp.districts[id]);
}

/** Allocation from Control, then Levy from the Heat band. Interest is not this row. */
export function dailyIncome(camp) {
  const rows = districtList(camp).map(d => ({
    id: d.id,
    label: `${d.name} · ${d.control}`,
    pc: TUNING.income[d.control.toLowerCase()] || 0,
  }));
  const allocation = rows.reduce((n, r) => n + r.pc, 0);
  const fx = heatEffects(camp.heat);
  const levy = fx.levy || 0;
  const levyLabel = fx.levyLabel || 'Levy · Quiet';
  return { rows, allocation, levy, levyLabel, net: allocation + levy };
}

function spend(camp, role) {
  const op = camp.squad.find(o => !o.acted && o.condition !== 'out' && (!role || o.role === role));
  if (!op) return null;
  op.acted = true;
  return op;
}

function note(camp, text) {
  camp.log.push(text);
  return text;
}

export function travel(camp, districtId) {
  if (!camp || camp.done) return { ok: false, reason: 'done' };
  if (!camp.districts[districtId]) return { ok: false, reason: 'where' };
  if (isDirected(camp) && districtId !== 'dockside') return { ok: false, reason: 'directed' };
  camp.where = districtId;
  note(camp, `Squad moved to ${camp.districts[districtId].name}.`);
  return { ok: true };
}

export function currentSite(camp) {
  if (camp.where === 'dockside' && !camp.warehouseDone) return { missionId: 'm03-warehouse-3', name: 'Warehouse 3' };
  if (camp.where === 'dockside' && camp.warehouseDone && !camp.stationDone) return { missionId: 'm04-lost-property', name: 'Central Station' };
  if (camp.where === 'civic' && camp.stationDone && !camp.clubDone) return { missionId: 'm05-exit-interview', name: 'Staff Social Club' };
  return null;
}

export function attendSite(camp) {
  const site = currentSite(camp);
  if (!site) return { ok: false, reason: 'where' };
  if (camp.done) return { ok: false, reason: 'done' };
  camp.heatAtDeploy = camp.heat;
  camp.squad.forEach(o => { o.acted = true; });
  return {
    ok: true,
    missionId: site.missionId,
    siteName: site.name,
    surveil: !!camp.flags.surveil,
    alertBonus: camp.flags.dockAlert ? 1 : 0,
    district: { name: camp.districts[camp.where].name, unrest: camp.districts[camp.where].unrest, control: camp.districts[camp.where].control },
  };
}

export function lieLow(camp) {
  const free = camp.squad.filter(o => !o.acted && o.condition !== 'out');
  if (!free.length) return { ok: false, reason: 'used' };
  const drop = Math.min(TUNING.heat.lieLow.dailyCap, free.length * TUNING.heat.lieLow.perOperative);
  free.forEach(o => { o.acted = true; });
  camp.heat = Math.max(TUNING.heat.min, camp.heat - drop);
  note(camp, `Lie low. Heat −${drop}.`);
  return { ok: true, drop };
}

export function sickLeave(camp) {
  const hurt = camp.squad.find(o => o.condition === 'hurt' && !o.acted);
  if (!hurt) return { ok: false, reason: 'none' };
  hurt.condition = 'fit';
  hurt.acted = true;
  note(camp, `${hurt.id} returns from sick leave.`);
  return { ok: true, id: hurt.id };
}

export function patrolDistrict(camp) {
  const op = spend(camp, 'enforcer');
  if (!op) return { ok: false, reason: 'role' };
  const d = camp.districts[camp.where];
  d.unrest = Math.max(0, d.unrest - 1);
  const g = applyHeatGain(camp.heat, 1, { dayStartHeat: camp.dayStartHeat, gainedToday: camp.heatGainedToday || 0 });
  camp.heat = g.heat;
  camp.heatGainedToday = g.gainedToday;
  if (d.id === 'dockside') camp.flags.patrolledDock = true;
  note(camp, `Patrol in ${d.name}. Unrest −1. Heat +${g.gained}.`);
  return { ok: true };
}

export function cultivateContact(camp) {
  const op = spend(camp, 'talker');
  if (!op) return { ok: false, reason: 'role' };
  if (camp.where === 'dockside') camp.flags.cultivatedDock = true;
  camp.flags.friendly = camp.flags.friendly || camp.where;
  note(camp, `A contact in ${camp.districts[camp.where].name} will start the next assignment friendly.`);
  return { ok: true };
}

export function officialStatement(camp) {
  const op = spend(camp, 'talker');
  if (!op) return { ok: false, reason: 'role' };
  if (camp.wallet < TUNING.macros.statementPc) { op.acted = false; return { ok: false, reason: 'pc' }; }
  camp.wallet -= TUNING.macros.statementPc;
  camp.flags.statement = true;
  note(camp, 'Official statement filed. 2 PC. The next assignment begins one step calmer.');
  return { ok: true };
}

export function surveilSite(camp) {
  const op = spend(camp, 'scout');
  if (!op) return { ok: false, reason: 'role' };
  camp.flags.surveil = true;
  note(camp, 'Site surveyed. The next assignment opens with the map and the dossiers known.');
  return { ok: true };
}

/** Petition is drawn before m05 when Civic Centre Unrest is 3 or more. Major (Unrest 5) pays Heat at once. */
export function drawPetition(camp) {
  if (!camp || camp.petition) return camp && camp.petition;
  const civic = camp.districts && camp.districts.civic;
  if (!civic || civic.unrest < 3) return null;
  const major = civic.unrest >= 5;
  camp.petition = { id: 'petition', major, pending: !major };
  if (major) {
    const g = applyHeatGain(camp.heat, 1, { dayStartHeat: camp.dayStartHeat, gainedToday: camp.heatGainedToday || 0 });
    camp.heat = g.heat;
    camp.heatGainedToday = g.gainedToday;
    note(camp, 'Petition to the Ministry, Major. Heat +1.');
  } else note(camp, 'Petition to the Ministry is drawn. Heat waits on the debrief.');
  return camp.petition;
}

/** The minor petition's Heat lands at the m05 debrief, unless a Paper-class card succeeded. */
export function settlePetition(camp, paperSucceeded) {
  if (!camp || !camp.petition || !camp.petition.pending) return 0;
  camp.petition.pending = false;
  if (paperSucceeded) { note(camp, 'A Paper-class card answers the petition.'); return 0; }
  const g = applyHeatGain(camp.heat, 1, { dayStartHeat: camp.dayStartHeat, gainedToday: camp.heatGainedToday || 0 });
  camp.heat = g.heat;
  camp.heatGainedToday = g.gainedToday;
  note(camp, 'Petition to the Ministry. Heat +1.');
  return g.gained;
}

export function meetContact(camp) {
  const op = spend(camp);
  if (!op) return { ok: false, reason: 'used' };
  if (camp.wallet < TUNING.macros.contactPc) { op.acted = false; return { ok: false, reason: 'pc' }; }
  camp.wallet -= TUNING.macros.contactPc;
  note(camp, 'A contact was met. 1 PC.');
  return { ok: true };
}

export function gatherRumours(camp) {
  const op = spend(camp);
  if (!op) return { ok: false, reason: 'used' };
  const top = peekCity(camp);
  note(camp, `Rumour: the next city card is ${top.name}.`);
  return { ok: true, tag: 'Dockers', card: top.name };
}

export function prefile(camp) {
  const op = spend(camp, 'paper');
  if (!op) return { ok: false, reason: 'role' };
  camp.flags['prep.prefiled'] = true;
  note(camp, 'Paperwork pre-filed. The next assignment starts with a document in hand.');
  return { ok: true };
}

export function auditTrail(camp) {
  const op = spend(camp, 'paper');
  if (!op) return { ok: false, reason: 'role' };
  camp.heat = Math.max(0, camp.heat - 1);
  note(camp, 'Audit trail. Heat −1.');
  return { ok: true };
}

export function requisition(camp) {
  const op = spend(camp, 'enforcer');
  if (!op) return { ok: false, reason: 'role' };
  camp.flags.lockpicks = (camp.flags.lockpicks || 0) + 1;
  const g = applyHeatGain(camp.heat, TUNING.heat.sources.overreach.requisition, { dayStartHeat: camp.dayStartHeat, gainedToday: camp.heatGainedToday || 0 });
  camp.heat = g.heat;
  camp.heatGainedToday = g.gainedToday;
  note(camp, 'Requisition filed. A lockpick is on the next assignment.');
  return { ok: true };
}

export function tapLine(camp) {
  const op = spend(camp, 'scout');
  if (!op) return { ok: false, reason: 'role' };
  note(camp, 'The line is quiet. No city card is face up.');
  return { ok: true };
}

function endOfDayMeters(camp) {
  for (const d of districtList(camp)) {
    if (d.control === 'Cooperative' || d.control === 'Compliant') d.unrest = Math.max(0, d.unrest - 1);
  }
  for (const d of districtList(camp)) {
    if (d.unrest >= 4) d.control = stepControl(d.control, -1);
  }
  const hot = districtList(camp).find(d => d.unrest >= 5);
  if (hot) {
    const other = districtList(camp).find(d => d.id !== hot.id);
    if (other) other.unrest = Math.min(5, other.unrest + 1);
    const g = applyHeatGain(camp.heat, 1, { dayStartHeat: camp.dayStartHeat, gainedToday: camp.heatGainedToday || 0 });
    camp.heat = g.heat;
    camp.heatGainedToday = g.gainedToday;
  }
  if (heatEffects(camp.heat).passiveDecay && camp.heatGainedToday === 0 && camp.heat > 0) camp.heat -= 1;
}

export function closeDay(camp) {
  if (!camp || camp.done) return { ok: false, reason: 'done' };
  if (isDirected(camp)) return { ok: false, reason: 'directed' };
  const income = dailyIncome(camp);
  camp.wallet = Math.max(0, Math.min(TUNING.wallet.cap, camp.wallet + income.net));
  endOfDayMeters(camp);
  camp.day += 1;
  camp.dayStartHeat = camp.heat;
  camp.heatGainedToday = 0;
  camp.missionToday = false;
  camp.squad.forEach(o => { o.acted = false; });
  if (camp.day === 3 && !camp.flags.dockStrike) {
    camp.flags.dockStrike = true;
    const dock = camp.districts.dockside;
    if (camp.flags.patrolledDock || camp.flags.cultivatedDock) note(camp, 'Dock Strike Rumour. Dockside Unrest holds.');
    else {
      dock.unrest = Math.min(5, dock.unrest + 1);
      camp.flags.dockAlert = true;
      note(camp, 'Dock Strike Rumour. Dockside Unrest +1. The next mission there begins at Alert +1.');
    }
  }
  if (camp.day > camp.days && !camp.clockDone) {
    camp.clockDone = true;
    camp.checkpoint = tally(camp);
    note(camp, 'Day 5. ' + camp.checkpoint.line + ' Central Station is open.');
  }
  if (!camp.done) {
    const order = TUNING.events.cityOrder;
    const card = drawCityCard(camp, order[(camp.day - 1) % order.length]);
    note(camp, `City deck: ${card.name}. ${card.text}`);
  }
  return { ok: true, income };
}

/**
 * Fold a finished assignment into the save.
 * Wallet math stays with debriefWallet. This copies Heat, district meters,
 * operative condition and exhausted cards.
 */
export function applyMissionResult(camp, report) {
  const d = camp.districts[camp.where];
  const lines = [];
  if (d && report.poStart != null) {
    if (report.po <= report.poStart - 2) { d.unrest = Math.min(5, d.unrest + 1); lines.push(`${d.name} Unrest +1. Public Order fell hard.`); }
    if (report.po <= 2) { d.unrest = Math.min(5, d.unrest + 1); lines.push(`${d.name} Unrest +1. Public Order finished at Disturbed or worse.`); }
    if (report.po > report.poStart) { d.unrest = Math.max(0, d.unrest - 1); lines.push(`${d.name} Unrest −1. Public Order finished higher.`); }
  }
  camp.heat = Math.max(camp.heat, report.heat | 0);
  if (report.won && d) {
    const before = d.control;
    d.control = stepControl(d.control, 1);
    lines.push(`${d.name} Control ${before} → ${d.control}.`);
    if (report.route === 'persuasion') { d.unrest = Math.max(0, d.unrest - 1); lines.push(`${d.name} Unrest −1. Persuasion.`); }
    if (report.route === 'pressure') { d.unrest = Math.min(5, d.unrest + 1); lines.push(`${d.name} Unrest +1. Pressure.`); }
  }
  for (const op of report.operatives || []) {
    const slot = camp.squad.find(s => s.id === op.id);
    if (!slot) continue;
    slot.condition = op.condition || slot.condition;
    slot.exhausted = { ...(op.exhausted || {}) };
  }
  if (report.missionId && !(camp.doneMissions || []).includes(report.missionId)) {
    camp.doneMissions = camp.doneMissions || [];
    camp.doneMissions.push(report.missionId);
  }
  if (report.missionId === 'm03-warehouse-3') camp.warehouseDone = true;
  if (report.missionId === 'm04-lost-property') camp.stationDone = true;
  if (report.missionId === 'm05-exit-interview') { camp.clubDone = true; camp.done = true; camp.ending = tally(camp); }
  if (report.poisoned) { camp.consequences.push({ id: 'ward', name: 'Ward Sister Has Questions', from: report.missionId }); note(camp, 'Consequence: Ward Sister Has Questions.'); }
  if (report.journalistDetained) { camp.consequences.push({ id: 'press', name: 'Foreign Press Enquiry', from: 'm04-lost-property' }); note(camp, 'Consequence: Foreign Press Enquiry.'); }
  if (report.detained && report.missionId === 'm03-warehouse-3') { camp.consequences.push({ id: 'petition', name: 'Family Petition', from: 'm03-warehouse-3' }); note(camp, 'Consequence: Family Petition.'); }
  camp.missionToday = true;
  camp.flags.surveil = false;
  lines.forEach(t => note(camp, t));
  return { lines };
}

export function tally(camp) {
  const coop = districtList(camp).filter(d => d.control === 'Cooperative' || d.control === 'Compliant').length;
  const quotaMet = coop >= TUNING.chapters.quotaDistricts;
  const ending = chapterEnding({ quotaMet, heat: camp.heat, lostInquiries: camp.lostInquiries || 0 });
  return { quotaMet, coop, heat: camp.heat, id: ending.id, line: ending.line };
}

export function missionPublicOrder(unrest) {
  return publicOrderStart(unrest);
}
