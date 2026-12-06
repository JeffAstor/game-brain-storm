/**
 * The whole suite. The rules file runs on import. The data check is the
 * validator on disk: this file calls that tool and does not copy its checks.
 *   node tests/run.mjs
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './rules.test.mjs';

const game = join(dirname(fileURLToPath(import.meta.url)), '..');
const unit = spawnSync(process.execPath, ['--test', 'tools/validate-data.test.mjs'], { cwd: game, stdio: 'inherit' });
if (unit.status) process.exit(unit.status);

// Source files that are not in this repository. The tool still reports them.
const accepted = new Set([
  'art-drafts/phase2/redesign/boards-*/README\t$',
  'compliance/Design/mission-data-proposal/schema.md\t## 5',
  'narrative/missions-redesign-01.json\t$',
]);
const live = spawnSync(process.execPath, ['tools/validate-data.mjs', '--path', game, '--json'], { cwd: game, encoding: 'utf8' });
const report = JSON.parse(live.stdout || '{}');
const real = (report.mismatches || []).filter(row => !accepted.has(`${row.file}\t${row.path}`));
if (real.length || live.status > 1) {
  console.error(real.length ? `${real.length} data mismatch(es) outside the accepted source gaps` : live.stderr);
  for (const row of real) console.error(`${row.file} ${row.path}: ${row.actual}`);
  process.exit(real.length ? 1 : live.status);
}
console.log(`validator: ${report.count} source gap(s), 0 in the game data`);
