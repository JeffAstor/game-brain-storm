/**
 * Reads a redesign mission (schema 2) and checks it.
 * `asPlayable` is the bridge the current board still uses: the start location
 * becomes the one grid. Travel and the other boards stay on the mission object.
 */
import { TUNING } from '../data/tuning.js';
import { rosterAt } from './roster.js';
import { conditionMet, whenMet, classify, startFrom } from './conditions.js';

const ROLE = {
  talker: { label: 'Liaison', title: 'Talker', portrait: 'assets/portraits/op-halloway-portrait.png', description: '' },
  paper: { label: 'Records', title: 'Paper', portrait: 'assets/portraits/op-solt-portrait.png', description: '' },
  scout: { label: 'Photographer', title: 'Scout', portrait: 'assets/portraits/op-voss-portrait.png', description: '' },
  enforcer: { label: 'Visiting Officer', title: 'Enforcer', portrait: 'assets/portraits/npc-guard-portrait.png', description: '' },
};
const COLOR = { talker: '#7d9a3c', paper: '#b08d57', scout: '#3f7cc0', enforcer: '#c4584f' };

export function isRedesign(mission) {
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

export function dossierLine() { return TUNING.text.m00Page; }

/**
 * Carry writes. Failure without the coat (m05) is data: outcome failure sets copyToAnnex and Heat +2.
 */
export function applyCarry(mission, state) {
  const judged = classify(mission, state);
  state.outcome = judged.outcome;
  state.route = judged.route;
  const written = [];
  for (const row of (mission.carry && mission.carry.writes) || []) {
    if (row.when && !whenMet(state, row.when)) continue;
    if (row.flag) {
      const value = row.value === 'route' ? state.route : row.value === 'operativeWhoCompleted' ? state.box : true;
      state.flags[row.flag] = value;
      written.push(row.flag);
    }
    if (row.heat) state.heatDelta = (state.heatDelta || 0) + row.heat;
  }
  return { ...judged, written, heatDelta: state.heatDelta || 0 };
}

/** The start location, laid out as the board the current engine already plays. */
export function asPlayable(mission) {
  if (!isRedesign(mission)) return mission;
  const startId = mission.squad.startLocation || mission.locations[0].id;
  const loc = mission.locations.find(l => l.id === startId) || mission.locations[0];
  const roster = rosterAt(mission.id, 'SOL');
  const pool = roster.deployable(mission).pool.map(op => ({
    id: op.id, role: op.role, label: op.name, hired: op.hired || undefined,
    mp: 4, vision: 4, color: COLOR[op.role] || '#888',
  }));
  const blocked = new Set((loc.board.blocked || []).map(([c, r]) => c + ',' + r));
  const layout = [];
  for (let r = 0; r < loc.board.rows; r++) {
    let line = '';
    for (let c = 0; c < loc.board.cols; c++) line += blocked.has(c + ',' + r) ? '#' : '.';
    layout.push(line);
  }
  const targets = [...(loc.targets || []), ...(loc.guards || [])].map(t => ({
    ...t,
    compliance: (t.compliance && t.compliance.start != null) ? t.compliance : { start: t.compliance | 0 },
    kind: t.kind || 'guard',
  }));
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
    clock: { start: (mission.clock && mission.clock.start) || '09:00', minutesPerPhase: 10 },
    scales: {
      pc: { name: 'PC', label: 'PC', start: TUNING.wallet.minBudget, max: TUNING.wallet.missionPcMax },
      publicOrder: { label: 'Public Order', collapseLevel: 0, levels: names.map((name, level) => ({ level, name })), fromUnrest: true },
      compliance: { label: 'Compliance' },
    },
    map: {
      size: { cols: loc.board.cols, rows: loc.board.rows },
      layout,
      legend: { '.': { id: 'floor' }, '#': { id: 'wall', blocksMove: true, blocksSight: true } },
    },
    targets,
    props: (loc.props || []).map(p => ({ ...p, prop: p.prop })),
    items: loc.items || [],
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

export { conditionMet, classify };
