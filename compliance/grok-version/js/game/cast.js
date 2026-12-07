/**
 * Portrait and token for each data id. Stems follow redesign/cast-cards/README.md.
 * Guards share one face. Groups share the crowd token when it exists.
 */
const STEM = {
  HAL: 'op-halloway', KES: 'op-kessler', FEN: 'op-fennick', SOL: 'op-solt', VOS: 'op-voss',
  SAR: 'op-sarne', TAM: 'op-tamm', WEL: 'op-weil',
  ostrova: 'npc-ostrova', draskovic: 'npc-draskovic', vey: 'npc-vey', petra: 'npc-petra',
  kral: 'npc-kral', mirek: 'npc-mirek', varga: 'npc-varga', bartender: 'npc-bartender',
  pohl: 'npc-pohl', ivo: 'npc-ivo', dorota: 'npc-dorota', lenz: 'npc-lenz',
  rusk: 'npc-rusk', foreman: 'npc-foreman', brannock: 'npc-brannock', nyland: 'npc-nyland',
  haldane: 'npc-haldane', police: 'npc-police',
  ho_guard: 'npc-guard', watchman: 'npc-guard', wh_guard: 'npc-guard',
  duty_clerk: 'npc-clerk',
  landing3: 'npc-group', landing5: 'npc-group', queue: 'npc-group', table_a: 'npc-group',
  table_b: 'npc-group', off_shift: 'npc-group', dockers: 'npc-group', guests: 'npc-group',
  crowd: 'npc-commuters',
};

export function tokenFor(id) {
  const stem = STEM[id];
  return stem ? 'assets/tokens/' + stem + '.png' : null;
}

const HAS_PORTRAIT = new Set(['op-halloway', 'op-kessler', 'op-fennick', 'op-sarne', 'op-solt', 'op-tamm', 'op-voss', 'op-weil']);

export function portraitFor(id) {
  const stem = STEM[id];
  if (!stem) return null;
  if (!HAS_PORTRAIT.has(stem)) return tokenFor(id);
  return 'assets/portraits/' + stem + '-portrait.png';
}
