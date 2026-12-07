/**
 * Reads a mission and lays the start location out as the board the phases play.
 * Travel and the other boards stay on the mission object. One preparation, one board.
 */
import { TUNING } from '../data/tuning.js';
import { rosterAt } from './roster.js';
import { portraitFor } from './cast.js';
import { conditionMet, whenMet, classify, startFrom } from './conditions.js';
import { hookById } from './narrative.js';

const ROLE = {
  talker: { label: 'Liaison', title: 'Talker', portrait: 'assets/tokens/op-halloway.png', figure: 'assets/figures/talker.jpg', description: '' },
  paper: { label: 'Records', title: 'Paper', portrait: 'assets/tokens/op-solt.png', figure: 'assets/figures/paper.jpg', description: '' },
  scout: { label: 'Photographer', title: 'Scout', portrait: 'assets/tokens/op-fennick.png', figure: 'assets/figures/scout.jpg', description: '' },
  enforcer: { label: 'Visiting Officer', title: 'Enforcer', portrait: 'assets/tokens/op-kessler.png', figure: 'assets/figures/enforcer.jpg', description: '' },
};
const COLOR = { talker: '#7d9a3c', paper: '#b08d57', scout: '#3f7cc0', enforcer: '#c4584f' };

/** Board JPEG. `{mission}` is the m01–m05 prefix. The file is the painted board, not a token overlay. */
export function boardImage(mission, loc) {
  const raw = loc && loc.board && loc.board.image;
  if (!raw) return null;
  return String(raw).replaceAll('{mission}', String(mission.id || '').slice(0, 3));
}

function hasBoard(mission) {
  return !!(mission && mission.locations && mission.locations[0] && mission.locations[0].board);
}

export function eachNpc(mission) {
  const out = [];
  for (const loc of mission.locations || []) {
    for (const t of loc.targets || []) out.push({ ...t, location: loc.id, board: loc.board });
    for (const g of loc.guards || []) out.push({ ...g, kind: g.kind || 'guard', location: loc.id, board: loc.board });
  }
  return out;
}

export function eachProp(mission) {
  const out = [];
  for (const loc of mission.locations || []) for (const p of loc.props || []) out.push({ ...p, location: loc.id, board: loc.board });
  return out;
}

export function eachItem(mission) {
  const out = [];
  for (const loc of mission.locations || []) for (const it of loc.items || []) out.push({ ...it, location: loc.id });
  return out;
}

/** Structural checks from the redesign acceptance list. Returns error strings. */
export function validateMission(mission, catalog) {
  const errors = [];
  const locs = mission.locations || [];
  if (locs.length < 2 || locs.length > 4) errors.push(mission.id + ' has ' + locs.length + ' locations');
  const known = new Set((catalog && catalog.options || []).map(o => o.id));
  for (const id of (mission.options && mission.options.available) || []) {
    if (!known.has(id)) errors.push(mission.id + ' lists unknown option ' + id);
  }
  const itemIds = new Set(eachItem(mission).map(it => it.id));
  for (const ov of Object.values((mission.options && mission.options.overrides) || {})) {
    if (ov.creates) itemIds.add(ov.creates);
    if (ov.alsoCreates) itemIds.add(ov.alsoCreates);
  }
  for (const loc of locs) {
    const used = new Set();
    const occupants = [
      ...(loc.targets || []).map(t => ({ ...t, what: 'npc' })),
      ...(loc.guards || []).map(t => ({ ...t, what: 'guard' })),
      ...(loc.props || []).map(t => ({ ...t, what: 'prop' })),
    ];
    for (const ent of occupants) {
      const cell = ent.cell || (ent.schedule && ent.schedule[0] && ent.schedule[0].cell);
      if (!cell) { errors.push(loc.id + ' ' + (ent.id || ent.what) + ' has no cell'); continue; }
      if (!ent.cell) {
        const [c, r] = cell;
        if (c < 0 || r < 0 || c >= loc.board.cols || r >= loc.board.rows) errors.push(loc.id + ' ' + ent.id + ' arrives out of board');
        continue;
      }
      const [c, r] = ent.cell;
      if (c < 0 || r < 0 || c >= loc.board.cols || r >= loc.board.rows) errors.push(loc.id + ' ' + ent.id + ' out of board');
      const k = c + ',' + r;
      if (used.has(k)) errors.push(loc.id + ' overlap at ' + k);
      used.add(k);
    }
    for (const ex of loc.exits || []) {
      if (ex.cell) {
        const [c, r] = ex.cell;
        if (c < 0 || r < 0 || c >= loc.board.cols || r >= loc.board.rows) errors.push(loc.id + ' exit out of board');
      }
      if (ex.to && ex.to !== 'out' && ex.to !== 'exit') {
        const dest = locs.find(l => l.id === ex.to);
        if (!dest) errors.push(loc.id + ' exit to missing ' + ex.to);
        else if (!(dest.exits || []).some(back => back.to === loc.id)) errors.push('no return ' + loc.id + ' -> ' + ex.to);
      }
    }
    for (const p of loc.props || []) if (!p.use) errors.push(mission.id + ' prop ' + p.id + ' has no use');
    for (const it of loc.items || []) if (!it.use) errors.push(mission.id + ' item ' + it.id + ' has no use');
  }
  const routes = [];
  for (const w of mission.win || []) (w.type === 'anyOf' ? w.of : [w]).forEach(c => c.route && routes.push(c));
  const npcs = new Set(eachNpc(mission).map(n => n.id));
  for (const route of routes) {
    if (route.target && !npcs.has(route.target)) errors.push(mission.id + ' route ' + route.route + ' missing target ' + route.target);
    if (route.type === 'flag' && route.flag && !(mission.flags && route.flag in mission.flags) && !route.flag) errors.push('route flag');
    if (route.item && !itemIds.has(route.item)) errors.push(mission.id + ' route item ' + route.item);
  }
  for (const ov of Object.values((mission.options && mission.options.overrides) || {})) {
    const req = ov.requires || {};
    for (const key of ['carrying', 'carryingAlso']) if (req[key] && !itemIds.has(req[key])) errors.push(mission.id + ' requires missing item ' + req[key]);
    for (const id of req.carryingAny || []) if (!itemIds.has(id)) errors.push(mission.id + ' requires missing item ' + id);
  }
  return errors;
}

/** Apply turn scripts and condition scripts. Mutates state.flags and compliance. */
export function fireScripts(mission, state) {
  for (const ev of mission.script || []) {
    if (state.fired && state.fired[ev.id] && !ev.repeatEachTurn) continue;
    if (ev.turn != null && ev.turn !== state.turn) continue;
    if (ev.when && !whenMet(state, ev.when)) continue;
    if (ev.unless && whenMet(state, ev.unless)) continue;
    if (ev.unlessOperativeAt && state.operativeAt && state.operativeAt[ev.unlessOperativeAt]) continue;
    state.fired = state.fired || {};
    state.fired[ev.id] = true;
    if (ev.setFlag) state.flags[ev.setFlag] = true;
    for (const row of ev.compliance || []) {
      if (row.target) state.compliance[row.target] = (state.compliance[row.target] || 0) + row.delta;
      if (row.tag) {
        for (const npc of eachNpc(mission)) {
          if ((npc.tags || []).includes(row.tag)) state.compliance[npc.id] = (state.compliance[npc.id] || 0) + row.delta;
        }
      }
    }
    if (ev.leverageCarry) state.leverageCarry = ev.leverageCarry;
    if (ev.heat) state.heatDelta = (state.heatDelta || 0) + ev.heat;
    if (ev.alert && ev.alert.location) {
      state.alert = state.alert || {};
      state.alert[ev.alert.location] = (state.alert[ev.alert.location] || 0) + (ev.alert.delta || 1);
    }
    if (ev.allLocations) state.allLocations = ev.allLocations;
    if (ev.behaviourOff && state.behaviour) {
      const ids = Array.isArray(ev.behaviourOff) ? ev.behaviourOff : [ev.behaviourOff];
      for (const id of ids) state.behaviour[id] = null;
    }
    if (ev.influence && ev.influence.target) state.influenceDeltas = (state.influenceDeltas || []).concat(ev.influence);
    else if (ev.influence) state.influence = Object.assign(state.influence || {}, ev.influence);
    if (ev.propOff) state.propOff = (state.propOff || []).concat(ev.propOff);
    if (ev.showProp) state.showProp = (state.showProp || []).concat(ev.showProp);
    if (ev.publicOrder) state.po = (state.po || 0) + ev.publicOrder;
    if (ev.vision) state.vision = ev.vision;
    if (typeof ev.siteCompliance === 'number') state.siteDeltas = (state.siteDeltas || []).concat({ delta: ev.siteCompliance, exclude: ev.exclude || [], location: ev.location || null });
    if (ev.move) state.scriptMoves = (state.scriptMoves || []).concat(ev.move);
    if (ev.moves) state.scriptMoves = (state.scriptMoves || []).concat(ev.moves);
    if (typeof ev.leave === 'string') state.leaves = (state.leaves || []).concat({ id: ev.leave, unless: ev.unlessFlags || [], unlessCompliance: ev.unlessCompliance, flag: ev.flag, lose: ev.lose });
    if (typeof ev.depart === 'string') state.departs = (state.departs || []).concat(ev.depart);
    if (typeof ev.log === 'string') state.lines = (state.lines || []).concat(ev.log);
    state.log = state.log || [];
    state.compliance = state.compliance || {};
    state.log.push(ev.id);
  }
}

export function freshState(mission, flags = {}) {
  const compliance = {};
  const sites = {};
  const where = {};
  for (const npc of eachNpc(mission)) {
    const start = startFrom(npc, flags);
    compliance[npc.id] = start.compliance;
    sites[npc.location] = sites[npc.location] || [];
    if (npc.kind !== 'guard') sites[npc.location].push(npc.id);
    where[npc.id] = npc.location;
  }
  return {
    flags: { ...(mission.flags || {}), ...flags },
    compliance, sites, where, observed: {}, failedAt: {}, carried: {}, copied: {},
    removed: {}, left: {}, quiet: {}, operativeOn: {}, succeeded: {}, atExit: {},
    fired: {}, log: [], turn: 1, turnLimit: mission.turnLimit, pc: 6, penalties: 0, po: 4,
  };
}

/** Prep-day macros before the mission. Meet Contact and Cultivate Contact both raise Mirek when the data says so. */
export function applyPrep(mission, macros) {
  const compliance = {};
  for (const row of (mission.campaign && mission.campaign.prepEffects) || []) {
    if (!macros.includes(row.macro)) continue;
    const fx = row.effect || {};
    if (fx.target && fx.complianceStart != null) compliance[fx.target] = fx.complianceStart;
  }
  return { compliance };
}

export function dossierLine() {
  const page = hookById('T2');
  return (page && (page.text || page.fallback)) || '';
}

/**
 * Carry writes. Failure without the coat (m05) is data: outcome failure sets copyToAnnex and Heat +2.
 */
/** Success writes the route id and the operative's code. Partial and failure write none / to be assigned. */
export function carryDefaults(mission, { outcome, route, code }) {
  const prefix = String(mission.id || '').slice(0, 3);
  const success = outcome === 'win' || outcome === 'success';
  return {
    [`${prefix}.route`]: success ? route : 'none',
    [`${prefix}.box`]: success ? (code || '') : 'to be assigned',
  };
}

/** Recorded lasts for this mission only. */
export function expireRecorded(state) {
  if (state.flags) state.flags.recorded = false;
  state.recordedMission = null;
  return state;
}

export function applyCarry(mission, state) {
  const judged = classify(mission, state);
  state.outcome = judged.outcome;
  state.route = judged.route;
  const defaults = carryDefaults(mission, { outcome: judged.outcome, route: judged.route, code: state.boxCode });
  Object.assign(state.flags, defaults);
  const written = [];
  for (const row of (mission.carry && mission.carry.writes) || []) {
    if (row.when && !whenMet(state, row.when)) continue;
    if (row.flag) {
      const value = row.value === 'route' ? state.route : row.value === 'operativeWhoCompleted' ? state.box : true;
      state.flags[row.flag] = value;
      written.push(row.flag);
    }
    if (row.heat) state.heatDelta = (state.heatDelta || 0) + row.heat;
    if (row.seedProtest) state.flags['protest.' + row.seedProtest] = true;
    if (row.consequence) state.flags.consequences = (state.flags.consequences || []).concat(row.consequence);
    if (row.campaignFlag) state.flags[row.campaignFlag] = row.value != null ? row.value : true;
    if (row.bucket) state.flags['heat.' + row.bucket] = true;
  }
  return { ...judged, written, heatDelta: state.heatDelta || 0 };
}

/** The start location, laid out as the board the current engine already plays. */
function stripNwb(v) {
  if (typeof v === 'string') return v.replace(/\[NWB\]\s*/g, '');
  if (Array.isArray(v)) return v.map(stripNwb);
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, val] of Object.entries(v)) o[k] = stripNwb(val);
    return o;
  }
  return v;
}

export function prepareMission(mission) {
  if (!hasBoard(mission)) return mission;
  mission = stripNwb(structuredClone(mission));
  const startId = mission.squad.startLocation || mission.locations[0].id;
  const loc = mission.locations.find(l => l.id === startId) || mission.locations[0];
  const preview = rosterAt(mission.id);
  const pick = (preview.def.joins || []).find(j => j.choose && j.of);
  const roster = rosterAt(mission.id, pick && pick.of && pick.of[0]);
  const pool = roster.deployable(mission).pool.map(op => ({
    id: op.id, role: op.role, label: op.name, hired: op.hired || undefined, code: op.code, lines: op.lines,
    rank: op.rank || 0, condition: op.condition || 'fit', wage: op.wage, refused: !!op.refused, lent: !!op.lent,
    portrait: portraitFor(op.id), figure: 'assets/figures/' + op.role + '.jpg',
    location: loc.id,
    mp: 4, vision: 4, color: COLOR[op.role] || '#888',
  }));
  const blocked = new Set((loc.board.blocked || []).map(([c, r]) => c + ',' + r));
  const layout = [];
  for (let r = 0; r < loc.board.rows; r++) {
    let line = '';
    for (let c = 0; c < loc.board.cols; c++) line += blocked.has(c + ',' + r) ? '#' : '.';
    layout.push(line);
  }
  const targets = [];
  const props = [];
  const items = [];
  for (const L of mission.locations) {
    for (const t of [...(L.targets || []), ...(L.guards || [])]) {
      if (!t.cell) continue;
      targets.push({
        ...t, location: L.id,
        compliance: (t.compliance && t.compliance.start != null) ? t.compliance : { start: t.compliance | 0 },
        kind: t.kind || 'guard',
      });
    }
    for (const p of L.props || []) if (p.cell) props.push({ ...p, location: L.id });
    for (const it of L.items || []) items.push({ ...it, location: L.id });
  }
  const names = ['Secure', 'Stable', 'Tense', 'Disturbed', 'Critical', 'Collapse'];
  return {
    ...mission,
    description: mission.subtitle || mission.name,
    roles: ROLE,
    briefing: {
      location: loc.name,
      objective: (mission.win && mission.win[0] && mission.win[0].of && mission.win[0].of[0].text) || mission.name,
      text: [loc.purpose || ''],
      routes: [],
    },
    clock: {
      start: (mission.clock && mission.clock.start) || '09:00',
      minutesPerPhase: (mission.clock && (mission.clock.minutesPerTurn || mission.clock.minutesPerPhase)) || 10,
    },
    scales: {
      pc: { name: 'PC', label: 'PC', start: TUNING.wallet.minBudget, min: 0, max: TUNING.wallet.missionPcMax },
      publicOrder: { label: 'Public Order', start: 4, collapseLevel: 0, levels: names.map((name, i) => ({ level: names.length - 1 - i, name })), fromUnrest: true },
      compliance: { label: 'Compliance', max: 100 },
    },
    map: {
      size: { cols: loc.board.cols, rows: loc.board.rows },
      layout,
      legend: { '.': { id: 'floor', cost: 1, blocksSight: false }, '#': { id: 'wall', blocksMove: true, blocksSight: true } },
      edges: (loc.board.edges || []).map(e => ({ ...e })),
      image: boardImage(mission, loc),
    },
    targets,
    props,
    items,
    rules: mission.rules || {
      movementPoints: 4,
      allowOffRole: true,
      resolutionOrder: ['talker', 'paper', 'enforcer', 'scout'],
      successChance: { veryLow: 0.95, low: 0.85, moderate: 0.65, high: 0.45, veryHigh: 0.25 },
      resources: {},
    },
    squad: { ...mission.squad, pool, startCells: mission.squad.startCells || [[0, 0], [1, 0]] },
    location: loc.id,
    playLocations: mission.locations,
  };
}

const WHEN_KNOWN = new Set(['anyOf', 'allOf', 'observed', 'failedActionAt', 'flag', 'itemPicked', 'copied', 'copiedBy', 'item', 'targetAt', 'targetRemoved', 'targetQuiet', 'operativeOnProp', 'optionSucceeded', 'route', 'outcome', 'poisonUsed', 'deployed', 'propRead', 'value', 'type', 'text']);

function readWhen(when, reads) {
  if (!when || typeof when !== 'object') return;
  if (Array.isArray(when)) { when.forEach(w => readWhen(w, reads)); return; }
  if (when.anyOf) when.anyOf.forEach(w => readWhen(w, reads));
  if (when.allOf) when.allOf.forEach(w => readWhen(w, reads));
  if (typeof when.flag === 'string') reads.add(when.flag);
}

/** Every flag a mission reads must be declared and written somewhere in the campaign. */
export function auditFlags(missions, catalog, engineWrites = ['prefiled', 'refusalOverrideUsed']) {
  const writes = new Set(engineWrites);
  const declares = new Set(engineWrites);
  const reads = new Set();
  const cards = new Set();
  for (const m of missions) {
    for (const name of Object.keys(m.flags || {})) declares.add(name);
    for (const id of (m.options && m.options.available) || []) cards.add(id);
    for (const name of (m.campaign && m.campaign.reads) || []) reads.add(name);
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (typeof node.setFlag === 'string') writes.add(node.setFlag);
      if (Array.isArray(node.alsoSet)) node.alsoSet.forEach(flag => writes.add(flag));
      if (typeof node.setsFlag === 'string') writes.add(node.setsFlag);
      if (node.consequence) writes.add('consequences');
      if (typeof node.seedProtest === 'string') writes.add('protest.' + node.seedProtest);
      if (node.startFrom) Object.keys(node.startFrom).forEach(k => reads.add(k));
      if (node.type === 'flag' && node.flag) reads.add(node.flag);
      if (node.when) readWhen(node.when, reads);
      if (node.unless) readWhen(node.unless, reads);
      for (const [k, v] of Object.entries(node)) {
        if (k === 'writes' && Array.isArray(v)) {
          v.forEach(w => {
            if (w && w.flag) writes.add(w.flag);
            if (w && w.when) readWhen(w.when, reads);
            if (w && typeof w.seedProtest === 'string') writes.add('protest.' + w.seedProtest);
          });
        } else if (k !== 'flags') walk(v);
      }
    };
    walk(m);
  }
  for (const card of (catalog && catalog.options) || []) {
    if (!cards.has(card.id)) continue;
    const flag = card.ok && card.ok.setFlag;
    if (flag) writes.add(flag);
    writes.add('option.' + card.id);
    if (card.ok && card.ok.poison) writes.add('poisonUsed');
  }
  for (const name of writes) declares.add(name);
  const errors = [];
  for (const name of reads) {
    if (!declares.has(name) && !writes.has(name)) errors.push('undeclared ' + name);
    if (!writes.has(name)) errors.push('never written ' + name);
  }
  return errors;
}

export { conditionMet, classify };
