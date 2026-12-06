/**
 * Narrative overlay: ids match the missions both ways, hooks resolve, flags are declared and written.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import campaignDef from '../data/campaign.json' with { type: 'json' };
import { checkNarrativeIds, resolveHook, hookById, officer, displayCode, officerLine, NARRATIVE } from '../js/game/narrative.js';
import { operativeDeployed, operativeOnRoster } from '../js/game/conditions.js';
import { auditFlags, carryDefaults, expireRecorded, conditionMet, prepareMission } from '../js/game/mission.js';
import { rankReward, standardTrait } from '../js/game/roster.js';
import { applyRefusalOverride } from '../js/game/metrics.js';
import { TUNING } from '../js/data/tuning.js';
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
    const sar = roster.staff.find(s => s.id === 'SAR');
    const tam = roster.staff.find(s => s.id === 'TAM');
    const wel = roster.staff.find(s => s.id === 'WEL');
    assert.equal(sar.replaces, undefined);
    assert.equal(sar.name, 'Edith Sarne');
    assert.equal(displayCode('SAR'), 'SAR');
    assert.equal(officerLine('SAR', 'assign'), officer('SAR').lines.assign);
    assert.equal(tam.name, 'Josef Tamm');
    assert.equal(displayCode('TAM'), 'TAM');
    assert.equal(wel.name, 'Konrad Weil');
    assert.equal(displayCode('WEL'), 'WEL');
    assert.ok(officerLine('WEL', 'success'));
    assert.ok(officerLine('WEL', 'failure'));
  });

  t('hooks stay silent when the operative predicate is false', () => {
    const t6 = hookById('T6');
    assert.equal(resolveHook(t6, { flags: { speechGiven: true } }).includes('thanked'), true);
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
    const fenOut = { refused: ['FEN'], deployed: [], target: 'lenz', flags: { 'm04.photographLenz': true } };
    assert.ok(resolveHook(hookById('F1'), fenOut).includes('photographer'));
    assert.equal(officer('WEL').trait.name, 'Unflappable');
    assert.equal(hookById('T2').text.includes('Register 9-C'), true);
    const m05 = read('missions/m05-exit-interview.json');
    const archive = m05.locations.find(l => l.id === 'ash_row_archive');
    assert.equal(archive.board.image, 'assets/maps/{mission}/ash_row_archive.jpg');
    assert.equal(archive.board.image.includes('m00'), false);
    assert.equal(existsSync(new URL('../assets/maps/m05/ash_row_archive.jpg', import.meta.url)), true);
    assert.equal(archive.props.some(p => p.id === 'ivo_desk' && p.prop === 'desk_office'), true);
    assert.equal(archive.props.some(p => p.prop === 'filing_cabinet'), true);
  });

  t('every flag that is read is declared and written', () => {
    const errors = auditFlags(missions, catalog);
    assert.deepEqual(errors, [], errors.join('; '));
    const m02 = missions.find(m => m.id === 'm02-wellness-inspection');
    assert.equal(catalog.options.find(o => o.id === 'e_poison').ok.poison, true);
    assert.ok(m02.carry.writes.some(w => w.flag === 'm02.poisonUsed'));
    const m04 = missions.find(m => m.id === 'm04-lost-property');
    assert.equal(m04.flags['m04.prefiled'], false);
    assert.equal(m04.flags['m04.dossierRead'], false);
    assert.ok(m04.script.some(s => s.setFlag === 'm04.dossierRead'));
  });

  t('Jeff: one override, penalty-only collapse, Recorded expires, traits, carry defaults', () => {
    assert.equal(TUNING.refusals.oncePerCampaign, true);
    assert.equal(applyRefusalOverride({ refusalOverrideUsed: true }).ok, false);
    const broke = { pc: 0, penalties: 0, outcome: { result: 'lose' }, mission: missions[0], turn: 1, turnLimit: 8, po: 4, flags: {} };
    assert.equal(conditionMet(broke, { type: 'pcAtMost', value: 0, cause: 'penalty' }), false);
    broke.penalties = 3;
    assert.equal(conditionMet(broke, { type: 'pcAtMost', value: 0, cause: 'penalty' }), true);
    const rec = { flags: { recorded: true }, recordedMission: 'm01-form-14b', missionId: 'm01-form-14b' };
    expireRecorded(rec);
    assert.equal(rec.flags.recorded, false);
    const sar = rosterAt('m01-form-14b').staff.find(s => s.id === 'SAR');
    sar.rank = 1;
    assert.equal(standardTrait(sar).id, 'former_clerk');
    assert.equal(rankReward({ id: 'SAR', standard: true, hired: null }).kind, 'namedTrait');
    assert.equal(rankReward({ id: 'REC', standard: true, hired: null }).kind, 'slot');
    assert.equal(rankReward({ id: 'HAL', hired: 'halloway' }).kind, 'choice');
    const win = carryDefaults(missions[0], { outcome: 'win', route: 'documentation', code: 'SAR' });
    assert.equal(win['m01.route'], 'documentation');
    assert.equal(win['m01.box'], 'SAR');
    const lose = carryDefaults(missions[0], { outcome: 'failure', route: null, code: 'SAR' });
    assert.equal(lose['m01.route'], 'none');
    assert.equal(lose['m01.box'], 'to be assigned');
    assert.equal(missions[0].campaign.deskOrder, true);
    assert.equal(missions[0].campaign.directed, undefined);
    assert.ok(missions[0].options.available.includes('carbon_copy'));
    const m04 = missions.find(m => m.id === 'm04-lost-property');
    assert.equal(m04.locationDeck.cards.find(c => c.id === 'blank1').text, 'A gull is entered as cargo.');
    const names = missions.flatMap(m => m.locations.flatMap(l => [...(l.targets || []), ...(l.props || [])].map(x => x.fullName).filter(Boolean)));
    for (const name of ['Agata Kral', 'Albin Toth', 'Mirek Brannock', 'Judit Varga', 'Oskar Fehr']) assert.ok(names.includes(name), name);
    assert.equal(read('data/campaign.json').name, 'The Quarterly Return');
  });

  t('player-facing copy has no placeholder tags', () => {
    const banned = /\[NWB\]|to be assigned|\bpending\b/i;
    for (const id of IDS) {
      const m = prepareMission(read('missions/' + id + '.json'));
      const logs = (m.script || []).map(e => String(e.log || '')).join('\n');
      assert.equal(banned.test(logs), false, id);
    }
    const lines = [];
    for (const h of NARRATIVE.hooks || []) {
      if (h.text) lines.push(h.text);
      if (h.fallback) lines.push(h.fallback);
      for (const v of h.variants || []) if (v.text) lines.push(v.text);
      for (const p of h.pages || []) if (p.text) lines.push(p.text);
    }
    const hit = lines.find(s => banned.test(s));
    assert.equal(hit, undefined, hit);
  });

  t('shipped data has no placeholder copy in display strings', () => {
    const bannedWord = /\[NWB\]|\bpending\b|Placeholder|to be assigned/i;
    const files = ['data/campaign.json', 'data/campaigns.json', 'data/narrative.json', 'data/glossary.json'];
    for (const id of IDS) files.push('missions/' + id + '.json');
    const walk = (v, where, hits) => {
      if (typeof v === 'string' && bannedWord.test(v)) hits.push(where + ': ' + v.slice(0, 80));
      else if (Array.isArray(v)) v.forEach((item, i) => walk(item, where + '[' + i + ']', hits));
      else if (v && typeof v === 'object') for (const [k, val] of Object.entries(v)) walk(val, where + '.' + k, hits);
    };
    const hits = [];
    for (const f of files) walk(read(f), f, hits);
    assert.deepEqual(hits, []);
  });
}

import path from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let n = 0;
  const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
  runNarrativeTests(t);
  console.log(`\n${n} tests passed`);
}
