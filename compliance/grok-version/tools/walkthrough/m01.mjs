import { play, many, show } from './play.mjs';
const LO = { HAL: ['t_present','t_reassure','carbon_copy','t_stipend','t_cite'], SAR: ['p_counter','p_dup','p_sign','x_search'], TAM: ['s_observe','s_copy','x_search','s_pick'], WEL: ['e_presence','e_cite','e_declare','e_force'] };
const LO_WELX = { ...LO, WEL: ['e_presence','e_cite','e_declare','x_search'] };
const LO_DOC = { ...LO, WEL: ['e_presence','e_cite','e_force','x_read'] };
const done = (s, id) => s.flags['option.' + id];
// A. Pressure: TAM + WEL (credit book -> Leverage on Draskovic -> Order the declaration)
const pressure = (s, T) => {
  const tam = s.ops.TAM, wel = s.ops.WEL, book = tam.carry.includes('credit_book') || wel.carry.includes('credit_book');
  if (T === 1) return [{ tr: 'TAM', exit: 'ho_to_bread' }, { tr: 'WEL', exit: 'ho_to_bread' }];
  if (T === 2) return [{ mv: 'TAM', to: [3, 1] }, { mv: 'WEL', to: [2, 1] }];
  if (!book) return [{ mv: 'TAM', to: [6, 2] }, { mv: 'WEL', to: [5, 2] }, { d: 'TAM', o: 'x_search', t: 'cash_drawer' }, { ho: ['TAM', 'WEL', 'credit_book'] }];
  if (wel.carry.length === 0 && tam.carry.includes('credit_book')) return [{ mv: 'WEL', to: [5, 2] }, { mv: 'TAM', to: [6, 2] }, { ho: ['TAM', 'WEL', 'credit_book'] }];
  if (s.targets.draskovic.location === 'bread_line') return [{ mv: 'WEL', to: [3, 1] }, { mv: 'TAM', to: [4, 2] }, { d: 'WEL', o: 'e_declare', t: 'draskovic' }, { d: 'TAM', o: 's_observe', t: 'draskovic' }];
  return [];
};
// A2. build exploit: WEL alone takes the book and orders KRAL (override dropped target:draskovic)
const exploit = (s, T) => {
  if (T === 1) return [{ tr: 'TAM', exit: 'ho_to_bread' }, { tr: 'WEL', exit: 'ho_to_bread' }];
  if (T === 2) return [{ mv: 'WEL', to: [3, 1] }];
  if (!s.ops.WEL.carry.length) return [{ mv: 'WEL', to: [6, 2] }, { d: 'WEL', o: 'x_search', t: 'cash_drawer' }];
  return [{ d: 'WEL', o: 'e_declare', t: 'kral' }];
};
// B. Documentation: WEL forces the flap, SAR takes the register, signs when Draskovic is back (T6)
const doc = (s, T) => {
  const reg = s.ops.SAR.carry.includes('register');
  if (T === 1) return [{ mv: 'WEL', to: [2, 3] }, { mv: 'SAR', to: [1, 4] }, { d: 'WEL', o: 'e_force', t: 'counter_flap' }];
  if (s.props.counter_flap.state === 'locked') return [{ d: 'WEL', o: 'e_force', t: 'counter_flap' }];
  if (s.ops.SAR.c < 4 && !reg) return [{ mv: 'WEL', to: [1, 1] }, { mv: 'SAR', to: [4, 3] }, { d: 'WEL', o: 'x_read', t: 'ho_roster' }];
  if (!reg) return [{ mv: 'SAR', to: [6, 1] }, { d: 'SAR', o: 'x_search', t: 'records_cab' }];
  if (s.ops.SAR.r < 3) return [{ mv: 'SAR', to: [4, 3] }, { mv: 'WEL', to: [2, 3] }];
  return [{ mv: 'SAR', to: [6, 3] }, { mv: 'WEL', to: [5, 4] }, { mv: 'WEL', to: [4, 4] }, { d: 'SAR', o: 'p_sign', t: 'draskovic' }];
};
// C. Persuasion: HAL + SAR in the stairwell
const pers = (s, T) => {
  const v = s.targets.vey, l3 = s.targets.landing3, l5 = s.targets.landing5;
  const stip = t => ({ d: 'HAL', o: s.pc >= 1 ? 't_stipend' : 't_present', t });
  if (T === 1) return [{ tr: 'HAL', exit: 'ho_to_block7' }, { tr: 'SAR', exit: 'ho_to_block7' }];
  if (T === 2) return [{ mv: 'HAL', to: [3, 5] }, { mv: 'SAR', to: [2, 5] }, stip('landing5'), { cc: 'landing3' }];
  if (T === 3) return [{ mv: 'HAL', to: [4, 4] }, { mv: 'SAR', to: [3, 4] }, stip(l3.compliance <= l5.compliance ? 'landing3' : 'landing5'), { d: 'SAR', o: 'p_counter', t: 'landing5' }];
  if (v.compliance < 50) {      // quiet Vey: HAL [4,2], SAR [3,2]
    return [{ mv: 'SAR', to: [3, 2] }, { mv: 'HAL', to: [4, 2] }, { mv: 'SAR', to: [3, 2] }, { d: 'HAL', o: 't_cite', t: 'vey' }, { d: 'SAR', o: 'p_counter', t: 'landing3' }];
  }
  // landings: HAL [4,4], SAR [3,4]
  const t = l3.compliance <= l5.compliance ? 'landing3' : 'landing5';
  return [{ mv: 'HAL', to: [5, 4] }, { mv: 'HAL', to: [4, 4] }, { mv: 'SAR', to: [3, 3] }, { mv: 'SAR', to: [3, 4] }, stip(t), { d: 'SAR', o: 'p_counter', t: 'landing5' }];
};
export const runs = { pressure: [['TAM', 'WEL'], pressure, LO], exploitKral: [['TAM', 'WEL'], exploit, LO_WELX], documentation: [['SAR', 'WEL'], doc, LO_DOC], persuasion: [['HAL', 'SAR'], pers, LO] };
const which = process.argv[2];
if (process.env.FIX) globalThis.PATCH = s => { delete s.options.p_sign.requires.adjacentProp; };
const isMain = process.argv[1] && process.argv[1].endsWith('m01.mjs');
if (isMain) for (const [name, [squad, plan, lo]] of Object.entries(runs)) {
  if (which && which !== name) continue;
  const o = { squad, plan, budget: 8, loadouts: lo, patch: globalThis.PATCH };
  console.log('=====', name, JSON.stringify(many('m01', o, 400)));
  if (which) show(play('m01', { ...o, seed: +(process.argv[3] || 3) }));
}
