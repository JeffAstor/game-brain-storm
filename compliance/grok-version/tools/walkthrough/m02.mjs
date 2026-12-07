import { play, many, show } from './play.mjs';
const LO = { HAL: ['t_present','t_reassure','carbon_copy','t_cite','t_stipend'], SAR: ['p_counter','p_dup','p_hygiene','x_search'], TAM: ['s_observe','s_copy','x_read','x_search'], WEL: ['e_presence','e_cite','e_custody','e_poison'], KES: ['e_presence','e_cite','e_custody','e_force'] };
const fixes = (process.env.FIX || '').split(',');
const PRE = m => { if (fixes.includes('cell')) m.locations.find(l => l.id === 'canteen').targets.find(t => t.id === 'petra').cell = [4, 3]; };
const PATCH = s => {
  if (fixes.includes('hyg')) s.options.p_hygiene.requires.target = 'rusk';
  if (fixes.includes('rt')) for (const c of s.mission.win[0].of) delete c.beforeTurn;   // stands in for liveSnap.removedTurn
  if (fixes.includes('rc')) s.options.e_custody.recharge = 1;
};
// Documentation: SAR + TAM to the kitchen. TAM observes Rusk (one step safer); SAR searches the clipboard (Requisition 7 = Leverage on Rusk, the gate for the hygiene report), then files.
const doc = (s, T) => {
  if (T === 1) return [{ tr: 'SAR', exit: 'lf_to_kitchen' }, { tr: 'TAM', exit: 'lf_to_kitchen' }];
  if (T === 2) return [{ mv: 'SAR', to: [3, 3] }, { mv: 'TAM', to: [3, 2] }, { d: 'TAM', o: 's_observe', t: 'rusk' }];
  if (!(s.targets.rusk.leverage > 0)) return [{ mv: 'SAR', to: [4, 3] }, { d: 'SAR', o: 'x_search', t: 'clipboard' }];
  return [{ mv: 'SAR', to: [3, 1] }, { d: 'SAR', o: 'p_hygiene', t: 'rusk' }];
};
// Pressure: TAM takes Petra's strike-fund book from her locker (Leverage) and reads the union board (observation on Petra); KES Detains on T3, retries T4.
const pres = (s, T) => {
  if (T === 1) return [{ tr: 'KES', exit: 'lf_to_canteen' }, { tr: 'TAM', exit: 'lf_to_lockers' }];
  if (T === 2) return [{ mv: 'KES', to: [3, 4] }, { mv: 'TAM', to: [1, 1] }, { d: 'TAM', o: 'x_search', t: 'petra_locker' }];
  if (T === 3) return [{ mv: 'TAM', to: [4, 2] }, { d: 'TAM', o: 'x_read', t: 'union_board' }, { mv: 'KES', to: [3, 3] }, { d: 'KES', o: 'e_custody', t: 'petra' }];
  return [{ d: 'KES', o: 'e_custody', t: 'petra' }];
};
// Persuasion: HAL + SAR in the canteen
const pers = (s, T) => {
  const P = s.targets.petra, A = s.targets.table_a, B = s.targets.table_b, V = s.targets.vey;
  const st = t => ({ d: 'HAL', o: s.pc ? 't_stipend' : 't_present', t });
  if (T === 1) return [{ tr: 'HAL', exit: 'lf_to_canteen' }, { tr: 'SAR', exit: 'lf_to_canteen' }];
  if (T === 2) return [{ mv: 'SAR', to: [2, 4] }, { mv: 'HAL', to: [1, 4] }, { mv: 'HAL', to: [2, 3] }, { d: 'HAL', o: 't_cite', t: V.compliance < 50 ? 'vey' : 'vey' }];
  if (T === 3 || (T === 4 && (P.compliance < 35 || A.compliance < 35))) {
    const t = P.compliance <= A.compliance - 10 || T === 3 ? 'petra' : 'table_a';
    return [{ mv: 'HAL', to: [3, 3] }, { mv: 'SAR', to: [2, 3] }, t === 'petra' ? { d: 'HAL', o: 't_cite', t } : st(t), { cc: t === 'petra' ? 'table_a' : 'petra' }];
  }
  if (T === 4) return [{ mv: 'HAL', to: [3, 4] }, { mv: 'HAL', to: [4, 4] }, { mv: 'SAR', to: [2, 4] }, { mv: 'SAR', to: [3, 4] }, { mv: 'SAR', to: [3, 5] }, { mv: 'SAR', to: [4, 5] }, { mv: 'SAR', to: [5, 5] }, { d: 'HAL', o: 't_cite', t: 'petra' }];
  if (P.compliance < 50 && (T === 7 || P.compliance + 5 < B.compliance)) return [{ mv: 'HAL', to: [4, 4] }, { d: 'HAL', o: 't_cite', t: 'petra' }, { mv: 'SAR', to: [5, 4] }, { d: 'SAR', o: 'p_counter', t: 'petra' }];
  if (A.compliance < 50 && A.compliance < B.compliance) return [{ mv: 'HAL', to: [3, 3] }, st('table_a')];
  return [{ mv: 'SAR', to: [6, 5] }, { mv: 'SAR', to: [7, 5] }, { mv: 'SAR', to: [7, 4] }, { mv: 'HAL', to: [5, 4] }, { d: 'SAR', o: 'p_counter', t: 'table_b' }, st('table_b')];
};
export const runs = { documentation: [['SAR', 'TAM'], doc], pressure: [['KES', 'TAM'], pres], persuasion: [['HAL', 'SAR'], pers] };
export { LO };
const which = process.argv[2];
const isMain = process.argv[1] && process.argv[1].endsWith('m02.mjs');
if (isMain) for (const [name, [squad, plan]] of Object.entries(runs)) {
  if (which && which !== name) continue;
  for (const fl of [{}, { 'm01.route': 'persuasion' }]) {
    const o = { squad, plan, budget: 10, loadouts: LO, patch: PATCH, pre: PRE, flags: fl };
    console.log('=====', name, JSON.stringify(fl), JSON.stringify(many('m02', o, 400)));
    if (which) show(play('m02', { ...o, seed: +(process.argv[3] || 3) }));
  }
}
