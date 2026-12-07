// Review-only economy ladder check, run against the branch's real js/game/metrics.js and roster.js
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';

const M = await import(R + 'js/game/metrics.js');
const RO = await import(R + 'js/game/roster.js');
const ids = ['m01-form-14b','m02-wellness-inspection','m03-warehouse-3','m04-lost-property','m05-exit-interview'];
const missions = Object.fromEntries(ids.map(i => [i, JSON.parse(readFileSync(R + 'missions/' + i + '.json'))]));

// A) audit squads (wages 4,9,9,9,10), audit per-mission unspent U so that U+payout matches the curve
const A = [ [[{wage:2},{wage:2}],5], [[{hired:'halloway'},{hired:'kessler'}],4], [[{hired:'halloway'},{hired:'kessler'}],5], [[{hired:'halloway'},{hired:'fennick'}],3], [[{hired:'kessler'},{hired:'fennick'}],3] ];
let w = 20, out = [20];
for (const [ops, U] of A) {
  const d = M.deployBudget({ wallet: w, operatives: ops, budget: null });
  const e = M.debriefWallet({ wallet: d.wallet, missionPc: U, route: 'persuasion', won: true, outcome: 'win' });
  w = e.wallet; out.push(w);
}
console.log('A audit squads, branch wallet math  :', out.join(' '), '(target 20 25 24 24 22 19)');

// B) legal redesign squads, real roster ranks and refusals
function run(choice, plan, U, route) {
  let wal = 20; const trail = [20]; let uses = []; const roster = RO.rosterAt(ids[0], choice);
  ids.forEach((id, i) => {
    roster.applyJoins(id);
    const pool = roster.deployable(missions[id]).pool;
    const pick = plan[i].map(c => pool.find(o => o.id === c));
    if (pick.some(x => !x)) { uses.push(id + ' squad ' + plan[i] + ' NOT LEGAL (pool ' + pool.map(o=>o.id) + ')'); return; }
    const o = M.assessDeploy({ mission: missions[id], pool, wallet: wal });
    const d = M.deployBudget({ wallet: wal, operatives: pick, budget: null, takeLoan: o.mode === 'loan', directed: o.mode === 'directed' });
    uses.push(id.slice(0,3) + ' ' + plan[i].join('+') + ' wages ' + d.wages + ' ' + d.mode);
    const e = M.debriefWallet({ wallet: d.wallet, missionPc: U[i], route, won: true, outcome: 'win', directed: d.directed });
    wal = e.wallet; trail.push(wal);
    roster.noteResult(plan[i], 'win');
  });
  return { trail, uses };
}
const U = [5,4,5,3,3];
const planSol = [['SAR','WEL'],['KES','WEL'],['HAL','KES'],['HAL','SOL'],['HAL','KES']];
const planFen = [['SAR','WEL'],['KES','WEL'],['HAL','KES'],['HAL','FEN'],['HAL','KES']];
for (const [n,ch,p] of [['SOL first',  'SOL', planSol], ['FEN first','FEN', planFen]]) {
  const r = run(ch, p, U, 'persuasion');
  console.log('B ' + n + ', all wins/persuasion, same U:', r.trail.join(' ')); console.log('   ', r.uses.join(' | '));
}
// C) lose everything, cheapest legal squad: never blocked, directed used
{
  let wal = 20; const t=[20], modes=[]; const roster = RO.rosterAt(ids[0], 'SOL');
  for (const id of ids) {
    roster.applyJoins(id); const pool = roster.deployable(missions[id]).pool;
    const o = M.assessDeploy({ mission: missions[id], pool, wallet: wal });
    modes.push(o.mode); if (!o.ok) break;
    const S = (o.normal[0] || o.loan[0] || o.directed[0]).squad;
    const d = M.deployBudget({ wallet: wal, operatives: S, budget: null, takeLoan: o.mode==='loan', directed: o.mode==='directed' });
    const e = M.debriefWallet({ wallet: d.wallet, missionPc: 0, outcome: 'failure', directed: d.directed });
    wal = e.wallet; t.push(wal);
  }
  console.log('C lose everything:', t.join(' '), modes.join(','));
}
// D) every wallet 0..30, every legal squad, every mission: startable?
let blocked = 0, n = 0;
for (const choice of ['SOL','FEN']) for (const id of ids) { const pool = RO.rosterAt(id, choice).deployable(missions[id]).pool; for (let wal = 0; wal <= 30; wal++) { n++; if (!M.assessDeploy({ mission: missions[id], pool, wallet: wal }).ok) blocked++; } }
console.log('D blocked deploy screens:', blocked, 'of', n);
// E) random walk: 2000 random runs with random outcomes, random legal squads
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
let stuck = 0, dir = 0, minBudgetViol = 0, below0 = 0, above30 = 0, endWallets = [];
for (let g = 0; g < 2000; g++) {
  let wal = 20; const roster = RO.rosterAt(ids[0], rnd() < .5 ? 'SOL' : 'FEN');
  for (const id of ids) {
    roster.applyJoins(id); const pool = roster.deployable(missions[id]).pool;
    const o = M.assessDeploy({ mission: missions[id], pool, wallet: wal });
    if (!o.ok) { stuck++; break; }
    const list = o.normal.length ? o.normal : o.loan.length ? o.loan : o.directed;
    const S = list[Math.floor(rnd() * list.length)].squad;
    const d = M.deployBudget({ wallet: wal, operatives: S, budget: null, takeLoan: o.mode==='loan', directed: o.mode==='directed' });
    if (!d.ok) { stuck++; break; }
    if (d.budget < 5) minBudgetViol++;
    if (d.directed) dir++;
    const r = rnd(); const outcome = r < .5 ? 'win' : r < .75 ? 'partial' : 'failure';
    const route = ['persuasion','documentation','pressure'][Math.floor(rnd()*3)];
    const e = M.debriefWallet({ wallet: d.wallet, missionPc: Math.floor(rnd()*(d.budget+1)), route: outcome==='win'?route:null, won: outcome==='win', outcome, directed: d.directed });
    wal = e.wallet; if (wal < 0) below0++; if (wal > 30) above30++;
    roster.noteResult(S.map(x=>x.id), outcome);
  }
  endWallets.push(wal);
}
console.log('E random runs: stuck', stuck, 'directed deploys', dir, 'budget<5', minBudgetViol, 'wallet<0', below0, '>30', above30, 'mean end wallet', (endWallets.reduce((a,b)=>a+b,0)/endWallets.length).toFixed(1));
// F) as A, but with the mission-data fee object ({success:6,...}) as result.js passes it today; honour loan/directed modes
{
  const fee = { success: 6, partial: 2, failure: 0 };
  let w = 20; const o = [20], modes = [];
  for (const [ops, U] of A) {
    const pool = ops.map((x, i) => ({ ...x, id: 'x' + i, role: 'talker' }));
    const a = M.assessDeploy({ mission: { squad: { size: 2 } }, pool, wallet: w });
    modes.push(a.mode);
    const d = M.deployBudget({ wallet: w, operatives: ops, budget: null, takeLoan: a.mode === 'loan', directed: a.mode === 'directed' });
    const e = M.debriefWallet({ wallet: d.wallet, missionPc: d.directed ? 0 : U, route: 'persuasion', won: true, outcome: 'win', fee, directed: d.directed });
    w = e.wallet; o.push(w);
  }
  console.log('F audit squads, win fee read as 0 (result.js path):', o.join(' '), '| modes', modes.join(','));
}
