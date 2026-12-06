/**
 * Narrative overlay: ids match the missions both ways, hooks resolve, flags are declared and written.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import campaignDef from '../data/campaign.json' with { type: 'json' };
import { checkNarrativeIds, resolveHook, hookById, officer, displayCode, officerLine } from '../js/game/narrative.js';
import { operativeDeployed, operativeOnRoster } from '../js/game/conditions.js';
import { auditFlags } from '../js/game/mission.js';
import { rosterAt } from '../js/game/roster.js';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const catalog = read('missions/options.json');
const IDS = ['m01-form-14b', 'm02-wellness-inspection', 'm03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'];

export function runNarrativeTests(t) {
  const missions = IDS.map(id => read('missions/' + id + '.json'));

  t('narrative ids match missions, locations and the campaign', () => {
    const errors = checkNarrativeIds(missions, campaignDef);
    assert.deepEqual(errors, [], errors.join('; '));
  });

  t('standard officers keep their ids and show SAR, TAM and WEL', () => {
    const roster = rosterAt('m01-form-14b');
    const sar = roster.staff.find(s => s.id === 'STD-P');
    const tam = roster.staff.find(s => s.id === 'STD-S');
    const wel = roster.staff.find(s => s.id === 'STD-E');
    assert.equal(sar.name, 'Edith Sarne');
    assert.equal(displayCode('STD-P'), 'SAR');
    assert.equal(officerLine('STD-P', 'assign'), officer('STD-P').lines.assign);
    assert.equal(tam.name, 'Josef Tamm');
    assert.equal(displayCode('STD-S'), 'TAM');
    assert.equal(wel.name, 'Konrad Weil');
    assert.equal(displayCode('STD-E'), 'WEL');
    assert.ok(officerLine('STD-E', 'success'));
    assert.ok(officerLine('STD-E', 'failure'));
  });

  t('hooks stay silent when the operative predicate is false', () => {
    const t6 = hookById('T6');
    assert.equal(resolveHook(t6, { flags: { 'm02.speechGiven': true } }).includes('thanked'), true);
    assert.equal(resolveHook(t6, { flags: {} }), t6.fallback);
    const on = { roster: ['HAL'], outcome: 'success', route: 'persuasion', flags: {} };
    assert.ok(operativeOnRoster(on, 'HAL'));
    assert.equal(operativeDeployed(on, 'HAL'), false);
    assert.ok(resolveHook(hookById('C1'), on).includes('affidavit'));
    assert.equal(resolveHook(hookById('C1'), { roster: [], outcome: 'success', route: 'persuasion' }), null);
    const deployed = { deployed: ['HAL'], roster: ['HAL'], outcome: 'partial', flags: {} };
    assert.equal(operativeDeployed(deployed, 'HAL'), true);
    assert.equal(resolveHook(hookById('C2'), deployed), "Halloway: 'Keep them dry.'");
    assert.equal(resolveHook(hookById('C2'), { deployed: [], roster: ['HAL'], outcome: 'partial' }), null);
    assert.equal(resolveHook(hookById('C5'), { deployed: ['HAL'], flags: {} }), null);
    assert.ok(resolveHook(hookById('C5'), { deployed: ['HAL'], flags: { 'm04.dossierRead': true } }).includes('distribution'));
    const fenOut = { photograph: true, refused: ['FEN'], deployed: [], target: 'lenz', flags: { 'leverage.photographLenz': true } };
    assert.ok(resolveHook(hookById('F1'), fenOut).includes('photographer'));
    assert.equal(officer('STD-E').trait.name, 'Unflappable');
    assert.equal(hookById('T2').text.includes('Register 9-C'), true);
    const m05 = read('missions/m05-exit-interview.json');
    const archive = m05.locations.find(l => l.id === 'ash_row_archive');
    assert.equal(archive.board.image, 'assets/boards/ash-row-archive.jpg');
    assert.equal(archive.board.image.includes('m00'), false);
    assert.equal(existsSync(new URL('../' + archive.board.image, import.meta.url)), true);
    assert.equal(archive.props.some(p => p.id === 'ivo_desk' && p.prop === 'desk_office'), true);
    assert.equal(archive.props.some(p => p.prop === 'filing_cabinet'), true);
  });

  t('every flag that is read is declared and written', () => {
    const errors = auditFlags(missions, catalog);
    assert.deepEqual(errors, [], errors.join('; '));
    const m02 = missions.find(m => m.id === 'm02-wellness-inspection');
    assert.ok(m02.script.some(s => s.setFlag === 'poisonUsed'));
    assert.ok(m02.carry.writes.some(w => w.flag === 'm02.poisonUsed'));
    const m04 = missions.find(m => m.id === 'm04-lost-property');
    assert.equal(m04.flags.prefiled, false);
    assert.equal(m04.flags['m04.dossierRead'], false);
    assert.ok(m04.script.some(s => s.setFlag === 'm04.dossierRead'));
  });
}
