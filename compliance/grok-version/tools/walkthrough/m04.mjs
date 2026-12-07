import { play, many, show } from './play.mjs';
const LO = { HAL: ['t_present','t_reassure','carbon_copy','t_cite','t_key'], SAR: ['p_counter','p_dup','x_read','x_assist'], TAM: ['s_observe','s_copy','x_assist','s_radio'], KES: ['e_presence','e_cite','e_custody','x_assist'], WEL: ['e_presence','e_cite','e_custody','x_assist'] };
const fixes = (process.env.FIX || '').split(',');
const loc = (m, id) => m.locations.find(l => l.id === id);
const PRE = m => {
  if (fixes.includes('text')) for (const v of Object.values(m.options.overrides)) for (const r of ['ok', 'bad']) if (v[r] && !v[r].text) v[r].text = 'x';
  if (fixes.includes('ostrova')) { const L = loc(m, 'lost_property'); L.targets.find(t => t.id === 'ostrova').cell = [2, 1]; L.props.find(p => p.id === 'hatch').cell = [1, 1]; }
  if (fixes.includes('present')) delete m.options.overrides.t_present;
  if (fixes.includes('custody')) Object.assign(m.options.overrides.e_custody.ok, { remove: true, pc: 1, alert: 2 });
  if (fixes.includes('win')) { const w = m.win[0].of.find(c => c.route === 'pressure'); m.win[0].of[m.win[0].of.indexOf(w)] = { route: 'pressure', type: 'allOf', of: [{ type: 'targetRemoved', target: 'haldane' }, { type: 'flag', flag: 'option.e_custody' }], text: w.text }; }
};
// Persuasion: HAL + SAR. T1 to Lost Property, T2 Ask for the Key, T3 Staff only, T4.. Pohl
const pers = (s, T) => {
  const H = s.ops.HAL;
  if (T === 1) return [{ tr: 'HAL', exit: 'cc_to_hatch' }, { tr: 'SAR', exit: 'cc_to_hatch' }];
  if (T === 2) return [{ mv: 'SAR', to: [3, 0] }, { d: 'HAL', o: 't_key', t: 'ostrova' }];
  if (H.location === 'lost_property') return s.flags['option.t_key'] ? [{ tr: 'HAL', exit: 'lp_to_office' }, { tr: 'SAR', exit: 'lp_to_office' }] : [{ d: 'HAL', o: 't_key', t: 'ostrova' }];
  if (!s.intel.pohl && s.ops.SAR.c === 0 && s.ops.SAR.r === 3 && !s.flags['option.x_read']) return [{ mv: 'HAL', to: [2, 1] }, { mv: 'SAR', to: [0, 2] }, { d: 'SAR', o: 'x_read', t: 'right_clock' }, { d: 'HAL', o: 't_cite', t: 'pohl' }];
  return [{ mv: 'HAL', to: [2, 1] }, { mv: 'SAR', to: [1, 1] }, { d: 'HAL', o: 't_cite', t: 'pohl' }];
};
// Pressure: KES + TAM to Platform 2; TAM observes Haldane, KES detains
const pres = (s, T) => {
  if (T === 1) return [{ tr: 'KES', exit: 'cc_to_platform' }, { tr: 'TAM', exit: 'cc_to_platform' }];
  if (T === 2) return [{ mv: 'KES', to: [4, 1] }, { mv: 'TAM', to: [1, 1] }, { d: 'TAM', o: 's_observe', t: 'haldane' }, { d: 'KES', o: 'e_custody', t: 'haldane' }];
  return [{ d: 'KES', o: 'e_custody', t: 'haldane' }, { d: 'TAM', o: 's_observe', t: 'haldane' }];
};
export const runs = { persuasion: [['HAL', 'SAR'], pers], pressure: [['KES', 'TAM'], pres] };
export { LO };
const which = process.argv[2];
const isMain = process.argv[1] && process.argv[1].endsWith('m04.mjs');
if (isMain) for (const [name, [squad, plan]] of Object.entries(runs)) {
  if (which && which !== name) continue;
  const o = { squad, plan, budget: 10, loadouts: LO, pre: PRE, keepPos: fixes.includes('npc') };
  console.log('=====', name, process.env.FIX || '-', JSON.stringify(many('m04', o, 400)));
  if (which) show(play('m04', { ...o, seed: +(process.argv[3] || 3) }));
}
