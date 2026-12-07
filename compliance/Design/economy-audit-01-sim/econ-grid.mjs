import { BEFORE, runChapter, runLadder, CHAPTER, LADDER } from './econ-campaign.mjs';
function stats(rules, kind, prof, want, N = 120) {
  const starts = { m01: [], m02: [], m03: [], m04: [], m05: [] }; let dir = 0, soft = 0, thin = 0;
  for (let i = 0; i < N; i++) {
    const base = kind === 'chapter' ? CHAPTER[prof] : { steps: LADDER[prof] };
    const steps = base.steps.map(s => ({ ...s, want, seed: 2000 + i * 7 }));
    const res = kind === 'chapter' ? runChapter(rules, { ...base, steps }) : runLadder(rules, { steps });
    if (res.soft) soft++;
    for (const r of res.rows) if (!r.blocked) { starts[r.m].push(r.start); if (r.mode === 'DIRECTED') dir++; if (r.budget < 4) thin++; }
  }
  const q = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)] : '-';
  return `dir ${dir} soft ${soft} | ` + Object.entries(starts).filter(([, a]) => a.length).map(([k, a]) => `${k} p10/med ${q(a, .1)}/${q(a, .5)}`).join('  ');
}
for (const [w, fs] of JSON.parse(process.argv[2])) {
  const rules = { ...BEFORE, name: 'g', chapterWallet: w, standaloneWallet: w, fee: { success: fs, partial: 2, failure: 0 }, directed: true, minBudget: 4, directedBudget: 4, directedHeat: 2 };
  console.log(`start ${w} fee ${fs}`);
  console.log('  chapter normal(win)', stats(rules, 'chapter', 'normal', 'win'));
  console.log('  ladder  normal(win)', stats(rules, 'ladder', 'normal', 'win'));
  console.log('  ladder  strong(best)', stats(rules, 'ladder', 'strong', 'best'));
}
