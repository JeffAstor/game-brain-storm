import { play, many, show } from './play.mjs';
const LO = { HAL: ['t_present','t_reassure','carbon_copy','t_stipend','t_key'], SAR: ['p_counter','p_dup','p_amend','x_search'], SOL: ['p_counter','p_dup','as_minuted','p_amend','x_search'], TAM: ['s_observe','s_copy','x_search','x_assist'], KES: ['e_presence','e_cite','e_declare','x_assist'], WEL: ['e_presence','e_cite','e_declare','x_assist'] };
const fixes = (process.env.FIX || '').split(',');
const loc = (m, id) => m.locations.find(l => l.id === id);
const PRE = m => {
  if (fixes.includes('text')) for (const v of Object.values(m.options.overrides)) for (const r of ['ok', 'bad']) if (v[r] && !v[r].text) v[r].text = 'x';
  if (fixes.includes('crane')) loc(m, 'warehouse3').props.find(p => p.id === 'crane').cell = [6, 1];
  if (fixes.includes('crate')) loc(m, 'warehouse3').props.find(p => p.id === 'crate17').interact = 'storage';
  if (fixes.includes('case')) { const q = loc(m, 'quay'); q.props.push({ id: 'nyland_case', prop: 'document_stack', name: "Nyland's case", cell: [5, 1], interact: 'storage', blocksMove: true }); const it = q.items.find(i => i.id === 'inbound_log'); delete it.held; it.in = 'nyland_case'; }
  if (fixes.includes('decl')) m.options.overrides.e_declare.requires.target = 'brannock';
  if (fixes.includes('dock')) loc(m, 'warehouse3').targets.find(t => t.id === 'dockers').cell = [6, 6];
};
const keepPos = fixes.includes('npc');
// Persuasion: HAL + TAM by the long way (front gate), stipend Brannock from [2,1]
const pers = (s, T) => {
  if (T === 1) return [{ tr: 'HAL', exit: 'ta_to_wh_long' }, { tr: 'TAM', exit: 'ta_to_wh_long' }];
  if (T === 2) return [];
  if (T === 3) return [{ mv: 'HAL', to: [3, 0] }, { mv: 'TAM', to: [4, 0] }, { d: 'TAM', o: 's_observe', t: 'brannock' }];
  return [{ mv: 'HAL', to: [2, 1] }, { mv: 'TAM', to: [2, 0] }, { d: 'HAL', o: s.pc ? 't_stipend' : 't_present', t: 'brannock' }, { d: 'TAM', o: 's_observe', t: 'brannock' }];
};
// Documentation: SAR to the Registry, TAM to the quay for the log, customs walk T3, amend T4
const doc = (s, T) => {
  const S = s.ops.SAR, M = s.ops.TAM;
  if (T === 1) return [{ tr: 'SAR', exit: 'ta_to_registry' }, { tr: 'TAM', exit: 'ta_to_quay' }];
  if (T === 2) return [{ mv: 'SAR', to: [3, 3] }, { mv: 'TAM', to: [4, 1] }, { d: 'TAM', o: 'x_search', t: 'nyland_case' }];
  const steps = [];
  if (M.location === 'quay') steps.push(M.carry.includes('inbound_log') ? { tr: 'TAM', exit: 'qu_to_registry' } : { d: 'TAM', o: 'x_search', t: 'nyland_case' });
  if (!S.carry.includes('manifest')) steps.push({ mv: 'SAR', to: [6, 2] }, { d: 'SAR', o: 'x_search', t: 'manifests' });
  else steps.push({ mv: 'SAR', to: [6, 3] }, { d: 'SAR', o: 'p_amend', t: 'reg_desk' });
  return steps;
};
// Pressure: TAM takes the log (Leverage), both go the long way; KES orders the figure with TAM adjacent
const pres = (s, T) => {
  const K = s.ops.KES, M = s.ops.TAM;
  if (T === 1) return [{ tr: 'KES', exit: 'ta_to_wh_long' }, { tr: 'TAM', exit: 'ta_to_quay' }];
  if (T === 2) return [{ mv: 'TAM', to: [4, 1] }, { d: 'TAM', o: 'x_search', t: 'nyland_case' }];
  const steps = [];
  if (M.location === 'quay') steps.push(M.carry.includes('inbound_log') ? { tr: 'TAM', exit: 'qu_to_tally' } : { d: 'TAM', o: 'x_search', t: 'nyland_case' });
  else if (M.location === 'the_tally') steps.push({ tr: 'TAM', exit: 'ta_to_wh_long' });
  else if (M.location === 'warehouse3') steps.push({ mv: 'TAM', to: [3, 0] }, { mv: 'TAM', to: [3, 1] }, { d: 'TAM', o: 's_observe', t: 'brannock' });
  if (K.location === 'warehouse3') { steps.unshift({ mv: 'KES', to: K.c > 4 ? [3, 0] : [2, 1] }); steps.push({ d: 'KES', o: 'e_declare', t: 'brannock' }); }
  return steps;
};
export const runs = { persuasion: [['HAL', 'TAM'], pers], documentation: [['SAR', 'TAM'], doc], pressure: [['KES', 'TAM'], pres] };
export { LO };
const which = process.argv[2];
const isMain = process.argv[1] && process.argv[1].endsWith('m03.mjs');
if (isMain) for (const [name, [squad, plan]] of Object.entries(runs)) {
  if (which && which !== name) continue;
  const o = { squad, plan, budget: 10, loadouts: LO, pre: PRE, keepPos };
  console.log('=====', name, process.env.FIX || '-', JSON.stringify(many('m03', o, 400)));
  if (which) show(play('m03', { ...o, seed: +(process.argv[3] || 3) }));
}
