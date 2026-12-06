import { BEFORE, reportAll } from './econ-campaign.mjs';
import { mc } from './econ-mc.mjs';
export const AFTER = { ...BEFORE, name: 'after (Economy pass 01)', chapterWallet: 20, standaloneWallet: 20, fee: { success: 6, partial: 2, failure: 0 }, directed: true, minBudget: 5, directedBudget: 5, directedHeat: 2, directedPayoutHalf: true, loanMax: 1, levyFloor: null };
const which = process.argv[2];
if (which === 'tables') { reportAll(BEFORE); reportAll(AFTER); }
if (which === 'mc') {
  const N = +(process.argv[3] || 150);
  for (const [nm, r] of [['BEFORE', BEFORE], ['AFTER', AFTER], ['AFTER + levyFloor 5', { ...AFTER, levyFloor: 5 }]]) {
    console.log('\n== MC ' + nm + ' N=' + N); const x = mc(r, N);
    for (const [k, v] of Object.entries(x)) console.log(k.padEnd(16), JSON.stringify(v));
  }
}
