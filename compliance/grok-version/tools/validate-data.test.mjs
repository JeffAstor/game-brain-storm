import assert from 'node:assert/strict';
import test from 'node:test';
import { auditFlags, parseEconomy, parseMapTables, removalHits } from './validate-data.mjs';

const TABLE = `
#### m01 map table: Form 14-B

| Location id | Site | Alert start | Connections |
|---|---|---|---|
| \`housing_office\` | Office | 1 | → \`bread_line\` (1 turn)<br>→ \`block7_stairwell\` (1 turn); locked |
| \`bread_line\` | Store | 0 | → mission exit |

**Objective and outcome branches (8 turns; start: \`housing_office\`):**
`;

test('map table reads turns, lock, exit, and start', () => {
  const parsed = parseMapTables(`Each location is its own small board (6×4 to 10×6).\n${TABLE}`);
  const mission = parsed.missions[0];
  assert.equal(mission.turnLimit, 8);
  assert.equal(mission.start, 'housing_office');
  assert.equal(mission.locations[0].alert, 1);
  assert.deepEqual(mission.links[0], { from: 'housing_office', to: 'bread_line', turns: 1, locked: false, closes: null });
  assert.equal(mission.links[1].locked, true);
  assert.equal(mission.links[2].to, 'exit');
  assert.deepEqual(parsed.boardMin, [6, 4]);
  assert.deepEqual(parsed.boardMax, [10, 6]);
});

test('economy numbers come from the redesign table and the economy pass', () => {
  const economy = parseEconomy(
    '| Minimum budget after wages | 5 |\n| Directorate fee on debrief | Success +6, partial +2, failure 0 |\n| Failure Heat | +1 |\nSquad size stays 2.\nstandard 2; HAL 4; KES 5; FEN 5; Solt 4. An extra standard recruit costs 2 PC.',
    'Starting wallet is **20 PC**. Wallet cap 30. loan **+2 PC and +2 Heat**. The Directorate supplies a **5 PC** mission budget.',
  );
  assert.equal(economy.wallet, 20);
  assert.equal(economy.cap, 30);
  assert.equal(economy.minBudget, 5);
  assert.deepEqual(economy.fee, { success: 6, partial: 2, failure: 0 });
  assert.equal(economy.failureHeat, 1);
  assert.equal(economy.wages.halloway, 4);
  assert.equal(economy.squadSize, 2);
  assert.deepEqual(economy.loan, { pc: 2, heat: 2 });
});

test('a flag read is accepted when the flag-map target is written', () => {
  const missions = [{
    flags: { speechGiven: false },
    options: { available: ['t_present'] },
    campaign: { reads: ['crate17', 'm02.poisonUsed'] },
    carry: { writes: [{ flag: 'm03.crate17' }, { flag: 'm02.poisonUsed' }] },
  }];
  const { problems } = auditFlags(missions, { options: [] }, { crate17: 'm03.crate17' });
  assert.deepEqual(problems, []);
});

test('m00 and old role tokens are removals, except the m05 Ash Row image', () => {
  const tree = {
    files: [
      'compliance/grok-version/js/screens/world.js',
      'compliance/grok-version/assets/tokens/op-talker.png',
      'compliance/grok-version/assets/maps/m05/ash_row_archive.jpg',
      'compliance/grok-version/tools/art/map-src/build_map.py',
      'compliance/grok-version/missions/m05-exit-interview.json',
    ],
    read(file) {
      const text = {
        'compliance/grok-version/js/screens/world.js': "const ROLE_ICON = { talker: 'assets/tokens/op-talker.png' };\n",
        'compliance/grok-version/missions/m05-exit-interview.json': '"image": "assets/maps/m05/ash_row_archive.jpg"\n',
      };
      return text[file] || '';
    },
  };
  const hits = removalHits(tree, new Set(['assets/maps/m05/ash_row_archive.jpg']));
  assert.equal(hits.some((hit) => hit.file.endsWith('world.js') && hit.actual.includes('op-talker')), true);
  assert.equal(hits.some((hit) => hit.file.endsWith('op-talker.png')), true);
  assert.equal(hits.some((hit) => hit.file.includes('tools/')), false);
  assert.equal(hits.some((hit) => hit.file.endsWith('ash_row_archive.jpg')), false);
  assert.equal(hits.some((hit) => hit.file.endsWith('m05-exit-interview.json')), false);
});

test('a flag read that is never written is reported', () => {
  const { problems } = auditFlags([{
    flags: {},
    options: { available: [] },
    campaign: { reads: ['m04.dossierRead'] },
  }], { options: [] }, {});
  assert.equal(problems.some(([kind, name]) => kind === 'never written' && name === 'm04.dossierRead'), true);
  assert.equal(problems.some(([kind]) => kind === 'undeclared'), true);
});
