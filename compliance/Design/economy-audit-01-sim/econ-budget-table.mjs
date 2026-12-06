// Win rate and PC use by mission budget, using the real rules via the patched playOnce.
import { readFileSync } from 'node:fs';
import { playOnce } from './simulate-econ.mjs';
import { fileURLToPath } from 'node:url'; import path from 'node:path';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = f => JSON.parse(readFileSync(path.join(ROOT, f), 'utf8'));
const catalog = J('missions/options.json'), props = J('data/props.json').props;
const cases = [
  ['m01-form-14b.json', ['C3','D4'], 'documentation', 0],
  ['m01-form-14b.json', ['A1','C3'], 'documentation', 0],
  ['m02-wellness-inspection.json', ['KES','FEN'], 'pressure', 0],
  ['m02-wellness-inspection.json', ['HAL','KES'], 'pressure', 0],
  ['m03-warehouse-3.json', ['HAL','KES'], 'persuasion', 3],
  ['m03-warehouse-3.json', ['KES','FEN'], 'pressure', 3],
  ['m04-lost-property.json', ['HAL','FEN'], 'persuasion', 6],
  ['m04-lost-property.json', ['KES','FEN'], 'pressure', 6],
  ['m05-exit-interview.json', ['HAL','FEN'], 'persuasion', 4],
  ['m05-exit-interview.json', ['KES','FEN'], 'pressure', 4],
];
const N = 200;
console.log('mission squad route | win% by budget 0,2,3,4,5,6,8,10,12 | avg PC left on win @6 / @12');
for (const [f, sq, route, heat] of cases) {
  const m = J('missions/' + f); const row = [];
  const left = {};
  for (const b of [0,2,3,4,5,6,8,10,12]) {
    let w = 0, lsum = 0;
    for (let sd = 1; sd <= N; sd++) { const r = playOnce(m, catalog, props, sq, route, sd, null, { budget: b, heat }); if (r.win) { w++; lsum += r.pc; } }
    row.push(Math.round(w / N * 100)); left[b] = w ? (lsum / w).toFixed(1) : '-';
  }
  console.log(`${m.id} ${sq.join('+')} ${route} heat${heat} | ${row.join(' ')} | ${left[6]} / ${left[12]}`);
}
