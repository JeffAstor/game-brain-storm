/**
 * One staff for the ladder. The campaign file lists who starts and who joins.
 * Fees, the cap and the rank thresholds live in tuning.js.
 */
import campaignDef from '../../data/campaign.json' with { type: 'json' };
import { TUNING } from '../data/tuning.js';
import { refusalFor } from './metrics.js';
import { presentOperative } from './narrative.js';

const HIRED = { HAL: 'halloway', KES: 'kessler', FEN: 'fennick', SOL: 'solt', VOS: 'voss' };

export function blankOperative(row) {
  if (row.hired) {
    const t = TUNING.roster[row.hired];
    return presentOperative({
      id: row.id, code: row.code || row.id, hired: row.hired, name: t.name, role: t.role, rank: row.rank || 0,
      core: !!row.core, standard: false, missionsCompleted: 0, condition: 'fit',
      available: true, recorded: [], lent: false, carbonCopyFriend: row.carbonCopyFriend || null,
    });
  }
  return presentOperative({
    id: row.id, code: row.code || row.id, hired: null, name: row.name || row.id, role: row.role, rank: row.rank || 0,
    core: !!row.core, standard: true, missionsCompleted: 0, condition: 'fit',
    available: true, recorded: [], lent: false, wage: TUNING.wages.standard,
  });
}

/** Established reward. Named standards take their trait. Other recruits take a slot. Hires choose. */
export function rankReward(op) {
  const traits = (campaignDef.roster.ranks && campaignDef.roster.ranks.standardTraits) || {};
  if (op.hired) return { kind: 'choice', trait: null };
  if (traits[op.id]) return { kind: 'namedTrait', trait: traits[op.id] };
  return { kind: 'slot', trait: null };
}

export function standardTrait(op) {
  if (!op || op.rank < 1) return null;
  const traits = (campaignDef.roster.ranks && campaignDef.roster.ranks.standardTraits) || {};
  return traits[op.id] || null;
}

export class Roster {
  constructor(def = campaignDef.roster) {
    this.def = def;
    this.cap = TUNING.rosterRules.cap;
    this.staff = (def.start || []).map(blankOperative);
    this.applied = new Set();
    this.choice = {};
    this.overrideUsed = false;
  }

  /** The player's pick when a join says `choose`. */
  choose(missionId, id) { this.choice[missionId] = id; }

  has(id) { return this.staff.some(s => s.id === id); }

  /** Scheduled joins up to and including the mission about to start. Free. */
  applyJoins(missionId) {
    const order = campaignDef.order;
    const upto = order.indexOf(missionId);
    for (const join of this.def.joins || []) {
      const at = order.indexOf(join.before);
      if (at < 0 || at > upto) continue;
      const key = join.before + ':' + (join.operative || join.of && join.of.join('/'));
      if (this.applied.has(key)) continue;
      if (join.choose) {
        const pick = this.choice[join.before];
        if (!pick) continue;
        this._add(pick);
        this.applied.add(key);
      } else if (String(join.operative || '').includes('other')) {
        const other = (join.of || []).find(id => !this.has(id));
        if (other) this._add(other);
        this.applied.add(key);
      } else if (join.operative) {
        this._add(join.operative);
        this.applied.add(key);
      }
    }
  }

  _add(code) {
    if (this.has(code)) return { ok: false, reason: 'have' };
    if (this.staff.length >= this.cap) return { ok: false, reason: 'cap' };
    const hired = HIRED[code];
    if (!hired) return { ok: false, reason: 'unknown' };
    this.staff.push(blankOperative({ id: code, hired, rank: 0, core: true }));
    return { ok: true, fee: 0 };
  }

  /** Extra standard officer. Costs the tuning recruit fee. */
  recruit(role, wallet) {
    const fee = TUNING.rosterRules.recruitFee;
    if (this.staff.length >= this.cap) return { ok: false, reason: 'cap' };
    if ((wallet | 0) < fee) return { ok: false, reason: 'pc' };
    const id = 'REC-' + String(role || 'paper').slice(0, 1).toUpperCase() + (this.staff.length + 1);
    this.staff.push(blankOperative({ id, name: 'Probationary', role, standard: true, rank: 0 }));
    return { ok: true, fee, id, wallet: wallet - fee };
  }

  available() {
    return this.staff.filter(s => s.available && s.condition !== 'out' && s.condition !== 'leave');
  }

  /** Mission flags that drive refusals live on `squad` in the proposal. */
  missionView(mission) {
    const sq = mission.squad || {};
    return { ...mission, detentionOrdered: !!sq.detentionOrdered, sanitation: !!sq.sanitation };
  }

  nonRefusers(mission) {
    const view = this.missionView(mission);
    return this.available().filter(op => !refusalFor(op, view).refused);
  }

  /**
   * Every squad is `squad.size` of your own staff.
   * If fewer than that will deploy, the Desk lends a Probationary officer for this mission.
   */
  deployable(mission) {
    const size = (mission.squad && mission.squad.size) || TUNING.rosterRules.squadSize;
    const view = this.missionView(mission);
    const marked = this.available().map(op => ({ ...op, refused: refusalFor(op, view, this).refused }));
    const free = marked.filter(op => !op.refused);
    const lent = [];
    for (let i = free.length; i < size; i++) {
      const op = blankOperative({ id: 'LENT' + (lent.length + 1), name: 'Probationary', role: 'paper', standard: true });
      op.lent = true;
      op.wage = TUNING.rosterRules.recruitWage;
      op.refused = false;
      lent.push(op);
    }
    return { ok: free.length + lent.length >= size, lent: lent[0] || null, pool: marked.concat(lent) };
  }

  /** Established after 3 successes or partials, Senior after 5. Deployed missions only. */
  noteResult(ids, outcome) {
    if (outcome !== 'win' && outcome !== 'partial') return [];
    const ups = [];
    for (const id of ids) {
      const op = this.staff.find(s => s.id === id);
      if (!op || op.lent) continue;
      op.missionsCompleted += 1;
      const before = op.rank;
      if (op.missionsCompleted >= TUNING.rosterRules.seniorAfter) op.rank = Math.max(op.rank, 2);
      else if (op.missionsCompleted >= TUNING.rosterRules.establishedAfter) op.rank = Math.max(op.rank, 1);
      if (op.rank !== before) ups.push({ id, rank: op.rank });
    }
    return ups;
  }
}

/** Roster as it stands when `missionId` is about to start. `choice` fills the join that says `choose`. */
export function rosterAt(missionId, choice) {
  const roster = new Roster();
  const pick = (roster.def.joins || []).find(j => j.choose);
  if (choice && pick) roster.choose(pick.before, choice);
  roster.applyJoins(missionId);
  return roster;
}
