/**
 * loadout.js — Phase 2.2 card slots. Pure. Missions without `loadout` never call this.
 * Shape: 2 role defaults, 1 signature, exactly `extraSlots` chosen cards, at most one off-role.
 */
import { TUNING } from '../data/tuning.js';
import { canSlotOffRole, slottedPc } from './metrics.js';
import { standardTrait } from './roster.js';

/** Probationary: 2 open slots. Senior: +1. A recruit's Established rank is another slot. Halloway may take one instead of Unflappable. */
export function extraSlotsFor(op = {}) {
  const rank = op.rank || 0;
  let n = TUNING.loadout.extraSlots;
  if (rank >= 2) n += 1;
  const named = !!standardTrait({ ...op, rank: 1 });
  if (rank >= 1 && !op.hired && !named) n += 1;
  if (op.hired === 'halloway' && op.establishedPick === 'slot') n += 1;
  return n;
}

export function fixedCards(operative) {
  const defaults = TUNING.loadout.defaults[operative.role] || [];
  const who = operative.hired && TUNING.roster[operative.hired];
  return { defaults: [...defaults], signature: who ? who.signature : null };
}

export function validateLoadout(operative, extraIds = []) {
  const { defaults, signature } = fixedCards(operative);
  const need = extraSlotsFor(operative);
  if (!signature && operative.hired) return { ok: false, reason: 'signature' };
  if (extraIds.length !== need) return { ok: false, reason: 'slots' };
  if (new Set(extraIds).size !== extraIds.length) return { ok: false, reason: 'duplicate' };
  const banned = new Set([...defaults, signature]);
  let offRoleCardId = null;
  for (const id of extraIds) {
    if (banned.has(id)) return { ok: false, reason: 'fixed' };
    const card = { id, role: roleOf(id), signature: isSignature(id), offRole: specOf(id) };
    const gate = canSlotOffRole({ card, operativeRole: operative.role, offRoleCardId });
    if (!gate.ok) return { ok: false, reason: gate.reason || 'off-role' };
    if (gate.offRole) offRoleCardId = id;
  }
  return { ok: true, cards: [...defaults, signature, ...extraIds], offRoleCardId };
}

export function cardsPc(operative, extraIds = []) {
  const shape = validateLoadout(operative, extraIds);
  const ids = shape.ok ? shape.cards : extraIds;
  return ids.reduce((sum, id) => sum + slottedPc({ id, role: roleOf(id), pc: pcOf(id), offRole: specOf(id) }, operative.role), 0);
}

const ROLE = {
  t_present: 'talker', t_stipend: 'talker', t_reassure: 'talker', t_cite: 'talker', call_favour: 'talker',
  p_counter: 'paper', p_dup: 'paper', p_amend: 'paper', forge_permit: 'paper', p_hygiene: 'paper',
  e_presence: 'enforcer', e_cite: 'enforcer', e_force: 'enforcer', e_custody: 'enforcer', e_poison: 'enforcer', e_sanitation: 'enforcer',
  s_observe: 'scout', s_pick: 'scout', s_copy: 'scout', s_radio: 'scout',
  carbon_copy: 'talker', home_visit: 'enforcer', back_channels: 'scout', as_minuted: 'paper',
};

function roleOf(id) {
  if (ROLE[id]) return ROLE[id];
  const spec = TUNING.offRole.cards[id];
  return spec && spec.role;
}

function specOf(id) {
  return TUNING.offRole.cards[id] || null;
}

function isSignature(id) {
  return ['carbon_copy', 'home_visit', 'back_channels', 'as_minuted'].includes(id);
}

function pcOf(id) {
  if (id === 't_stipend' || id === 'p_amend' || id === 'forge_permit') return 1;
  if (id === 'e_custody') return 2;
  if (id === 'as_minuted') return 1;
  return 0;
}
