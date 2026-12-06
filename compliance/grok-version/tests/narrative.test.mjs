/**
 * Narrative overlay: ids match the missions both ways, hooks resolve, flags are declared and written.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import campaignDef from '../data/campaign.json' with { type: 'json' };
import { checkNarrativeIds, resolveHook, hookById, officer, displayCode, officerLine } from '../js/game/narrative.js';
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

  t('text hooks use the condition evaluator, and T11 is silent without Weil', () => {
    const t6 = hookById('T6');
    assert.equal(resolveHook(t6, { flags: { speechGiven: true } }).includes('thanked'), true);
    assert.equal(resolveHook(t6, { flags: {} }), t6.fallback);
    const t10 = hookById('T10');
    assert.equal(resolveHook(t10, { target: 'ostrova', flags: {} }), null);
    assert.ok(resolveHook(t10, { target: 'ostrova', flags: { 'm01.ostrovaKey': true } }).includes('staff door'));
    const t11 = hookById('T11');
    assert.equal(resolveHook(t11, { deployed: [] }), null);
    assert.equal(resolveHook(t11, { deployed: ['STD-E'] }), t11.text);
    assert.equal(hookById('T2').fallback, 'Test assignment, Ash Row. Entered.');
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
