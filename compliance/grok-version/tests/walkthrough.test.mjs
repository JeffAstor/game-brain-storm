/**
 * The designer's walkthroughs. Placeholders are empty. A supplied file is
 * replayed through the phase loop, and a refusal names the turn, the action and the state.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';
import { noteRemoval } from '../js/game/rules.js';
import { playWalkthrough, assertWalkthrough } from '../js/game/walkthrough.js';
import { prepareMission, freshState, applyCarry } from '../js/game/mission.js';
import { roleOptions } from '../js/game/optionInfo.js';
import { presentLadder, createLadder, heatingPending, answerHeating } from '../js/game/campaign.js';
import { breakdown } from '../js/ui/npcPanel.js';
import { officerLine } from '../js/game/narrative.js';
import { classifyOutcome } from '../js/game/metrics.js';
import { overrideBlock, spendOverride } from '../js/screens/squad.js';
import { recordMissionCarry } from '../js/screens/result.js';
import { play } from '../tools/walkthrough/play.mjs';
import { runs as m01 } from '../tools/walkthrough/m01.mjs';
import { runs as m02, LO as lo2 } from '../tools/walkthrough/m02.mjs';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const base = read('tests/fixtures/rules-board.json');
const catalog = read('missions/options.json');
const props = read('data/props.json').props;

export function runWalkthroughTests(t) {
  t('walkthrough placeholders carry no moves', () => {
    for (const id of ['m01', 'm02', 'm03', 'm04', 'm05']) {
      const spec = read('design/walkthroughs/' + id + '.json');
      assert.equal(spec.status, 'pending');
      assert.deepEqual(spec.turns, []);
      assert.deepEqual(spec.squad, []);
      const result = playWalkthrough(spec, { mission: base, catalog, props });
      assert.equal(result.pending, true);
      assert.equal(result.ok, true);
    }
  });

  t('a walkthrough the engine refuses names the turn, the action and the state', () => {
    const spec = {
      status: 'supplied',
      squad: ['A1', 'B2'],
      seed: 1,
      turns: [{ turn: 1, moves: [{ op: 'A1', to: [5, 5] }], plays: [] }],
    };
    const result = playWalkthrough(spec, { mission: base, catalog, props });
    assert.equal(result.ok, false);
    assert.equal(result.turn, 1);
    assert.deepEqual(result.action, { op: 'A1', to: [5, 5] });
    assert.equal(result.state.phase, 'movement');
    assert.equal(result.state.ops.A1.c, 5);
    assert.equal(result.state.ops.A1.r, 5);
    assert.throws(() => assertWalkthrough(result), /turn 1/);
  });

  t('a legal pass is replayed and the assignment stays open', () => {
    const spec = {
      status: 'supplied',
      squad: ['A1', 'B2'],
      seed: 1,
      expect: { result: null },
      turns: [{ turn: 1, moves: [], plays: [{ op: 'A1', option: 'pass' }, { op: 'B2', option: 'pass' }] }],
    };
    const result = playWalkthrough(spec, { mission: base, catalog, props });
    assert.equal(result.ok, true, result.detail);
    assert.equal(result.state.turn, 2);
    assert.equal(result.state.outcome, null);
  });

  t('the designer lines win on a seeded all-success run', () => {
    const line = (mid, runs, lo, name) => {
      const row = runs[name];
      return play(mid, { squad: row[0], plan: row[1], budget: 10, loadouts: row[2] || lo, force: 'success', seed: 1 });
    };
    const expectWin = (mid, runs, lo, name, turn, route) => {
      const r = line(mid, runs, lo, name);
      assert.equal(r.outcome && r.outcome.result, 'win', mid + ' ' + name + ' ' + (r.problems[0] || ''));
      assert.equal(r.outcome.route, route);
      if (turn) assert.equal(r.turn, turn);
    };
    expectWin('m01', m01, null, 'pressure', 4, 'pressure');
    expectWin('m01', m01, null, 'persuasion', 5, 'persuasion');
    expectWin('m01', m01, null, 'documentation', 6, 'documentation');
    expectWin('m02', m02, lo2, 'documentation', 4, 'documentation');
    expectWin('m02', m02, lo2, 'pressure', 3, 'pressure');
    expectWin('m02', m02, lo2, 'persuasion', 5, 'persuasion');
  });

  function openM02(squad) {
    const prepared = prepareMission(read('missions/m02-wellness-inspection.json'));
    const s = createState(SQ.buildMission(prepared, squad), catalog, 1, props);
    P.startMission(s);
    return s;
  }
  function stand(s, id, loc, c, r) {
    s.ops[id].location = loc;
    s.ops[id].c = c;
    s.ops[id].r = r;
  }
  function finish(s) {
    for (const id of s.opOrder) if (s.ops[id].targets.length && !s.ops[id].dir) R.lockDirective(s, id, 'pass');
    P.lockAndResolve(s);
  }

  t('Detain on Petra is 25% until her locker is searched, then 65%', () => {
    const s = openM02(['KES', 'TAM']);
    stand(s, 'KES', 'canteen', 3, 3);
    stand(s, 'TAM', 'locker_room', 1, 1);
    const plain = R.assessRisk(s, s.ops.KES, s.options.e_custody, s.targets.petra);
    assert.equal(plain.rung, 'veryHigh');
    assert.equal(Math.round(plain.chance * 100), 25);
    R.switchView(s, 'locker_room');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'TAM', 'x_search', 'petra_locker'), true, 'TAM can search the locker');
    s.ops.TAM.dir.chance = 1;
    finish(s);
    assert.ok(s.targets.petra.leverage > 0);
    const safer = R.assessRisk(s, s.ops.KES, s.options.e_custody, s.targets.petra);
    assert.equal(safer.rung, 'moderate');
    assert.equal(Math.round(safer.chance * 100), 65);
    if (!s.outcome) { P.runOpposition(s); P.nextTurn(s); }
    R.switchView(s, 'canteen');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'KES', 'e_custody', 'petra'), true);
    s.ops.KES.dir.chance = 1;
    finish(s);
    assert.equal(s.targets.petra.leverage, 0);
  });

  t('the hygiene report is not offered until the clipboard is searched', () => {
    const s = openM02(['SAR', 'TAM']);
    stand(s, 'SAR', 'kitchen', 2, 2);
    stand(s, 'TAM', 'kitchen', 1, 2);
    R.switchView(s, 'kitchen');
    P.endMovement(s);
    const before = R.menuOptions(s, s.ops.SAR, s.ops.SAR.targets.find(t => t.id === 'rusk') || { id: 'rusk', kind: 'clerk', adjacent: true });
    assert.equal(before.some(o => o.id === 'p_hygiene'), false);
    s.ops.SAR.c = 4; s.ops.SAR.r = 3;
    s.phase = 'movement';
    for (const id of s.opOrder) s.ops[id].dir = null;
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'SAR', 'x_search', 'clipboard'), true);
    s.ops.SAR.dir.chance = 1;
    finish(s);
    assert.ok(s.targets.rusk.leverage > 0);
    s.ops.SAR.c = 2; s.ops.SAR.r = 2;
    const after = R.menuOptions(s, s.ops.SAR, { id: 'rusk', kind: 'clerk', name: 'Bea Rusk', adjacent: true });
    assert.equal(after.some(o => o.id === 'p_hygiene'), true);
  });

  t('a failed Detain with budget 6 costs the filing fee and one Public Order', () => {
    const s = openM02(['KES', 'TAM']);
    s.pc = 6;
    const po = s.po;
    stand(s, 'KES', 'canteen', 3, 3);
    stand(s, 'TAM', 'canteen', 1, 4);
    R.switchView(s, 'canteen');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'KES', 'e_custody', 'petra'), true);
    s.ops.KES.dir.chance = 0;
    finish(s);
    assert.equal(s.pc, 4);
    assert.equal(s.po, po - 1);
  });

  t('reading the time clock puts Petra on file', () => {
    const s = openM02(['TAM', 'KES']);
    stand(s, 'TAM', 'loom_floor', 1, 3);
    stand(s, 'KES', 'loom_floor', 2, 3);
    R.switchView(s, 'loom_floor');
    P.endMovement(s);
    assert.equal(R.lockDirective(s, 'TAM', 'x_read', 'time_clock'), true);
    s.ops.TAM.dir.chance = 1;
    finish(s);
    assert.equal(s.intel.petra, true);
  });

  t('Carbon Copy is listed as playable on m01 and m02', () => {
    for (const file of ['m01-form-14b.json', 'm02-wellness-inspection.json']) {
      const mission = prepareMission(read('missions/' + file));
      const row = roleOptions(mission, catalog, 'talker', props).find(o => o.id === 'carbon_copy');
      assert.ok(row, file);
      assert.equal(row.usableHere, true, file);
    }
  });

  t('an operative in the stairwell stops the tenants meeting', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const blocked = createState(SQ.buildMission(prepared, ['HAL', 'SAR']), catalog, 1, props);
    P.startMission(blocked);
    blocked.ops.HAL.location = 'block7_stairwell';
    blocked.ops.SAR.location = 'block7_stairwell';
    blocked.turn = 6;
    R.applyScript(blocked);
    assert.equal(blocked.scriptDone.meeting, undefined);
    const clear = createState(SQ.buildMission(prepared, ['HAL', 'SAR']), catalog, 1, props);
    P.startMission(clear);
    clear.turn = 6;
    R.applyScript(clear);
    assert.equal(clear.scriptDone.meeting, true);
    assert.ok(clear.log.some(line => /meeting convenes/.test(line.text)));
  });

  t('a Persuasion win after the pens draws the Heating Schedule Query', () => {
    const mission = prepareMission(read('missions/m01-form-14b.json'));
    const st = freshState(mission, { everyFlat: true });
    for (const id of st.sites.block7_stairwell || []) st.compliance[id] = 80;
    applyCarry(mission, st);
    assert.equal(st.flags['protest.heating'], true);
    const camp = presentLadder(createLadder(read('data/campaigns.json').ladder));
    camp.flags = { 'protest.heating': true };
    camp.wallet = 20;
    assert.equal(heatingPending(camp), true);
    assert.equal(answerHeating(camp, true).paid, true);
    assert.equal(camp.wallet, 19);
    assert.equal(heatingPending(camp), false);
  });

  t('the speech gives Union +15 and the log names the Heat', () => {
    const s = openM02(['HAL', 'SAR']);
    const before = { petra: s.targets.petra.compliance, table_a: s.targets.table_a.compliance, vey: s.targets.vey.compliance };
    s.turn = 5;
    R.applyScript(s);
    assert.equal(s.targets.petra.compliance, before.petra + 15);
    assert.equal(s.targets.table_a.compliance, before.table_a + 15);
    assert.equal(s.targets.vey.compliance, before.vey + 15);
    assert.ok(s.log.some(line => line.text === 'The vote of thanks. The canteen applauds the Directorate. The bulletin will print it.'));
  });

  function beside(file, squad, opId, targetId) {
    const prepared = prepareMission(read('missions/' + file));
    const s = createState(SQ.buildMission(prepared, squad), catalog, 1, props);
    P.startMission(s);
    const t = s.targets[targetId];
    const op = s.ops[opId];
    op.location = t.location;
    let found = false;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      op.c = t.c + dc;
      op.r = t.r + dr;
      if (R.targetsFor(s, op).some(x => x.id === targetId && x.adjacent)) { found = true; break; }
    }
    P.endMovement(s);
    const tg = op.targets.find(x => x.id === targetId);
    return { s, yes: !!(found && tg && R.menuOptions(s, op, tg).some(o => o.id === 'p_alter')) };
  }

  t('Alter Paperwork is offered on groups, and a miss keeps the filing cost', () => {
    const cases = [
      ['m01-form-14b.json', ['SAR', 'TAM'], 'SAR', ['landing3', 'landing5'], ['vey', 'draskovic', 'ho_guard']],
      ['m02-wellness-inspection.json', ['SAR', 'TAM'], 'SAR', ['table_a', 'table_b'], ['vey', 'petra', 'rusk']],
    ];
    for (const [file, squad, op, yes, no] of cases) {
      for (const id of yes) assert.equal(beside(file, squad, op, id).yes, true, file + ' ' + id);
      for (const id of no) assert.equal(beside(file, squad, op, id).yes, false, file + ' ' + id);
    }
    const { s } = beside('m01-form-14b.json', ['SAR', 'TAM'], 'SAR', 'landing3');
    for (const k of Object.keys(s.mission.rules.successChance)) s.mission.rules.successChance[k] = 0;
    assert.equal(s.options.p_alter.pc, 1);
    assert.equal(s.options.p_alter.risk, 'moderate');
    const before = s.pc;
    assert.equal(R.lockDirective(s, 'SAR', 'p_alter', 'landing3'), true);
    assert.equal(s.pc, before - 1);
    const paid = s.pc, po = s.po;
    finish(s);
    assert.equal(s.pc, paid);
    assert.equal(s.po, po - 1);
  });

  t('Petra stays quiet at 50 and undermines table B by 7 at 49', () => {
    const quiet = openM02(['HAL', 'SAR']);
    stand(quiet, 'HAL', 'canteen', 4, 4);
    quiet.targets.petra.compliance = 50;
    const held = quiet.targets.table_b.compliance;
    R.runOppositionActors(quiet);
    assert.ok(quiet.log.some(line => /stays quiet/.test(line.text)));
    assert.equal(quiet.targets.table_b.compliance, held);
    const loud = openM02(['HAL', 'SAR']);
    stand(loud, 'HAL', 'canteen', 4, 4);
    loud.targets.petra.compliance = 49;
    const before = loud.targets.table_b.compliance;
    R.runOppositionActors(loud);
    assert.equal(loud.targets.table_b.compliance, before - 7);
  });

  t('the action breakdown names the failure line', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const s = createState(SQ.buildMission(prepared, ['HAL', 'SAR']), catalog, 1, props);
    const html = breakdown(s, s.ops.HAL, s.options.t_stipend, s.targets.draskovic).html;
    assert.ok(html.includes('If it fails: Public Order \u22121'));
    const blank = { ...s.options.t_stipend, bad: {} };
    assert.equal(breakdown(s, s.ops.HAL, blank, s.targets.draskovic).html.includes('If it fails'), false);
  });

  t('speech heat is listed for debrief and posted once', () => {
    const s = openM02(['HAL', 'SAR']);
    s.turn = 5;
    R.applyScript(s);
    const camp = presentLadder(createLadder(read('data/campaigns.json').ladder));
    const before = camp.heat;
    assert.ok(R.debriefHeatLines(s).some(line => line.includes('At debrief: Heat +2')));
    assert.equal(camp.heat, before);
    recordMissionCarry({ campaign: camp }, s);
    assert.equal(camp.heat, before + 2);
    recordMissionCarry({ campaign: camp }, s);
    assert.equal(camp.heat, before + 2);
  });

  t('the override block uses the narrative and costs 2 PC once', () => {
    const camp = { wallet: 20 };
    const open = overrideBlock(camp, 'HAL');
    assert.ok(open.includes('Detention has been ordered for Lind, P.'));
    assert.ok(open.includes('Left: 1.'));
    assert.ok(open.includes('Costs 2 PC'));
    assert.ok(open.includes('override-go'));
    assert.equal(spendOverride(camp).ok, true);
    const spent = overrideBlock(camp, 'HAL');
    assert.ok(spent.includes('The override has been used. It is not reissued.'));
    assert.equal(spent.includes('override-go'), false);
    assert.ok(spent.includes('minuted'));
    assert.equal(camp.wallet, 18);
    assert.equal(spendOverride(camp).ok, false);
    assert.equal(camp.wallet, 18);
  });

  t('hired officers have assign lines', () => {
    assert.equal(officerLine('HAL', 'assign'), "I'll attend. You only had to ask.");
    assert.equal(officerLine('KES', 'assign'), "Give me the address. I'll knock.");
    assert.equal(officerLine('HAL', 'success'), "They signed. I didn't have to raise my voice.");
    assert.equal(officerLine('KES', 'failure'), "I'll file it as unfinished.");
  });

  t('the time clock can be read on turn 1, and travel does not replace that read', () => {
    const s = openM02(['SAR', 'TAM']);
    stand(s, 'TAM', 'loom_floor', 0, 4);
    stand(s, 'SAR', 'loom_floor', 1, 5);
    P.endMovement(s);
    assert.ok(s.ops.TAM.targets.some(t => t.id === 'time_clock'));
    assert.equal(R.lockDirective(s, 'TAM', 'x_read', 'time_clock'), true);
    assert.equal(R.travelOperative(s, 'TAM', 'lf_to_kitchen'), false);
    assert.equal(s.ops.TAM.transit, 0);
    assert.equal(R.travelOperative(s, 'SAR', 'lf_to_kitchen'), true);
    s.ops.TAM.dir.chance = 1;
    finish(s);
    assert.equal(s.intel.petra, true);
    assert.equal(s.ops.SAR.transit > 0, true);
  });

  t('an ally on the flap approach can be passed, and Force the Door stays on-role for Weil', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const s = createState(SQ.buildMission(prepared, ['WEL', 'SAR']), catalog, 1, props);
    P.startMission(s);
    s.props.counter_flap.state = 'open';
    stand(s, 'WEL', 'housing_office', 2, 3);
    stand(s, 'SAR', 'housing_office', 1, 3);
    const reach = R.reachable(s, s.ops.SAR);
    assert.equal(reach.dist['2,3'], undefined);
    assert.ok(reach.dist['4,3'] !== undefined);
    assert.equal(R.moveOperative(s, 'SAR', 4, 3), true);
    assert.notEqual(s.ops.SAR.c + ',' + s.ops.SAR.r, '2,3');
    const door = createState(SQ.buildMission(prepared, ['WEL', 'SAR']), catalog, 1, props);
    P.startMission(door);
    stand(door, 'WEL', 'housing_office', 2, 3);
    P.endMovement(door);
    const flap = door.ops.WEL.targets.find(t => t.id === 'counter_flap');
    const force = R.menuOptions(door, door.ops.WEL, flap).find(o => o.id === 'e_force');
    assert.ok(force, 'Weil is offered Force the Door');
    assert.equal(!!force.crossRole, false);
    assert.equal(force.role, 'enforcer');
  });

  t('a target who has left is not offered', () => {
    const prepared = prepareMission(read('missions/m02-wellness-inspection.json'));
    const s = createState(SQ.buildMission(prepared, ['KES', 'TAM']), catalog, 1, props);
    s.ops.KES.location = 'canteen';
    s.ops.KES.c = 3;
    s.ops.KES.r = 3;
    s.ops.TAM.location = 'canteen';
    s.ops.TAM.c = 1;
    s.ops.TAM.r = 4;
    P.startMission(s);
    R.switchView(s, 'canteen');
    assert.equal(R.targetsFor(s, s.ops.KES).some(t => t.id === 'petra'), true);
    s.targets.petra.left = true;
    assert.equal(R.targetsFor(s, s.ops.KES).some(t => t.id === 'petra'), false);
  });

  t('a removal records its turn, so a beforeTurn win can see it', () => {
    const s = createState(SQ.buildMission(base, ['A1', 'B2']), catalog, 1, props);
    P.startMission(s);
    noteRemoval(s, s.targets.org);
    assert.equal(s.removedTurn.org, 1);
    assert.ok(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 5 }));
    assert.equal(R.conditionMet(s, { type: 'targetRemoved', target: 'org', beforeTurn: 1 }), null);
  });

  t('m02 clipboard Search and the hygiene Leverage gate must land together', () => {
    const raw = read('missions/m02-wellness-inspection.json');
    const clip = raw.locations.flatMap(l => l.props || []).find(p => p.id === 'clipboard');
    const hyg = raw.options.overrides.p_hygiene;
    assert.equal(clip.interact, 'storage', 'clipboard must be a Search target (part5); without this, leverage on Rusk cannot be gained');
    assert.equal(hyg && hyg.requires && hyg.requires.leverage, true, 'p_hygiene must require leverage (part5); without the clipboard Search this makes Documentation unwinnable');
    const prepared = prepareMission(raw);
    const s = createState(SQ.buildMission(prepared, ['SAR', 'TAM']), catalog, 1, props);
    s.ops.SAR.cards = ['p_counter', 'p_dup', 'p_hygiene', 'x_search'];
    s.ops.TAM.cards = ['s_observe', 's_copy', 'x_read', 'x_search'];
    s.ops.SAR.location = 'kitchen'; s.ops.SAR.c = 4; s.ops.SAR.r = 3;
    s.ops.TAM.location = 'kitchen'; s.ops.TAM.c = 3; s.ops.TAM.r = 2;
    P.startMission(s);
    s.mission.rules = { ...(s.mission.rules || {}), successChance: { veryLow: 1, low: 1, moderate: 1, high: 1, veryHigh: 1 } };
    P.endMovement(s);
    R.switchView(s, 'kitchen');
    s.ops.SAR.targets = R.targetsFor(s, s.ops.SAR);
    const clipT = s.ops.SAR.targets.find(t => t.id === 'clipboard');
    assert.ok(clipT, 'x_search must be offered on the clipboard');
    const clipMenu = R.menuOptions(s, s.ops.SAR, clipT).concat(R.basicOptions(s, s.ops.SAR, clipT)).map(o => o.id);
    assert.ok(clipMenu.includes('x_search'));
    const rusk = s.ops.SAR.targets.find(t => t.id === 'rusk') || (() => { s.ops.SAR.c = 3; s.ops.SAR.r = 1; s.ops.SAR.targets = R.targetsFor(s, s.ops.SAR); return s.ops.SAR.targets.find(t => t.id === 'rusk'); })();
    assert.ok(rusk, 'Rusk should be a target once adjacent');
    const before = R.menuOptions(s, s.ops.SAR, rusk).concat(R.basicOptions(s, s.ops.SAR, rusk)).map(o => o.id);
    assert.equal(before.includes('p_hygiene'), false, 'hygiene is not offered until the clipboard has been searched');
    assert.equal(!!s.targets.rusk.leverage, false);
    const locked = R.lockDirective(s, 'SAR', 'x_search', 'clipboard');
    assert.equal(locked, true);
    for (const id of s.opOrder) if (s.ops[id].targets && s.ops[id].targets.length && !s.ops[id].dir) R.lockDirective(s, id, 'pass');
    P.lockAndResolve(s);
    assert.ok(s.targets.rusk.leverage > 0);
    s.ops.SAR.c = 3; s.ops.SAR.r = 1;
    s.ops.SAR.targets = R.targetsFor(s, s.ops.SAR);
    const rusk2 = s.ops.SAR.targets.find(t => t.id === 'rusk');
    const after = R.menuOptions(s, s.ops.SAR, rusk2).concat(R.basicOptions(s, s.ops.SAR, rusk2)).map(o => o.id);
    assert.ok(after.includes('p_hygiene'), 'hygiene is offered once Requisition 7 is in hand');
  });

  t('m01 sealed archives are not Search targets; the H2 cabinet is', () => {
    const raw = read('missions/m01-form-14b.json');
    const prepared = prepareMission(raw);
    const s = createState(SQ.buildMission(prepared, ['SAR', 'WEL']), catalog, 1, props);
    s.ops.SAR.cards = ['p_counter', 'p_dup', 'p_sign', 'x_search', 'x_read'];
    s.ops.SAR.location = 'housing_office'; s.ops.SAR.c = 5; s.ops.SAR.r = 1;
    P.startMission(s);
    R.switchView(s, 'housing_office');
    s.ops.SAR.targets = R.targetsFor(s, s.ops.SAR);
    const ids = s.ops.SAR.targets.map(t => t.id);
    assert.ok(ids.includes('sealed_archives'), 'the north-wall cabinets are inspectable');
    const decoy = s.ops.SAR.targets.find(t => t.id === 'sealed_archives');
    const decoyMenu = R.menuOptions(s, s.ops.SAR, decoy).concat(R.basicOptions(s, s.ops.SAR, decoy)).map(o => o.id);
    assert.equal(decoyMenu.includes('x_search'), false, 'sealed archives are not a Search target');
    assert.ok(decoyMenu.includes('x_read'), 'they can be Read');
    s.ops.SAR.c = 6; s.ops.SAR.r = 1;
    s.ops.SAR.targets = R.targetsFor(s, s.ops.SAR);
    const cab = s.ops.SAR.targets.find(t => t.id === 'records_cab');
    assert.ok(cab, 'the H2 cabinet is a target from G2');
    const cabMenu = R.menuOptions(s, s.ops.SAR, cab).concat(R.basicOptions(s, s.ops.SAR, cab)).map(o => o.id);
    assert.ok(cabMenu.includes('x_search'));
  });

  t('m01 Documentation still wins by turn 8 after a missed Force on T1', () => {
    const miss = (s, T) => {
      if (T === 1) return [{ mv: 'WEL', to: [2, 3] }, { mv: 'SAR', to: [1, 4] }];
      return m01.documentation[1](s, T);
    };
    const r = play('m01', { squad: m01.documentation[0], plan: miss, budget: 10, loadouts: m01.documentation[2], force: 'success', seed: 1 });
    assert.equal(r.outcome && r.outcome.result, 'win', r.problems[0] || '');
    assert.equal(r.outcome.route, 'documentation');
    assert.ok(r.turn <= 8, 'won on turn ' + r.turn);
    assert.ok(r.turn <= 7, 'one miss should leave a spare turn, won on T' + r.turn);
  });

  t('a timeout is a partial only when a partial condition is met and the meters hold', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const open = () => {
      const s = createState(SQ.buildMission(prepared, ['SAR', 'WEL']), catalog, 1, props);
      P.startMission(s);
      s.turn = s.mission.turnLimit;
      s.pc = 4;
      s.po = 3;
      return s;
    };
    const met = open();
    for (const id of ['vey', 'landing3', 'landing5']) met.targets[id].compliance = 55;
    met.outcome = R.checkOutcome(met);
    assert.equal(met.outcome.partial, true);
    assert.equal(classifyOutcome(met), 'partial');
    assert.ok(met.outcome.reason.includes('short of 70%'));
    const missed = open();
    missed.outcome = R.checkOutcome(missed);
    assert.equal(!!missed.outcome.partial, false);
    assert.equal(classifyOutcome(missed), 'failure');
    assert.ok(/Friday passed/.test(missed.outcome.reason));
    const broke = open();
    for (const id of ['vey', 'landing3', 'landing5']) broke.targets[id].compliance = 55;
    broke.pc = 0;
    broke.outcome = R.checkOutcome(broke);
    assert.equal(classifyOutcome(broke), 'failure');
  });
}
