// Monte Carlo: natural outcomes (no forced win/lose), many seeds. Counts soft locks and thin/zero-budget deploys.
import { BEFORE, runChapter, runLadder, CHAPTER, LADDER } from './econ-campaign.mjs';
export function mc(rules, N = 300) {
  const out = {};
  for (const kind of ['chapter', 'ladder']) for (const prof of ['normal', 'weak', 'strong']) {
    let blocked = 0, thin = 0, directed = 0, loans = 0, unwinnable = 0, wins = 0, deploys = 0; const starts = { m01: [], m02: [], m03: [], m04: [], m05: [] };
    for (let i = 0; i < N; i++) {
      const base = kind === 'chapter' ? CHAPTER[prof] : { steps: LADDER[prof] };
      const steps = base.steps.map(s => ({ ...s, want: 'any', seed: 1000 + i * 7 }));
      const res = kind === 'chapter' ? runChapter(rules, { ...base, steps }) : runLadder(rules, { steps });
      if (res.soft) blocked++;
      for (const r of res.rows) {
        if (r.blocked) continue;
        deploys++; starts[r.m].push(r.start);
        if (r.mode === 'DIRECTED') directed++;
        if (r.mode === 'loan') loans++;
        if (r.budget < 4) thin++;
        if (r.win) wins++;
      }
    }
    const med = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null;
    const p10 = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.1)] : null;
    out[`${kind}/${prof}`] = { runs: N, softLocked: blocked, 'deploys<4PC budget': thin, directed, loans, winRate: +(wins / deploys).toFixed(2), startMedian: Object.fromEntries(Object.entries(starts).filter(([, a]) => a.length).map(([k, a]) => [k, med(a)])), startP10: Object.fromEntries(Object.entries(starts).filter(([, a]) => a.length).map(([k, a]) => [k, p10(a)])) };
  }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('econ-mc.mjs')) {
  const v = process.argv[2] ? JSON.parse(process.argv[2]) : null;
  const rules = v ? { ...BEFORE, name: 'custom', ...v } : BEFORE;
  console.log(JSON.stringify(rules));
  const r = mc(rules, +(process.argv[3] || 200));
  for (const [k, x] of Object.entries(r)) console.log(k.padEnd(16), JSON.stringify(x));
}
