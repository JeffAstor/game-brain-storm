import { play, many, show } from './play.mjs';
const LO = { HAL: ['t_present','t_reassure','carbon_copy','t_cite','x_affidavit'], SAR: ['p_counter','p_dup','p_amend','x_search'], SOL: ['p_counter','p_dup','as_minuted','p_amend','x_search'], TAM: ['s_observe','s_copy','x_assist','x_search'], KES: ['e_presence','e_cite','e_custody','e_sanitation'], WEL: ['e_presence','e_cite','e_custody','e_sanitation'] };
const fixes = (process.env.FIX || '').split(',');
const PRE = m => {
  if (fixes.includes('text')) for (const v of Object.values(m.options.overrides)) for (const r of ['ok', 'bad']) if (v[r] && !v[r].text) v[r].text = 'x';
};
// Persuasion: HAL + SAR. Cite Ivo to 40 with SAR adjacent (paper bonus), then the affidavit
const pers = (s, T) => {
  const I = s.targets.ivo;
  if (T === 1) return [{ mv: 'HAL', to: [4, 4] }, { mv: 'SAR', to: [4, 5] }];
  const pos = [{ mv: 'HAL', to: [5, 3] }, { mv: 'HAL', to: [6, 3] }, { mv: 'HAL', to: [6, 2] }, { mv: 'SAR', to: [5, 4] }, { mv: 'SAR', to: [5, 3] }, { mv: 'SAR', to: [5, 2] }];
  return [...pos, I.compliance >= 40 ? { d: 'HAL', o: 'x_affidavit', t: 'ivo' } : { d: 'HAL', o: 't_cite', t: 'ivo' }, { d: 'SAR', o: 'p_counter', t: 'ivo' }];
};
// Documentation: SAR + TAM to Ash Row (2 turns), Search, then Amend at Ivo's desk
const doc = (s, T) => {
  const S = s.ops.SAR;
  if (T === 1) return [{ tr: 'SAR', exit: 'fr_to_ashrow' }, { tr: 'TAM', exit: 'fr_to_ashrow' }];
  if (T === 2) return [];
  if (T === 3) return [{ mv: 'SAR', to: [1, 1] }, { mv: 'TAM', to: [2, 3] }];
  if (!S.carry.includes('register')) return [{ mv: 'SAR', to: [3, 1] }, { mv: 'TAM', to: [2, 2] }, { d: 'SAR', o: 'x_search', t: 'reg_cab' }];
  return [{ d: 'SAR', o: 'p_amend', t: 'ivo_desk' }, { d: 'TAM', o: 'x_assist', t: 'duty_clerk' }];
};
// Pressure: KES + TAM. TAM observes Ivo T2, KES Detains T2, Sanitation T3+ if needed
const pres = (s, T) => {
  if (T === 1) return [{ mv: 'KES', to: [4, 4] }, { mv: 'TAM', to: [3, 4] }];
  const ex = s.exhausted.KES || {};
  const card = !ex.e_custody ? 'e_custody' : !ex.e_sanitation ? 'e_sanitation' : 'e_cite';
  return [{ mv: 'KES', to: [5, 3] }, { mv: 'KES', to: [6, 3] }, { mv: 'KES', to: [6, 2] }, { mv: 'TAM', to: [4, 3] }, { d: 'KES', o: card, t: 'ivo' }, { d: 'TAM', o: 's_observe', t: 'ivo' }];
};
export const runs = { persuasion: [['HAL', 'SAR'], pers], documentation: [['SAR', 'TAM'], doc], pressure: [['KES', 'TAM'], pres] };
export { LO };
const which = process.argv[2];
const isMain = process.argv[1] && process.argv[1].endsWith('m05.mjs');
if (isMain) for (const [name, [squad, plan]] of Object.entries(runs)) {
  if (which && which !== name) continue;
  const o = { squad, plan, budget: 8, loadouts: LO, pre: PRE };
  console.log('=====', name, process.env.FIX || '-', JSON.stringify(many('m05', o, 400)));
  if (which) show(play('m05', { ...o, seed: +(process.argv[3] || 3) }));
}
