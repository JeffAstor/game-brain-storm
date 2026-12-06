// Target PC curve: normal run with every mission WON (natural PC use), 100 seeds. Prints p10/median/p90 of wallet at start, after deploy, and end.
import { BEFORE, runChapter, runLadder, CHAPTER, LADDER } from './econ-campaign.mjs';
import { AFTER } from './econ-final.mjs';
const q = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)] : '-';
for (const [nm, rules] of [['BEFORE', BEFORE], ['AFTER', AFTER]]) for (const kind of ['chapter', 'ladder']) {
  const acc = {}; let soft = 0; const N = 100;
  for (let i = 0; i < N; i++) {
    const base = kind === 'chapter' ? CHAPTER.normal : { steps: LADDER.normal };
    const steps = base.steps.map(s => ({ ...s, want: 'win', seed: 3000 + i * 7 }));
    const res = kind === 'chapter' ? runChapter(rules, { ...base, steps }) : runLadder(rules, { steps });
    if (res.soft) soft++;
    for (const r of res.rows) { if (r.blocked) continue; (acc[r.m] ||= { s: [], a: [], e: [], b: [], d: 0 }); acc[r.m].s.push(r.start); acc[r.m].a.push(r.afterDeploy); acc[r.m].e.push(r.end); acc[r.m].b.push(r.budget); if (r.mode === 'DIRECTED') acc[r.m].d++; }
  }
  console.log(`${nm} ${kind} normal(win) soft-locked ${soft}/${N}`);
  for (const [m, a] of Object.entries(acc)) console.log(`  ${m} n=${a.s.length} start ${q(a.s, .1)}/${q(a.s, .5)}/${q(a.s, .9)}  budget ${q(a.b, .1)}/${q(a.b, .5)}  afterDeploy ${q(a.a, .5)}  end ${q(a.e, .1)}/${q(a.e, .5)}/${q(a.e, .9)}  directed ${a.d}`);
}
