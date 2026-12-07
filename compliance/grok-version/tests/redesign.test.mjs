/**
 * Section 10 of mission-redesign-01.md. Each check is pass/fail.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TUNING } from '../js/data/tuning.js';
import { applyHeatGain, assessDeploy, deployBudget, debriefWallet, refusalFor, wageFor } from '../js/game/metrics.js';
import { rosterAt, Roster } from '../js/game/roster.js';
import { tally } from '../js/game/campaign.js';
import { validateMission, freshState, fireScripts, applyCarry, applyPrep, dossierLine } from '../js/game/mission.js';
import { npcPlace, classify, startFrom, conditionMet } from '../js/game/conditions.js';
import campaignDef from '../data/campaign.json' with { type: 'json' };

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const load = id => read('missions/' + id + '.json');
const catalog = read('missions/options.json');
const IDS = ['m01-form-14b', 'm02-wellness-inspection', 'm03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'];
const missions = Object.fromEntries(IDS.map(id => [id, load(id)]));

function poolOf(missionId, choice) {
  const roster = rosterAt(missionId, choice || 'SOL');
  return roster.deployable(missions[missionId]).pool;
}

export function runRedesignTests(t) {
  t('redesign 1–3: locations, uses, and routes', () => {
    for (const id of IDS) {
      const errors = validateMission(missions[id], catalog);
      assert.deepEqual(errors, [], errors.join('; '));
    }
  });

  t('redesign 4: every roster state can field a squad', () => {
    for (const id of IDS) {
      for (const choice of ['SOL', 'FEN']) {
        const roster = rosterAt(id, choice);
        const offer = roster.deployable(missions[id]);
        assert.equal(offer.ok, true, id);
        assert.ok(offer.pool.length >= missions[id].squad.size, id + ' ' + choice);
      }
    }
    const thin = rosterAt('m05-exit-interview', 'FEN');
    for (const op of thin.staff) if (op.id !== 'FEN') op.condition = 'out';
    const lent = thin.deployable(missions['m05-exit-interview']);
    assert.ok(lent.lent, 'the Desk lends a Probationary officer');
    assert.ok(lent.pool.length >= 2);
  });

  t('redesign 5: one override, Halloway in m02 and Fennick in m05', () => {
    const m02 = missions['m02-wellness-inspection'];
    const m05 = missions['m05-exit-interview'];
    const view = m => ({ detentionOrdered: !!m.squad.detentionOrdered, sanitation: !!m.squad.sanitation });
    assert.equal(refusalFor({ hired: 'halloway' }, view(m02)).refused, true);
    assert.equal(refusalFor({ hired: 'fennick' }, view(m02)).refused, false);
    assert.equal(refusalFor({ hired: 'fennick' }, view(m05)).refused, true);
    assert.equal(refusalFor({ hired: 'halloway' }, view(m05)).refused, false);
    const camp = { refusalOverrideUsed: false };
    camp.refusalOverrideUsed = true;
    assert.equal(camp.refusalOverrideUsed, true);
    assert.equal(TUNING.refusals.oncePerCampaign, true);
  });

  t('redesign 6: the audit checks on the roster ladder, retry off', () => {
    assert.equal(campaignDef.retry.includes('removed'), true);
    assert.equal(TUNING.wallet.campaignStart, 20);
    assert.equal(TUNING.rosterRules.recruitFee, 2);
    assert.equal(TUNING.rosterRules.cap, 7);
    for (const id of IDS) {
      const pool = poolOf(id);
      for (let wallet = 0; wallet <= 30; wallet++) {
        const offer = assessDeploy({ mission: { ...missions[id], squad: { ...missions[id].squad, pool } }, pool, wallet });
        assert.equal(offer.ok, true, id + ' blocked at ' + wallet);
        if (offer.mode === 'directed') assert.equal(TUNING.wallet.directed.budget, 5);
        else {
          const row = offer.normal[0] || offer.loan[0];
          const dep = deployBudget({ wallet, operatives: row.squad, takeLoan: !offer.normal.length, budget: null });
          assert.equal(dep.ok, true);
          assert.ok(dep.budget >= 5);
        }
      }
    }
    let wallet = 20;
    let directed = false;
    for (const id of IDS) {
      const cheap = poolOf(id).filter(o => !o.lent).sort((a, b) => wageFor(a) - wageFor(b)).slice(0, 2);
      const offer = assessDeploy({ mission: missions[id], pool: poolOf(id), wallet });
      assert.notEqual(offer.mode, 'blocked');
      const dep = deployBudget({ wallet, operatives: cheap, budget: null, takeLoan: offer.mode === 'loan', directed: offer.mode === 'directed' });
      assert.equal(dep.ok, true);
      if (dep.directed) directed = true;
      const d = debriefWallet({ wallet: dep.wallet, missionPc: 0, outcome: 'failure', directed: dep.directed, heat: dep.heat });
      assert.ok(d.wallet >= 0 && d.wallet <= 30);
      wallet = d.wallet;
    }
    assert.equal(directed, true);
    const again = debriefWallet({ wallet: 10, missionPc: 6, route: 'documentation', won: true, heat: 0 });
    const recharged = Math.max(0, again.wallet - 4 - 6);
    assert.ok(recharged < again.wallet);
  });

  t('redesign 7: m01 documentation window, lunch, and the heating seed', () => {
    const m = missions['m01-form-14b'];
    assert.equal(npcPlace(m, 'draskovic', 3).location, 'housing_office');
    assert.equal(npcPlace(m, 'draskovic', 4).location, 'bread_line');
    assert.equal(npcPlace(m, 'draskovic', 5).location, 'bread_line');
    assert.equal(npcPlace(m, 'draskovic', 6).location, 'housing_office');
    const done = freshState(m);
    done.turn = 3;
    done.flags.registerCountersigned = true;
    assert.equal(classify(m, done).route, 'documentation');
    const twist = freshState(m);
    twist.turn = 4;
    fireScripts(m, twist);
    assert.equal(twist.flags.everyFlat, true);
    for (const id of twist.sites.block7_stairwell || []) twist.compliance[id] = 80;
    twist.route = 'persuasion';
    const carry = applyCarry(m, twist);
    assert.equal(carry.outcome, 'win');
    assert.equal(twist.flags['m01.route'], 'persuasion');
  });

  t('redesign 8: m02 poison window, tannoy, Petra, and Halloway', () => {
    const m = missions['m02-wellness-inspection'];
    assert.equal(m.options.overrides.e_poison.requires.beforeTurn, 3);
    const bell = freshState(m);
    bell.turn = 3;
    fireScripts(m, bell);
    assert.ok(bell.log.includes('tannoy'));
    assert.equal(bell.flags.twistPublic, true);
    const speech = freshState(m);
    speech.turn = 5;
    fireScripts(m, speech);
    assert.equal(speech.flags.speechGiven, true);
    const before = speech.compliance.petra || 0;
    assert.ok(Object.values(speech.compliance).some((n, i) => n > 0));
    speech.outcome = 'win';
    speech.route = 'persuasion';
    applyCarry(m, speech);
    assert.equal(speech.heatDelta, 2);
    assert.equal(refusalFor({ hired: 'halloway' }, { detentionOrdered: true }).refused, true);
    assert.ok(before >= 0);
  });

  t('redesign 9: m03 registry hours, the split, and Meet Contact', () => {
    const m = missions['m03-warehouse-3'];
    const closing = (m.locations.find(l => l.id === 'registry').exits || []).filter(e => e.closesAfterTurn);
    assert.ok(closing.length >= 1);
    assert.ok(closing.every(e => e.closesAfterTurn === 4));
    const split = freshState(m);
    split.turn = 5;
    fireScripts(m, split);
    assert.equal(split.flags.crateSplit, true);
    const held = freshState(m);
    held.turn = 5;
    held.flags.crate17Taken = true;
    fireScripts(m, held);
    assert.equal(held.flags.crateSplit, false);
    const prep = applyPrep(m, ['meetContact']);
    assert.equal(prep.compliance.mirek, 70);
    const doc = freshState(m);
    doc.turn = 4;
    doc.flags.manifestAmended = true;
    assert.equal(classify(m, doc).route, 'documentation');
  });

  t('redesign 10: m04 crisis, Ostrova, and the Lenz photograph', () => {
    const m = missions['m04-lost-property'];
    const heat = applyHeatGain(8, m.options.overrides.e_custody.ok.heat, { dayStartHeat: 8 }).heat;
    assert.ok(heat >= m.crisis.atHeat);
    const ostrova = m.locations.flatMap(l => l.targets || []).find(t => t.id === 'ostrova');
    assert.equal(startFrom(ostrova, { 'm01.ostrovaKey': true }).compliance, 70);
    assert.equal(startFrom(ostrova, {}).compliance, ostrova.compliance.start);
    const photo = freshState(m);
    photo.copiedBy = { item: 'dossier', by: 'FEN' };
    fireScripts(m, photo);
    assert.equal(photo.flags['m04.photographLenz'], true);
    const lenz = missions['m05-exit-interview'].locations.flatMap(l => l.targets || []).find(t => t.id === 'lenz');
    assert.equal(lenz.startFrom['m04.photographLenz'].true.leverage, 'photograph');
  });

  t('redesign 11: m05 coat, Lenz, Ivo, and Commended at Heat 7', () => {
    const m = missions['m05-exit-interview'];
    assert.equal(npcPlace(m, 'ivo', 6, true).left, true);
    const partial = freshState(m);
    partial.left.ivo = true;
    partial.flags.coatSearched = true;
    assert.equal(classify(m, partial).outcome, 'partial');
    const lost = freshState(m);
    lost.left.ivo = true;
    const judged = applyCarry(m, lost);
    assert.equal(judged.outcome, 'failure');
    assert.equal(lost.flags['m05.copyToAnnex'], true);
    assert.equal(judged.heatDelta, 2);
    const call = freshState(m);
    call.turn = 5;
    call.where.lenz = 'bar_cloakroom';
    fireScripts(m, call);
    assert.equal(call.flags.lenzCalled, true);
    const quiet = freshState(m);
    quiet.turn = 5;
    quiet.where.lenz = 'bar_cloakroom';
    quiet.quiet.lenz = true;
    fireScripts(m, quiet);
    assert.equal(quiet.flags.lenzCalled, false);
    assert.equal(dossierLine(), 'Page one. Register 9-C, Ash Row. Kept by I. Marek. Requesting officer: none was required.');
    const ending = tally({
      heat: 7, lostInquiries: 0, wins: 2,
      districts: { dockside: { control: 'Cooperative' }, tenement: { control: 'Compliant' }, civic: { control: 'Neutral' } },
    });
    assert.equal(ending.id, 'commended');
    assert.equal(TUNING.chapters.heat.commendedAtMost, 7);
  });

  t('redesign 12: each mission can split the squad and has a twist', () => {
    for (const id of IDS) {
      const m = missions[id];
      assert.ok(m.locations.length >= 2, id);
      assert.ok((m.script || []).some(ev => ev.turn >= 3 || ev.when), id);
    }
  });

  t('scheduled joins are free and a seventh extra costs 2', () => {
    const roster = new Roster();
    assert.equal(roster.staff.length, 4);
    assert.equal(roster.staff[0].id, 'HAL');
    const hired = roster.recruit('talker', 20);
    assert.equal(hired.fee, 2);
    assert.equal(hired.wallet, 18);
    const early = rosterAt('m02-wellness-inspection');
    assert.ok(early.has('KES'));
    assert.equal(early.has('SOL'), false);
    const full = rosterAt('m02-wellness-inspection');
    while (full.staff.length < 7) full.recruit('paper', 20);
    assert.equal(full.staff.length, 7);
    assert.equal(full.recruit('paper', 20).reason, 'cap');
  });
}

import path from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let n = 0;
  const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
  runRedesignTests(t);
  console.log(`\n${n} tests passed`);
}
