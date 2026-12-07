// Run with:  node tests/rules.test.mjs   (needs node 18+, no dependencies)
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createState, propAt } from '../js/game/state.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';
import { describeOption, roleOptions, effectsOf, missionKinds } from '../js/game/optionInfo.js';
import { simulate, playOnce, playCampaign } from '../tools/simulate.mjs';
import { TUNING } from '../js/data/tuning.js';
import { heatEffects, heatBand, heatLabel, applyHeatGain, reduceHeat, wageFor, suggestedBudget, deployBudget, debriefWallet, canSlotOffRole, cardFrameFor, tileOverhangs, cardWindow, refusalFor, applyRefusalOverride, chapterEnding, worldMp, protestRider, assessDeploy, knownCardsPc, classifyOutcome } from '../js/game/metrics.js';
import { validateLoadout, extraSlotsFor } from '../js/game/loadout.js';
import { edgeBetween, edgeBlocksMove, edgeBlocksSight } from '../js/game/board.js';
import { propBlocksMove, propBlocksSight } from '../js/game/state.js';
import { eventsSpareTheLastRoute } from '../js/game/events.js';
import { createLadder, presentLadder, advanceDay, bindForced, dailyIncome, closeDay, travel, attendSite, lieLow, sickLeave, applyMissionResult, isDirected, patrolDistrict, currentSite, tally, drawPetition, settlePetition } from '../js/game/campaign.js';
import { prepareMission } from '../js/game/mission.js';
import { runRedesignTests } from './redesign.test.mjs';
import { runNarrativeTests } from './narrative.test.mjs';
import { runLiveTests } from './live.test.mjs';
import { runWalkthroughTests } from './walkthrough.test.mjs';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));
const load = f => read('missions/' + f);
const base = read('tests/fixtures/rules-board.json'), catalog = load('options.json'), PROPS = read('data/props.json').props;
const mission = SQ.buildMission(base, ['A1', 'B2']);
const fresh = (seed, m = mission) => { const s = createState(structuredClone(m), catalog, seed, PROPS); P.startMission(s); return s; };
const squad = (a, b, seed = 1) => fresh(seed, SQ.buildMission(base, [a, b]));
const at = (s, id, c, r) => { const o = s.ops[id]; o.c = c; o.r = r; R.computeVision(s); };   // test helper: place an operative
const ids = (s, op, tid) => { const t = op.targets.find(x => x.id === tid); return t ? R.optionsFor(s, op, t).map(o => o.id).sort() : []; };
let n = 0; const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };

function campOf(ids = ['m03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'], heat = 3) {
  const camp = presentLadder(createLadder({ missions: ids, startHeat: heat, daysBetween: 1 }));
  camp.days = 5;
  camp.dayMax = 5;
  camp.squad = [
    { id: 'HAL', role: 'talker', name: 'Dorian Halloway', condition: 'fit', exhausted: {}, acted: false },
    { id: 'KES', role: 'enforcer', name: 'Matthias Kessler', condition: 'fit', exhausted: {}, acted: false },
    { id: 'FEN', role: 'scout', name: 'Livia Fennick', condition: 'fit', exhausted: {}, acted: false },
  ];
  camp.where = 'civic';
  return camp;
}

/* ------------------------------------------------------------- data */

t('every mission listed in index.json loads and has required fields', () => {
  for (const f of load('index.json').missions) {
    const raw = load(f);
    const m = raw.locations ? raw : raw;
    if (raw.locations && raw.locations[0] && raw.locations[0].board) {
      assert.ok(raw.locations.length >= 2 && raw.locations.length <= 4, f);
      assert.equal(raw.squad.size, 2);
      for (const id of raw.options.available) assert.ok(catalog.options.some(o => o.id === id), 'unknown option ' + id);
      continue;
    }
    for (const k of ['id', 'name', 'description', 'turnLimit', 'briefing', 'scales', 'map', 'targets', 'options', 'win', 'lose']) assert.ok(m[k] !== undefined, f + ' missing ' + k);
    assert.equal(m.map.layout.length, m.map.size.rows);
    assert.ok(m.operatives || m.squad, f + ' needs operatives or squad');
    m.map.layout.forEach(row => assert.equal(row.length, m.map.size.cols));
    for (const id of m.options.available) assert.ok(catalog.options.some(o => o.id === id), 'unknown option ' + id);
    if (m.squad && Array.isArray(m.squad.pool)) for (const p of m.squad.pool) assert.ok(m.roles[p.role], 'pool role without roles entry: ' + p.role);
    for (const ch of m.map.layout.join('')) assert.ok(m.map.legend[ch], 'unknown legend char ' + ch);
    for (const p of m.props || []) { assert.ok(PROPS[p.prop], 'unknown prop ' + p.prop); assert.ok(PROPS[p.prop].sprite, 'prop without sprite ' + p.prop); }
    for (const it of m.items || []) assert.ok((m.props || []).some(p => p.id === it.in), 'item in unknown prop ' + it.in);
  }
});

t('props registry: generated from the 4 source sheets, every placed prop has its image on disk', () => {
  const srcIds = [];
  for (const f of ['compliance-props-block1.json', 'compliance-props-block2.json', 'compliance-props-block3-furniture.json', 'compliance-props-block4-electronics-outdoor-signage.json'])
    srcIds.push(...read('assets/props/source/' + f).assets.map(a => a.id));
  assert.equal(srcIds.length, 40);
  for (const id of srcIds) assert.ok(PROPS[id], 'source prop missing from the registry: ' + id);
  for (const p of Object.values(PROPS)) {
    for (const k of ['name', 'usage', 'blocksMove', 'blocksSight', 'interact', 'layer', 'source']) assert.ok(k in p, p.id + ' missing ' + k);
    if (p.sprite) assert.ok(existsSync(new URL(p.sprite, root)), 'missing sprite file ' + p.sprite);
  }
  assert.equal(PROPS.door_closed.interact, 'door'); assert.equal(PROPS.filing_cabinet.interact, 'cabinet');
});

t('art: role tokens, figures and NPC portraits exist', () => {
  for (const r of Object.values(base.roles)) for (const k of ['portrait', 'figure']) if (r[k]) assert.ok(existsSync(new URL(r[k], root)), r[k]);
  for (const tg of base.targets) if (tg.portrait) assert.ok(existsSync(new URL(tg.portrait, root)), tg.portrait);
});

/* ------------------------------------------------------------- movement, doors, sight */

t('movement: 4 MP, walls block, the entrance is the way into the hall', () => {
  const s = fresh(1), reach = R.reachable(s, s.ops.A1);
  assert.equal(reach.dist['6,4'], 2);              // entrance
  assert.equal(reach.dist['6,2'], 4);              // next to the clerk on turn 1
  assert.equal(reach.dist['5,4'], undefined);      // wall
  assert.equal(reach.dist['2,5'], 3);              // outside the archive back door
  assert.ok(Math.max(...Object.values(reach.dist)) <= 4);
});

t('moveOperative spends MP and rejects unreachable cells', () => {
  const s = fresh(1);
  assert.ok(R.moveOperative(s, 'A1', 6, 2));
  assert.equal(s.ops.A1.mp, 0);
  assert.equal(R.moveOperative(s, 'A1', 6, 3), false);
});

t('locked door blocks movement and sight; unlocked it does neither', () => {
  const s = fresh(1); at(s, 'A1', 2, 5);
  assert.equal(R.reachable(s, s.ops.A1).dist['2,3'], undefined);
  assert.ok(!s.visible['2,2']);
  s.props.d_arch.state = 'open'; R.computeVision(s);
  assert.equal(R.reachable(s, s.ops.A1).dist['2,3'], 2);
  assert.ok(s.visible['2,2']);
});

t('a closed (unlocked) door opens when an operative walks through it', () => {
  const s = fresh(1); s.targets.org.removed = true; at(s, 'A1', 7, 3);
  assert.equal(s.props.d_office.state, 'closed');
  assert.ok(R.moveOperative(s, 'A1', 9, 2));
  assert.equal(s.props.d_office.state, 'open');
});

t('furniture props block movement; NPC tokens do too', () => {
  const s = fresh(1); at(s, 'A1', 6, 2);
  const d = R.reachable(s, s.ops.A1).dist;
  assert.equal(d['5,1'], undefined);   // reception counter
  assert.equal(d['7,2'], undefined);   // organiser
  assert.equal(d['7,1'], undefined);   // corner boxed in by the clerk and the organiser
  assert.equal(d['5,2'], 1);
});

/* ------------------------------------------------------------- directives */

t('directive targets: NPCs need adjacency; the Talker next to clerk and organiser sees both', () => {
  const s = fresh(1); R.moveOperative(s, 'A1', 6, 2); P.endMovement(s);
  assert.deepEqual(s.ops.A1.targets.map(x => x.id).sort(), ['clerk', 'org']);
  const o = ids(s, s.ops.A1, 'clerk');
  assert.ok(o.includes('t_stipend') && o.includes('t_key') && !o.includes('e_custody'));
});

t('Scout range options at a distance; adjacent-only options are not offered', () => {
  const s = fresh(1); R.moveOperative(s, 'B2', 6, 4); P.endMovement(s);
  const tg = s.ops.B2.targets.find(x => x.id === 'clerk');
  assert.ok(tg && !tg.adjacent);
  assert.deepEqual(R.optionsFor(s, s.ops.B2, tg).map(o => o.id).sort(), ['s_observe', 's_radio']);
});

t('Lock charges PC; Lock needs every active operative decided', () => {
  const s = fresh(1); R.moveOperative(s, 'A1', 6, 2); R.moveOperative(s, 'B2', 6, 4); P.endMovement(s);
  assert.equal(P.canLock(s), false);
  assert.ok(R.lockDirective(s, 'A1', 't_stipend', 'clerk'));
  assert.equal(s.pc, 11);
  assert.equal(P.canLock(s), false);
  assert.ok(R.lockDirective(s, 'B2', 's_observe', 'clerk'));
  assert.ok(P.canLock(s));
});

t('same seed, same result; different seed can differ', () => {
  const play = seed => {
    const s = fresh(seed); R.moveOperative(s, 'A1', 6, 2); R.moveOperative(s, 'B2', 6, 4); P.endMovement(s);
    R.lockDirective(s, 'A1', 't_stipend', 'clerk'); R.lockDirective(s, 'B2', 's_observe', 'clerk'); P.lockAndResolve(s);
    return s.targets.clerk.compliance + '/' + s.pc + '/' + s.po;
  };
  assert.equal(play(7), play(7));
  const seen = new Set(); for (let i = 0; i < 40; i++) seen.add(play(i));
  assert.ok(seen.size > 1);
});

t('risk is weighted: Low succeeds more often than High', () => {
  const rate = risk => {
    let ok = 0;
    for (let i = 0; i < 2000; i++) {
      const s = fresh(i + 1); s.options.t_present.risk = risk;
      R.moveOperative(s, 'A1', 6, 2); P.endMovement(s);
      R.lockDirective(s, 'A1', 't_present', 'clerk'); P.lockAndResolve(s);
      if (s.ops.A1.dir.result === 'ok') ok++;
    }
    return ok / 2000;
  };
  const lo = rate('low'), hi = rate('high');
  assert.ok(lo > 0.8 && lo < 0.9, 'low ' + lo);
  assert.ok(hi > 0.4 && hi < 0.5, 'high ' + hi);
});

t('risk steps: support one step safer, being watched one step riskier, capped at both ends', () => {
  assert.equal(R.effectiveRisk('moderate', []), 'moderate');
  assert.equal(R.effectiveRisk('moderate', ['x']), 'low');
  assert.equal(R.effectiveRisk('low', [], true), 'moderate');
  assert.equal(R.effectiveRisk('high', [], true), 'high');
  assert.equal(R.effectiveRisk('low', ['x'], false), 'low');
  assert.equal(R.effectiveRisk('moderate', ['x'], true), 'moderate');
  const s = fresh(1); s.intel.clerk = true;
  assert.deepEqual(R.supportsFor(s, s.ops.A1, 'clerk'), ['Scout observation on file']);
});

t('countersigned custody paperwork supports the Enforcer', () => {
  const s = squad('D4', 'C3'); s.countersign.org = true;
  assert.equal(R.effectiveRisk('high', R.supportsFor(s, s.ops.D4, 'org')), 'moderate');
});

/* ------------------------------------------------------------- props: doors, cabinet, desk, radio, roster */

t('archive door: Scout picks, Enforcer forces, Talker asks for the key (clerk 50%+)', () => {
  let s = squad('B2', 'D4'); at(s, 'B2', 2, 5); at(s, 'D4', 3, 5); P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.B2, 'd_arch'), ['s_pick']);
  assert.deepEqual(s.ops.D4.targets.map(x => x.id), []);                  // not adjacent to the door
  s = squad('D4', 'B2'); at(s, 'D4', 2, 5); P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.D4, 'd_arch'), ['e_force']);
  s = fresh(1); R.moveOperative(s, 'A1', 6, 2); P.endMovement(s);
  assert.ok(ids(s, s.ops.A1, 'clerk').includes('t_key'));
  s = fresh(1); s.targets.clerk.compliance = 40; R.moveOperative(s, 'A1', 6, 2); P.endMovement(s);
  assert.ok(!ids(s, s.ops.A1, 'clerk').includes('t_key'));
  s = fresh(1); s.props.d_arch.state = 'open'; R.moveOperative(s, 'A1', 6, 2); P.endMovement(s);
  assert.ok(!ids(s, s.ops.A1, 'clerk').includes('t_key'));                 // nothing left to unlock
});

t('unlock: a successful pick opens the door and is reported in the outcome record', () => {
  for (let seed = 1; seed < 30; seed++) {
    const s = squad('B2', 'C3', seed); at(s, 'B2', 2, 5); s.intel.guard = true; P.endMovement(s);
    R.lockDirective(s, 'B2', 's_pick', 'd_arch'); P.lockAndResolve(s);
    const r = s.lastResolution[0];
    assert.equal(r.isProp, true); assert.equal(r.targetKind, 'door');
    assert.equal(s.props.d_arch.state, r.ok ? 'open' : 'locked');
    assert.equal(r.unlocked, r.ok ? 'Archive back door' : null);
    assert.equal(s.resources.lockpicks, 1);
  }
});

t('cabinet: search takes Register 9-C; it is carried and can be used by an adjacent Paper', () => {
  const s = squad('B2', 'C3', 3); s.props.d_arch.state = 'open';
  at(s, 'B2', 1, 2); at(s, 'C3', 2, 2); P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.B2, 'cab'), ['x_search']);
  assert.ok(!s.ops.C3.targets.some(x => x.id === 'rdesk'));                // nothing in hand yet: desk not offered
  s.ops.B2.dir = null;
  // force success for the test
  s.options.x_search = { ...s.options.x_search, risk: 'low' }; s.mission.rules.successChance.low = 1;
  R.lockDirective(s, 'B2', 'x_search', 'cab'); R.lockDirective(s, 'C3', 'pass'); P.lockAndResolve(s);
  assert.deepEqual(s.ops.B2.carry, ['register']);
  assert.deepEqual(s.props.cab.holds, []);
  assert.equal(s.lastResolution[0].picked, 'Register 9-C');
  assert.deepEqual(R.itemsAtHand(s, s.ops.C3), ['register']);               // via the adjacent Scout
  P.runOpposition(s); P.nextTurn(s); P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.C3, 'rdesk'), ['p_amend']);
});

t('documentation win: amending the register files the acknowledgement (any-of route)', () => {
  const s = squad('C3', 'B2'); s.props.d_arch.state = 'open';
  s.props.cab.holds = []; s.items.register.holder = { op: 'C3' }; s.ops.C3.carry = ['register'];
  at(s, 'C3', 2, 2); P.endMovement(s);
  s.mission.rules.successChance.moderate = 1;
  R.lockDirective(s, 'C3', 'p_amend', 'rdesk'); P.lockAndResolve(s);
  assert.equal(s.flags.registerFiled, true);
  assert.equal(s.items.register.altered, true);
  assert.equal(s.outcome.result, 'win'); assert.equal(s.outcome.route, 'documentation');
});

t('pressure: the radio order needs the organiser removed; both together win', () => {
  const s = squad('D4', 'B2'); s.props.d_office.state = 'open'; at(s, 'D4', 9, 2); P.endMovement(s);
  assert.equal(s.ops.D4.targets.length, 0);                                 // organiser still there: radio not offered
  s.targets.org.removed = true; s.phase = 'movement'; P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.D4, 'radio'), ['e_transmit']);
  s.flags.adminOrder = true;
  assert.equal(R.checkOutcome(s).route, 'pressure');
  s.targets.org.removed = false;
  assert.equal(R.checkOutcome(s), null);                                    // allOf: the flag alone is not enough
});

t('reading the duty roster puts an observation on the guard (no more covert penalty)', () => {
  const s = squad('C3', 'B2'); at(s, 'C3', 8, 5); P.endMovement(s);
  assert.deepEqual(ids(s, s.ops.C3, 'roster'), ['x_read']);
  s.mission.rules.successChance.low = 1;
  R.lockDirective(s, 'C3', 'x_read', 'roster'); R.lockDirective(s, 'B2', 'pass'); P.lockAndResolve(s);
  assert.equal(s.intel.guard, true);
  assert.deepEqual(s.lastResolution[0].intelOn, ['Street guard']);
});

t('guard watch: covert work in his sight is riskier unless observed or quiet', () => {
  const s = squad('B2', 'C3'); at(s, 'B2', 2, 5);
  assert.deepEqual(R.watchersOf(s, s.ops.B2).map(g => g.id), ['guard']);  // guard at (1,6), 2 squares away
  s.intel.guard = true; assert.equal(R.watchersOf(s, s.ops.B2).length, 0);
  s.intel.guard = false; s.targets.guard.compliance = 60; assert.equal(R.watchersOf(s, s.ops.B2).length, 0);
  s.targets.guard.compliance = 30; s.targets.guard.c = 9; s.targets.guard.r = 6; assert.equal(R.watchersOf(s, s.ops.B2).length, 0);
});

t('a directive that no longer applies at resolution is withdrawn and refunded', () => {
  const s = squad('B2', 'D4'); s.props.d_arch.state = 'open';
  at(s, 'B2', 1, 2); at(s, 'D4', 2, 2); P.endMovement(s);
  s.mission.rules.successChance.low = 1;
  s.ops.D4.targets.push({ id: 'cab', kind: 'cabinet', name: 'Archive filing cabinet', adjacent: true, prop: true }); // as if both could reach it
  R.lockDirective(s, 'B2', 'x_search', 'cab'); R.lockDirective(s, 'D4', 'x_search', 'cab');
  const pc = s.pc; P.lockAndResolve(s);
  assert.equal(s.lastResolution.length, 1);                                // Enforcer resolves first and takes the register
  assert.deepEqual(s.ops.D4.carry, ['register']);
  assert.equal(s.ops.B2.dir.result, 'void'); assert.equal(s.pc, pc);
});

/* ------------------------------------------------------------- opposition */

t('opposition: organiser lowers the clerk and may stir the residents; guard walks his beat', () => {
  const s = fresh(5); P.endMovement(s); P.lockAndResolve(s);
  const before = s.targets.clerk.compliance;
  const ev = P.runOpposition(s);
  assert.equal(s.targets.clerk.compliance, before - 9);
  assert.ok(ev.some(e => e.kind === 'undermine' && e.comp === -9));
  assert.deepEqual([s.targets.guard.c, s.targets.guard.r], [5, 6]);
  assert.equal(s.targets.grp.agitated, true);
});

t('opposition: a quiet or removed organiser does nothing; a calm group cannot be stirred', () => {
  let s = fresh(5); s.targets.org.compliance = 50; P.endMovement(s); P.lockAndResolve(s);
  let c = s.targets.clerk.compliance; P.runOpposition(s); assert.equal(s.targets.clerk.compliance, c);
  s = fresh(5); s.targets.org.removed = true; P.endMovement(s); P.lockAndResolve(s);
  c = s.targets.clerk.compliance; P.runOpposition(s); assert.equal(s.targets.clerk.compliance, c);
  for (let seed = 1; seed < 40; seed++) {
    s = fresh(seed); s.targets.grp.compliance = 60; P.endMovement(s); P.lockAndResolve(s);
    const po = s.po; P.runOpposition(s); assert.equal(s.po, po);
  }
});

t('opposition: the guard waits if his next waypoint is occupied', () => {
  const s = fresh(1); at(s, 'A1', 5, 6); P.endMovement(s); P.lockAndResolve(s); P.runOpposition(s);
  assert.deepEqual([s.targets.guard.c, s.targets.guard.r], [1, 6]);
});

t('opposition can end the mission (Public Order collapse)', () => {
  const s = fresh(2); s.po = 1; s.pc = 20;
  let lost = false;
  for (let seed = 1; seed < 60 && !lost; seed++) {
    const x = fresh(seed); x.po = 1; P.endMovement(x); P.lockAndResolve(x); P.runOpposition(x);
    if (x.po === 0) { assert.equal(x.outcome.result, 'lose'); lost = true; }
  }
  assert.ok(lost);
});

/* ------------------------------------------------------------- win / lose */

t('win conditions: anyOf reports which route; persuasion at compliance 100', () => {
  const s = fresh(1);
  assert.equal(R.checkOutcome(s), null);
  s.targets.clerk.compliance = 100;
  const o = R.checkOutcome(s);
  assert.equal(o.result, 'win'); assert.equal(o.route, 'persuasion'); assert.equal(o.routeName, 'Persuasion');
});

t('conditionMet: anyOf / allOf / flag / targetRemoved / targetCompliance', () => {
  const s = fresh(1);
  const all = { type: 'allOf', of: [{ type: 'flag', flag: 'x' }, { type: 'targetRemoved', target: 'org' }] };
  assert.equal(R.conditionMet(s, all), null);
  s.flags.x = true; assert.equal(R.conditionMet(s, all), null);
  s.targets.org.removed = true; assert.equal(R.conditionMet(s, all), all);
  const any = { type: 'anyOf', of: [{ type: 'targetCompliance', target: 'clerk', atLeast: 90, route: 'a' }, { type: 'flag', flag: 'x', route: 'b' }] };
  assert.equal(R.conditionMet(s, any).route, 'b');
  assert.throws(() => R.conditionMet(s, { type: 'nope' }));
});

t('lose: PC 0, Public Order collapse and turn limit (loseOnly skips the turn limit)', () => {
  let s = fresh(1); s.pc = 0; assert.equal(R.checkOutcome(s).result, 'lose');
  s = fresh(1); s.po = 0; assert.equal(R.checkOutcome(s).result, 'lose');
  s = fresh(1); assert.equal(R.checkOutcome(s), null);
  s.turn = 4; assert.equal(R.checkOutcome(s).result, 'lose');
  assert.equal(R.checkOutcome(s, { loseOnly: true }), null);
});

t('Public Order disturbance costs PC when crossing the threshold', () => {
  const s = fresh(1);
  R.changePO(s, -1, 'x'); R.changePO(s, -1, 'x'); // 4 -> 3 -> 2, lands on Disturbed: PC -3
  assert.equal(s.po, 2); assert.equal(s.pc, 9);
});

t('the 3 PC charge applies only when Public Order falls to Disturbed during the assignment', () => {
  const s = fresh(1);
  const start = s.pc;
  s.po = 2;                                                              // opened already Disturbed
  R.changePO(s, -1, 'x');                                                // 2 -> 1: no charge
  assert.equal(s.po, 1);
  assert.equal(s.pc, start);
  s.po = 3;
  R.changePO(s, -2, 'x');                                                // 3 -> 1: passed Disturbed, no charge
  assert.equal(s.po, 1);
  assert.equal(s.pc, start);
  s.po = 4;
  R.changePO(s, -2, 'x');                                                // 4 -> 2: lands on Disturbed
  assert.equal(s.po, 2);
  assert.equal(s.pc, start - 3);
  R.changePO(s, 1, 'x'); R.changePO(s, -1, 'x');                         // back up, then falls again
  assert.equal(s.po, 2);
  assert.equal(s.pc, start - 6);
});

t('Levy is the Watched income charge, and Interest is only the loan', () => {
  assert.equal(heatEffects(4).levy, -1);
  assert.equal(heatEffects(7).levyLabel, 'Levy · Watched');
  assert.equal(heatEffects(8).levy, -2);
  assert.equal(heatEffects(9).levyLabel, 'Levy · Referred');
  assert.equal(heatEffects(0).levy, 0);
  assert.equal(TUNING.wallet.loan.interestHeat, 2);
  assert.equal(TUNING.attendSite.button, 'Attend Site');
  assert.equal(TUNING.attendSite.verb, 'Deploy');
  assert.equal(TUNING.directedAssignment.term, 'Directed assignment');
  const g = read('data/glossary.json');
  for (const k of ['dho', 'classification', 'heat', 'heat.quiet', 'heat.watched', 'heat.referred', 'heat.inquiry', 'alert', 'alert.calm', 'alert.suspicious', 'alert.alarmed', 'attend.site', 'levy', 'interest', 'directed.assignment']) {
    assert.ok(g[k] && g[k].title && g[k].text, k);
  }
  assert.equal(g['alert.suspicious'].text, 'Guard vision +1. Covert actions +1 risk step.');
  assert.ok(g.interest.text.includes('+2 Heat'));
  assert.ok(!/forced deployment/i.test(g['heat.inquiry'].text));
});

t('fog: visible cells are explored and remembered', () => {
  const s = fresh(1);
  assert.ok(s.visible['5,5'] && s.explored['5,5']);
  assert.ok(!s.explored['1,2']);                                            // inside the locked archive
  const before = Object.keys(s.explored).length;
  R.moveOperative(s, 'A1', 6, 2);
  assert.ok(Object.keys(s.explored).length > before);
});

/* ------------------------------------------------------------- squad */

t('squad: pool has all four roles; the fixture takes 2 and requires no particular role', () => {
  assert.deepEqual(base.squad.pool.map(p => p.role).sort(), ['enforcer', 'paper', 'scout', 'talker']);
  assert.equal(base.squad.size, 2);
  assert.deepEqual(base.squad.required, []);
});

t('squad: toggle adds, removes, refuses when full; status tracks fullness', () => {
  let sel = [];
  sel = SQ.toggle(base, sel, 'C3'); sel = SQ.toggle(base, sel, 'A1');
  assert.deepEqual(sel, ['C3', 'A1']);
  assert.equal(SQ.squadStatus(base, sel).full, true);
  assert.equal(SQ.canToggle(base, sel, 'D4').ok, false);
  assert.deepEqual(SQ.toggle(base, sel, 'D4'), sel);
  sel = SQ.toggle(base, sel, 'C3');
  assert.deepEqual(sel, ['A1']);
  assert.equal(SQ.squadStatus(base, sel).valid, false);
});

t('squad: required roles reserve the last slot (when a mission asks for one)', () => {
  const m = { ...base, squad: { ...base.squad, required: ['talker'] } };
  const sel = SQ.toggle(m, [], 'B2');
  assert.equal(SQ.canToggle(m, sel, 'C3').ok, false);
  assert.match(SQ.canToggle(m, sel, 'C3').reason, /Talker/);
  assert.equal(SQ.canToggle(m, sel, 'A1').ok, true);
  assert.deepEqual(SQ.squadStatus(m, ['B2', 'C3']).missing, ['talker']);
});

t('squad: buildMission fills start cells in pick order and rejects bad squads', () => {
  const m = SQ.buildMission(base, ['D4', 'C3']);
  assert.deepEqual(m.operatives.map(o => [o.id, o.role, o.start.join(',')]), [['D4', 'enforcer', '5,5'], ['C3', 'paper', '7,5']]);
  assert.equal(base.operatives, undefined);
  assert.throws(() => SQ.buildMission(base, ['A1']));
  assert.throws(() => SQ.buildMission(base, ['A1', 'A1']));
  assert.throws(() => SQ.buildMission(base, ['A1', 'ZZ']));
});

t('every squad pair can start and play a full turn', () => {
  const pool = base.squad.pool.map(p => p.id);
  for (const a of pool) for (const b of pool) if (a !== b) {
    const s = squad(a, b); P.endMovement(s); P.lockAndResolve(s); P.runOpposition(s); P.nextTurn(s);
    assert.equal(s.turn, 2);
  }
});

/* ------------------------------------------------------------- option info (selection cards) */

t('optionInfo: risk, PC, base chance and effects come from the data', () => {
  const d = describeOption({ ...catalog.options.find(o => o.id === 't_stipend') }, base, PROPS);
  assert.equal(d.risk, 'moderate'); assert.equal(d.pc, 1); assert.equal(d.chance, 0.65);
  assert.deepEqual(d.onSuccess, ['+20\u201330% compliance']);
  assert.deepEqual(d.onFailure, ['Public Order \u22121']);
  assert.equal(d.usableHere, true);
  assert.deepEqual(effectsOf({ pc: 2, comp: [5, 5] }, base), ['+5% compliance', 'PC +2']);
  const amend = describeOption(catalog.options.find(o => o.id === 'p_amend'), base, PROPS);
  assert.ok(amend.onSuccess.includes('objective: Documentation route complete'));
  assert.ok(amend.needs.some(x => /Register 9-C in hand/.test(x)) && amend.covert);
  const tx = describeOption({ ...catalog.options.find(o => o.id === 'e_transmit'), ...base.options.overrides.e_transmit }, base, PROPS);
  assert.ok(tx.onSuccess.includes('objective: Pressure route (with the other step)'));
  assert.ok(tx.needs.includes('needs the Organiser removed first'));
});

t('optionInfo: prop kinds count as usable; site-only options stay greyed', () => {
  const k = missionKinds(base, PROPS);
  for (const x of ['clerk', 'organiser', 'group', 'guard', 'door', 'cabinet', 'desk', 'radio', 'notice']) assert.ok(k.has(x), x);
  const sc = Object.fromEntries(roleOptions(base, catalog, 'scout', PROPS).map(o => [o.id, o.usableHere]));
  assert.deepEqual(sc, { s_observe: true, s_entry: false, s_copy: true, s_radio: true, s_pick: true });
  const any = roleOptions(base, catalog, 'talker', PROPS, { includeAny: true }).filter(o => o.any).map(o => o.id);
  assert.deepEqual(any, ['x_search', 'x_read']);
});

/* ------------------------------------------------------------- records */

t('resolution returns one outcome record per filed directive with deltas', () => {
  const s = fresh(7); R.moveOperative(s, 'A1', 6, 2); R.moveOperative(s, 'B2', 6, 4); P.endMovement(s);
  R.lockDirective(s, 'A1', 't_stipend', 'clerk'); R.lockDirective(s, 'B2', 'pass'); P.lockAndResolve(s);
  assert.equal(s.lastResolution.length, 1);
  const r = s.lastResolution[0];
  assert.equal(r.opId, 'A1'); assert.equal(r.pcPaid, 1);
  assert.equal(r.compAfter - r.compBefore, r.comp);
  assert.equal(r.compAfter, s.targets.clerk.compliance);
  if (r.ok) assert.ok(r.comp >= 20 && r.comp <= 30); else assert.equal(r.po, -1);
});

t('records follow resolution order Talker, Paper, Enforcer, Scout', () => {
  const s = fresh(2, SQ.buildMission(base, ['B2', 'A1']));                // Scout picked first (5,5), Talker second (7,5)
  assert.ok(R.moveOperative(s, 'A1', 6, 2)); assert.ok(R.moveOperative(s, 'B2', 6, 4)); P.endMovement(s);
  for (const id of ['A1', 'B2']) { const op = s.ops[id]; if (op.targets.length) R.lockDirective(s, id, R.optionsFor(s, op, op.targets.find(x => x.id === 'clerk'))[0].id, 'clerk'); }
  P.lockAndResolve(s);
  const roles = s.lastResolution.map(r => r.role);
  assert.deepEqual(roles, ['talker', 'scout']);
});

/* ------------------------------------------------------------- routes card, glossary coverage, traces */

t('briefing routes: one per win branch, steps evaluate, final step matches the win branch', () => {
  const s = fresh(1), routes = base.briefing.routes, branches = base.win[0].of;
  assert.equal(base.win[0].type, 'anyOf');
  assert.deepEqual(routes.map(r => r.route), branches.map(b => b.route));
  for (const r of routes) {
    assert.ok(r.steps.length >= 1 && r.roles.length >= 1, r.route);
    for (const st of r.steps) assert.ok(!R.conditionMet(s, st.check), r.route + ': ' + st.label + ' already met at start');
    for (const role of [...r.roles, ...(r.helpers || [])]) assert.ok(base.roles[role], 'unknown role ' + role);
  }
  // documentation steps tick in order as the state changes
  const doc = routes.find(r => r.route === 'documentation').steps.map(x => x.check);
  s.props.d_arch.state = 'open';
  assert.deepEqual(doc.map(c => !!R.conditionMet(s, c)), [true, false, false]);
  s.props.cab.holds = []; s.items.register.holder = { op: 'A1' }; s.ops.A1.carry.push('register');
  assert.deepEqual(doc.map(c => !!R.conditionMet(s, c)), [true, true, false]);
  s.flags.registerFiled = true;
  assert.deepEqual(doc.map(c => !!R.conditionMet(s, c)), [true, true, true]);
});

t('glossary covers every prop kind, NPC kind and route used by the missions', () => {
  const g = read('data/glossary.json');
  for (const f of load('index.json').missions) {
    const m = load(f);
    const props = m.props || (m.locations || []).flatMap(l => l.props || []);
    const targets = m.targets || (m.locations || []).flatMap(l => [...(l.targets || []), ...(l.guards || [])]);
    for (const p of props) { const def = PROPS[p.prop]; assert.ok(def, 'prop ' + p.prop); const k = p.interact || def.interact; if (k) assert.ok(g['prop.' + k], 'glossary prop.' + k); }
    for (const tg of targets) if (['guard', 'organiser', 'group'].includes(tg.kind)) assert.ok(g['npc.' + tg.kind], 'glossary npc.' + tg.kind);
    for (const r of ((m.briefing && m.briefing.routes) || [])) assert.ok(g['route.' + r.route], 'glossary route.' + r.route);
  }
  for (const k of ['carry', 'covert', 'risk.watched', 'routes', 'npc.quiet', 'npc.removed', 'anyone']) assert.ok(g[k], 'glossary ' + k);
});

t('a sim turn-limit override leaves the mission file alone', () => {
  const raw = load('m01-form-14b.json');
  const prepared = prepareMission(raw);
  const r = playOnce(prepared, catalog, PROPS, ['HAL', 'SAR'], 'persuasion', 1, null, 1);
  assert.equal(raw.turnLimit, 8);
  assert.equal(prepared.turnLimit, 8);
  assert.equal(r.win, false);
  assert.ok(r.turn <= 1);
});

t('simulator trace replays to the same result (used by the browser check)', () => {
  const tr = [], r = playOnce(base, catalog, PROPS, ['B2', 'C3'], 'documentation', 1, tr);
  assert.ok(tr.length === r.turn && tr.every(x => Array.isArray(x.moves) && Array.isArray(x.dirs)));
  const s = fresh(1, SQ.buildMission(base, ['B2', 'C3']));
  for (const T of tr) {
    for (const [id, c, rr] of T.moves) assert.ok(R.moveOperative(s, id, c, rr), `move ${id} ${c},${rr}`);
    P.endMovement(s);
    for (const [id, opt, tg] of T.dirs) assert.ok(R.lockDirective(s, id, opt, tg));
    P.lockAndResolve(s); if (s.outcome) break;
    P.runOpposition(s); if (s.outcome) break; P.nextTurn(s);
  }
  assert.equal(s.outcome.result, r.win ? 'win' : 'lose');
  if (r.win) assert.equal(s.outcome.route, r.route);
});

/* ------------------------------------------------------------- balance (deterministic seeds) */

t('the shipped list is m01–m05 and the simulator default is m01', () => {
  const listed = load('index.json').missions;
  assert.equal(listed.some(f => f.includes('m00')), false);
  assert.ok(listed.includes('m01-form-14b.json'));
  const m01 = load('m01-form-14b.json');
  assert.equal(m01.campaign.deskOrder, true);
  assert.equal(m01.campaign.directed, undefined);
  const archive = load('m05-exit-interview.json').locations.find(l => l.id === 'ash_row_archive');
  assert.equal(archive.board.image, 'assets/maps/m05/ash_row_office.jpg');
  assert.equal(existsSync(new URL('assets/maps/m05/ash_row_office.jpg', root)), true);
});

/* ------------------------------------------------------------- phase 2 tuning, heat, wages, off-role */

t('tuning holds the ladder, wages and the penalty flag', () => {
  assert.deepEqual(TUNING.risk.ladder.map(r => r.chance), [0.95, 0.85, 0.65, 0.45, 0.25]);
  assert.equal(TUNING.risk.cap, 2);
  assert.equal(TUNING.wallet.pcPenaltiesGoneForGood, true);
  assert.equal(TUNING.wages.standard, 2);
  assert.equal(TUNING.roster.halloway.name, 'Dorian Halloway');
  assert.equal(TUNING.roster.halloway.role, 'talker');
  assert.equal(TUNING.roster.halloway.trait, 'smooth');
});

t('heat bands, Heat 7 warning-only, and the day guard', () => {
  assert.equal(heatBand(0).id, 'quiet');
  assert.equal(heatEffects(3).alertAtStart, 0);
  assert.equal(heatBand(4).id, 'watched');
  assert.equal(heatEffects(6).alertAtStart, 1);
  assert.equal(heatEffects(6).dailyPc, -1);
  assert.equal(heatEffects(6).passiveDecay, true);
  assert.equal(heatBand(7).id, 'watched');
  const seven = heatEffects(7);
  assert.equal(seven.warningOnly, false);
  assert.equal(seven.display, 'Watched');
  assert.equal(seven.alertAtStart, 1);
  assert.equal(seven.dailyPc, -1);
  assert.equal(heatEffects(8).display, 'Referred');
  assert.equal(heatEffects(8).name, 'Scrutinised');
  const eight = heatEffects(8);
  assert.equal(eight.band, 'scrutinised');
  assert.equal(eight.alertAtStart, 2);
  assert.equal(eight.dailyPc, -2);
  assert.equal(eight.passiveDecay, false);
  assert.equal(eight.warning, 'The Committee is convening');
  assert.equal(heatEffects(10).inquiry, true);
  const guarded = applyHeatGain(5, 8, { dayStartHeat: 5 });
  assert.ok(guarded.heat <= 9);
  const open = applyHeatGain(8, 3, { dayStartHeat: 8 });
  assert.equal(open.heat, 10);
  const capped = applyHeatGain(2, 9, { dayStartHeat: 2 });
  assert.ok(capped.gained <= TUNING.heat.dailyGainCap);
});

t('wages, the suggested budget and penalty PC gone for good', () => {
  assert.equal(wageFor({}), 2);
  assert.equal(wageFor({ hired: 'halloway' }), 4);
  assert.equal(wageFor({ hired: 'kessler', rank: 1 }), 6);
  assert.equal(wageFor({ hired: 'kessler', rank: 3 }), 6);
  assert.equal(suggestedBudget({ wallet: 20, wages: 4, cardsPc: 0 }), 6);
  assert.equal(suggestedBudget({ wallet: 11, wages: 8, cardsPc: 3 }), 5);
  assert.equal(suggestedBudget({ wallet: 10, wages: 12, cardsPc: 0 }), 5);
  const dep = deployBudget({ wallet: 20, operatives: [{}, {}], budget: null });
  assert.equal(dep.wages, 4);
  assert.equal(dep.budget, 6);
  assert.equal(dep.wallet, 10);
  const kept = debriefWallet({ wallet: 10, missionPc: 4, penalties: 3, won: false });
  assert.equal(kept.wallet, 14);
  assert.equal(kept.refundedPenalties, 0);
  TUNING.wallet.pcPenaltiesGoneForGood = false;
  const refunded = debriefWallet({ wallet: 10, missionPc: 4, penalties: 3, won: false });
  TUNING.wallet.pcPenaltiesGoneForGood = true;
  assert.equal(refunded.wallet, 17);
  assert.equal(refunded.refundedPenalties, 3);
});

t('off-role costs are per card, with a limit of one, and signatures stay put', () => {
  assert.equal(canSlotOffRole({ card: { id: 't_present', role: 'talker' }, operativeRole: 'scout' }).spec.riskSteps, 1);
  assert.equal(canSlotOffRole({ card: { id: 't_stipend', role: 'talker' }, operativeRole: 'paper' }).spec.pc, 1);
  assert.equal(canSlotOffRole({ card: { id: 'e_force', role: 'enforcer' }, operativeRole: 'scout' }).spec.riskSteps, 0);
  assert.equal(canSlotOffRole({ card: { id: 'p_amend', role: 'paper' }, operativeRole: 'talker' }).spec.riskSteps, 2);
  assert.equal(canSlotOffRole({ card: { id: 'poison', role: 'enforcer', offRole: TUNING.offRole.cards.poison }, operativeRole: 'talker' }).reason, 'locked');
  const sig = canSlotOffRole({ card: TUNING.cards.specimens.carbon_copy, operativeRole: 'paper' });
  assert.equal(sig.ok, false);
  assert.equal(sig.reason, 'signature');
  const first = canSlotOffRole({ card: { id: 's_radio', role: 'scout' }, operativeRole: 'talker' });
  assert.equal(first.ok, true);
  const second = canSlotOffRole({ card: { id: 's_copy', role: 'scout' }, operativeRole: 'talker', offRoleCardId: 's_radio' });
  assert.equal(second.reason, 'limit');
  assert.equal(canSlotOffRole({ card: { id: 't_present', role: 'talker' }, operativeRole: 'talker' }).offRole, false);
});

t('card frames, the art window, and tall tiles', () => {
  assert.equal(cardFrameFor(TUNING.cards.specimens.carbon_copy).endsWith('card_frame_exhaust_once_per_mission.png'), true);
  assert.equal(cardFrameFor(TUNING.cards.specimens.detain).endsWith('card_frame_exhaust_recharge3.png'), true);
  assert.equal(cardFrameFor({ use: 'single' }).endsWith('card_frame_single.png'), true);
  assert.deepEqual(cardWindow(), { x: 30, y: 96, w: 440, h: 330 });
  assert.equal(tileOverhangs(161), true);
  assert.equal(tileOverhangs(138), true);
  assert.equal(tileOverhangs(128), false);
});

t('m01: hidden Resolve is a range, Observe reveals it, Leverage shifts the roll', () => {
  const m01 = SQ.buildMission(read('tests/fixtures/m01-board.json'), ['A1', 'B2']);
  const s = fresh(1, m01);
  assert.equal(s.alert, 1);
  assert.equal(s.po, 4);
  assert.equal(s.targets.draskovic.resolve, 'high');
  assert.equal(s.targets.draskovic.resolveRevealed, false);
  const talker = s.ops.A1, dr = s.targets.draskovic;
  const present = s.options.t_present;
  const hidden = R.assessRisk(s, talker, present, dr);
  assert.ok(hidden.hidden);
  assert.ok(hidden.label.includes('-'));
  assert.ok(hidden.max > hidden.min);
  dr.resolveRevealed = true; dr.leverage = 1;
  const shown = R.assessRisk(s, talker, present, dr);
  assert.equal(shown.hidden, false);
  assert.equal(shown.leverage, true);
  assert.equal(shown.label.includes('-'), false);
  at(s, 'B2', 2, 2); P.endMovement(s);
  s.mission.rules.successChance.low = 1;
  assert.ok(R.lockDirective(s, 'B2', 's_observe', 'draskovic'));
  R.lockDirective(s, 'A1', 'pass');
  P.lockAndResolve(s);
  assert.equal(s.targets.draskovic.resolveRevealed, true);
});

t('Smooth swallows the first failed Talker card’s Alert, and Carbon Copy lists a tagged neighbour', () => {
  const m01 = SQ.buildMission(read('tests/fixtures/m01-board.json'), ['A1', 'C3']);
  const s = fresh(2, m01);
  s.ops.A1.trait = 'smooth';
  at(s, 'A1', 4, 2); at(s, 'C3', 6, 2); P.endMovement(s);
  for (const k of Object.keys(s.mission.rules.successChance)) s.mission.rules.successChance[k] = 0;
  R.lockDirective(s, 'A1', 't_present', 'ostrova');
  R.lockDirective(s, 'C3', 'pass');
  P.lockAndResolve(s);
  assert.equal(s.smoothUsed, true);
  assert.equal(s.alert, 1);
  s.targets.ostrova.tagsRevealed = true;
  s.targets.draskovic.tags = ['Housing'];
  s.targets.draskovic.c = 4; s.targets.draskovic.r = 2;
  const ids = R.carbonCopyCandidates(s, 'ostrova');
  assert.ok(ids.includes('draskovic'));
  assert.equal(R.carbonCopyRung('moderate', 0), 'low');
  assert.equal(TUNING.cards.specimens.carbon_copy.flavour, 'One for the file, one for the friend.');
  assert.equal(TUNING.cards.specimens.carbon_copy.pc, 0);
});

t('loadout shape, refusals, chapter endings and Heat labels', () => {
  const hal = { id: 'HAL', role: 'talker', hired: 'halloway' };
  assert.equal(validateLoadout(hal, ['t_stipend']).ok, false);
  assert.equal(validateLoadout(hal, ['t_stipend', 'e_custody']).ok, true);
  assert.equal(validateLoadout(hal, ['e_custody', 'e_poison']).reason, 'locked');
  assert.equal(validateLoadout(hal, ['s_radio', 's_copy']).reason, 'limit');
  const fen = { role: 'scout', hired: 'fennick' };
  assert.equal(worldMp(fen), 3);
  assert.equal(worldMp(hal), 2);
  const mission = { detentionOrdered: true, sanitation: true };
  assert.equal(refusalFor(hal, mission).refused, true);
  assert.equal(refusalFor(fen, { sanitation: true }).line.includes('sanitation'), true);
  assert.equal(refusalFor({ hired: 'kessler' }, mission).refused, false);
  const camp = {};
  const over = applyRefusalOverride(camp);
  assert.equal(over.ok, true);
  assert.equal(over.pc, 2);
  assert.equal(applyRefusalOverride(over.campaign).ok, false);
  assert.equal(chapterEnding({ quotaMet: true, heat: 7 }).id, 'commended');
  assert.equal(chapterEnding({ quotaMet: true, heat: 8 }).id, 'reassigned');
  assert.equal(chapterEnding({ quotaMet: false, heat: 7 }).id, 'reassigned');
  assert.equal(chapterEnding({ quotaMet: false, heat: 9 }).id, 'retired');
  assert.equal(chapterEnding({ quotaMet: true, heat: 3, lostInquiries: 2 }).id, 'retired');
  assert.equal(heatLabel(7), 'Watched');
  assert.equal(heatLabel(8), 'Referred');
  assert.equal(heatLabel(10), 'Inquiry');
  assert.equal(protestRider('heating', 5).major, true);
  assert.equal(protestRider('heating', 3).major, false);
});

t('Carbon Copy plays after a Talker success, and Exhaust recharges', () => {
  const m01 = SQ.buildMission(read('tests/fixtures/m01-board.json'), ['A1', 'C3']);
  const s = fresh(4, m01);
  s.ops.A1.cards = ['t_present', 't_reassure', 'carbon_copy'];
  s.targets.draskovic.tags = ['Housing'];
  s.targets.draskovic.c = 4; s.targets.draskovic.r = 2;
  at(s, 'A1', 4, 2); at(s, 'C3', 6, 2);
  P.endMovement(s);
  for (const k of Object.keys(s.mission.rules.successChance)) s.mission.rules.successChance[k] = 1;
  R.lockDirective(s, 'A1', 't_present', 'ostrova');
  R.lockDirective(s, 'C3', 'pass');
  P.lockAndResolve(s);
  assert.ok(s.carbonOffer);
  const played = R.playCarbonCopy(s, 'draskovic');
  assert.equal(played.success, true);
  assert.equal(s.exhausted.A1.carbon_copy, 99);
  assert.equal(R.playCarbonCopy(s).reason, 'none');
  s.options.t_present = { ...s.options.t_present, use: 'exhaust', recharge: 3 };
  s.carbonOffer = null;
  s.phase = 'movement';
  P.endMovement(s);
  for (const k of Object.keys(s.mission.rules.successChance)) s.mission.rules.successChance[k] = 1;
  R.lockDirective(s, 'A1', 't_present', 'ostrova');
  if (s.ops.C3.targets.length) R.lockDirective(s, 'C3', 'pass');
  P.lockAndResolve(s);
  assert.equal(s.exhausted.A1.t_present, 3);
  P.nextTurn(s);
  assert.equal(s.exhausted.A1.t_present, 2);
});

t('world map income, Levy, directed day and campaign carry-over', () => {
  const camp = campOf();
  assert.equal(camp.wallet, TUNING.wallet.campaignStart);
  assert.equal(camp.heat, 3);
  assert.equal(camp.districts.dockside.unrest, 3);
  assert.equal(camp.districts.civic.control, 'Cooperative');
  const quiet = dailyIncome(camp);
  assert.equal(quiet.allocation, 1);
  assert.equal(quiet.levy, 0);
  assert.equal(quiet.levyLabel, 'Levy · Quiet');
  assert.equal(quiet.net, 1);
  camp.heat = 7;
  assert.equal(dailyIncome(camp).levy, -1);
  assert.equal(dailyIncome(camp).levyLabel, 'Levy · Watched');
  camp.heat = 8;
  assert.equal(dailyIncome(camp).levy, -2);
  assert.equal(dailyIncome(camp).net, -1);
  camp.heat = 3;
  assert.equal(travel(camp, 'dockside').ok, true);
  assert.equal(camp.where, 'dockside');
  assert.equal(attendSite(camp).missionId, 'm03-warehouse-3');
  const freshCamp = campOf();
  bindForced(freshCamp, [{ id: 'm03-warehouse-3', forcedOn: { day: 4 } }]);
  freshCamp.day = 4;
  assert.equal(isDirected(freshCamp), true);
  assert.equal(closeDay(freshCamp).reason, 'directed');
  freshCamp.doneMissions.push('m03-warehouse-3');
  const closed = closeDay(freshCamp);
  assert.equal(closed.ok, true);
  assert.equal(freshCamp.day, 5);
  const carry = campOf();
  carry.squad[1].condition = 'hurt';
  sickLeave(carry);
  assert.equal(carry.squad[1].condition, 'fit');
  const again = campOf();
  travel(again, 'dockside');
  again.squad[0].condition = 'hurt';
  applyMissionResult(again, {
    missionId: 'm03-warehouse-3', won: true, route: 'pressure', po: 4, poStart: 4, heat: 4, alert: 1,
    operatives: [{ id: 'KES', condition: 'hurt', exhausted: { e_custody: 3 } }, { id: 'HAL', condition: 'fit', exhausted: {} }],
  });
  assert.equal(again.districts.dockside.control, 'Cooperative');
  assert.equal(again.squad.find(o => o.id === 'KES').condition, 'hurt');
  assert.equal(again.squad.find(o => o.id === 'KES').exhausted.e_custody, 3);
  assert.ok(again.doneMissions.includes('m03-warehouse-3'));
  const strike = campOf();
  closeDay(strike); closeDay(strike);
  assert.equal(strike.day, 3);
  assert.equal(strike.districts.dockside.unrest, 4);
  assert.equal(strike.flags.dockAlert, true);
  const held = campOf();
  travel(held, 'dockside');
  patrolDistrict(held);
  closeDay(held); closeDay(held);
  assert.equal(held.flags.dockAlert, undefined);
  lieLow(campOf());
});

t('m04 edge walls block movement and a closed door blocks until it is open', () => {
  const m04 = SQ.buildMission(read('tests/fixtures/m04-edges.json'), ['HAL', 'KES']);
  const s = fresh(1, m04);
  const wall = edgeBetween(s.mission.map, 3, 2, 4, 2);
  assert.equal(wall.kind, 'wall');
  assert.equal(edgeBlocksMove(wall), true);
  assert.equal(edgeBlocksSight(wall), true);
  at(s, 'HAL', 3, 2);
  const around = R.reachable(s, s.ops.HAL);
  assert.notEqual(around.dist['4,2'], 1);
  const door = edgeBetween(s.mission.map, 0, 3, 0, 2);
  assert.equal(door.kind, 'door');
  assert.equal(door.state === 'open' ? false : edgeBlocksMove(door), true);
  at(s, 'HAL', 0, 3);
  s.ops.HAL.mp = 4;
  assert.equal(R.moveOperative(s, 'HAL', 0, 2), false);
  door.state = 'open';
  assert.equal(edgeBlocksMove(door), false);
  assert.equal(edgeBlocksSight(door), false);
  assert.equal(R.moveOperative(s, 'HAL', 0, 2), true);
  assert.equal(eventsSpareTheLastRoute(m04.locationDeck), true);
});

t('glazed walls block movement and not sight; a prop flag is per prop', () => {
  const glass = { c: 5, r: 3, side: 'n', kind: 'wall', blocksSight: false, name: 'Glazed partition' };
  assert.equal(edgeBlocksMove(glass), true);
  assert.equal(edgeBlocksSight(glass), false);
  const taxi = { blocksMove: true, appearsTurn: 6 };
  assert.equal(propBlocksMove(taxi, 5), false);
  assert.equal(propBlocksMove(taxi, 6), true);
  assert.equal(propBlocksSight({ blocksMove: true, blocksSight: true }, 1), true);
  assert.equal(propBlocksSight({ blocksMove: true, blocksSight: false }, 1), false);
  assert.equal(extraSlotsFor({ role: 'paper', rank: 0 }), 2);
  assert.equal(extraSlotsFor({ id: 'SAR', role: 'paper', rank: 1 }), 2);
  assert.equal(extraSlotsFor({ id: 'SAR', role: 'paper', rank: 2 }), 3);
  assert.equal(extraSlotsFor({ role: 'paper', rank: 1 }), 3);
  assert.equal(extraSlotsFor({ hired: 'halloway', rank: 1, establishedPick: 'slot' }), 3);
  const camp = campOf();
  camp.dayStartHeat = 0;
  camp.heatGainedToday = 0;
  camp.districts.civic.unrest = 3;
  drawPetition(camp);
  assert.equal(camp.petition.pending, true);
  assert.equal(settlePetition(camp, true), 0);
  camp.petition = null;
  camp.districts.civic.unrest = 5;
  drawPetition(camp);
  assert.equal(camp.petition.major, true);
  assert.ok(camp.heat >= 1);
});

t('Old Debts can refuse Kessler, and the m03–m05 save carries consequences', () => {
  let refused = 0, acted = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const m05 = SQ.buildMission(read('tests/fixtures/m05-board.json'), ['HAL', 'KES']);
    const s = fresh(seed, m05);
    at(s, 'KES', 4, 3);
    P.endMovement(s);
    const ok = R.lockDirective(s, 'KES', 'e_custody', 'ivo');
    if (s.flags.kesslerRefusesIvo) refused++;
    else if (ok) acted++;
  }
  assert.ok(refused > 0 && acted > 0);
  const camp = campOf();
  travel(camp, 'dockside');
  assert.equal(currentSite(camp).missionId, 'm03-warehouse-3');
  applyMissionResult(camp, { missionId: 'm03-warehouse-3', won: true, route: 'pressure', po: 4, poStart: 4, heat: 3, alert: 1, detained: true, operatives: [] });
  assert.equal(currentSite(camp).missionId, 'm04-lost-property');
  applyMissionResult(camp, { missionId: 'm04-lost-property', won: true, route: 'pressure', po: 4, poStart: 4, heat: 6, alert: 2, journalistDetained: true, operatives: [{ id: 'KES', condition: 'hurt', exhausted: { e_custody: 2 } }] });
  assert.ok(camp.consequences.some(c => c.id === 'press'));
  assert.equal(camp.squad.find(o => o.id === 'KES').condition, 'hurt');
  travel(camp, 'civic');
  assert.equal(currentSite(camp).missionId, 'm05-exit-interview');
  applyMissionResult(camp, { missionId: 'm05-exit-interview', won: true, route: 'persuasion', po: 5, poStart: 5, heat: 4, alert: 1, operatives: [{ id: 'KES', condition: 'fit', exhausted: {} }] });
  assert.equal(camp.done, true);
  assert.ok(camp.ending && camp.ending.id);
});

t('a redesign mission opens on its start location', () => {
  for (const f of ['m01-form-14b.json', 'm02-wellness-inspection.json', 'm03-warehouse-3.json', 'm04-lost-property.json', 'm05-exit-interview.json']) {
    const m = prepareMission(load(f));
    const ids = m.squad.pool.slice(0, 2).map(p => p.id);
    const s = fresh(1, SQ.buildMission(m, ids));
    assert.equal(s.turn, 1);
    assert.equal(s.opOrder.length, 2);
  }
});

t('final UI-gap art is on disk', () => {
  for (const f of ['portraits/op-solt-portrait.png', 'portraits/op-voss-portrait.png', 'tokens/op-solt.png', 'tokens/op-voss.png', 'cards/card_back_site_deck.png', 'cards/card_art_tea_ration_revised.png', 'cards/card_art_a_favour_outstanding.png']) {
    assert.ok(existsSync(new URL('assets/' + f, root)), f);
  }
});

t('chapter tally uses the quota and the Heat band separately', () => {
  const camp = campOf();
  camp.heat = 7;
  camp.districts.dockside.control = 'Cooperative';
  camp.districts.tenement.control = 'Compliant';
  assert.equal(tally(camp).id, 'commended');
  camp.heat = 8;
  assert.equal(tally(camp).id, 'reassigned');
  camp.lostInquiries = 2;
  assert.equal(tally(camp).id, 'retired');
});

runRedesignTests(t);
runNarrativeTests(t);
runLiveTests(t);
runWalkthroughTests(t);

console.log(`\n${n} tests passed`);
