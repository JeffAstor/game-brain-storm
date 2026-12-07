/**
 * state.js — builds and owns the plain-data game state. No DOM.
 * Everything the rules need lives in this one object so it can be inspected,
 * logged, saved (later) and unit-tested.
 */
import { key } from './board.js';
import { TUNING } from '../data/tuning.js';
import { publicOrderStart } from './metrics.js';
import { prepareMission } from './mission.js';
import { portraitFor, tokenFor } from './cast.js';
import { startFrom } from './conditions.js';

const normResolve = v => {
  const x = String(v || 'm').toLowerCase();
  if (x === 'l' || x === 'low') return 'low';
  if (x === 'h' || x === 'high') return 'high';
  return 'medium';
};

/** Small seedable PRNG (mulberry32). The state stores the running seed so results are repeatable. */
export function nextRandom(state) {
  let t = (state.rngState = (state.rngState + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (state, a, b) => Math.round(a + nextRandom(state) * (b - a));

function parseClock(s) { const [h, m] = String(s || '09:00').split(':').map(Number); return h * 60 + (m || 0); }

/**
 * @param mission  parsed mission JSON
 * @param catalog  parsed missions/options.json
 * @param seed     integer seed (use the ?seed= URL parameter for repeatable runs)
 * @param propDefs data/props.json `props` (id -> definition); needed only when the mission places props
 */
/** Keep the base card's requires, ok and bad, then lay the mission's fields on top. A top-level target becomes requires.target. */
export function mergeCard(base, ov) {
  if (!ov || !Object.keys(ov).length) return { ...base };
  const out = { ...base, ...ov };
  for (const key of ['requires', 'ok', 'bad']) {
    if (ov[key] && base[key] && typeof ov[key] === 'object') out[key] = { ...base[key], ...ov[key] };
  }
  if (ov.target) out.requires = { ...(out.requires || {}), target: (out.requires && out.requires.target) || ov.target };
  return out;
}

export function createState(mission, catalog, seed, propDefs = {}) {
  mission = prepareMission(mission);
  // Option catalogue: only the ids the mission lists, with optional per-mission overrides merged on top.
  const options = {};
  const byId = Object.fromEntries(catalog.options.map(o => [o.id, o]));
  const available = (mission.options.available || []).slice();
  for (const op of (mission.squad && mission.squad.pool) || mission.operatives || []) {
    const hired = op.hired && TUNING.roster[op.hired];
    if (hired && hired.signature && byId[hired.signature] && !available.includes(hired.signature)) available.push(hired.signature);
  }
  for (const id of available) {
    if (!byId[id]) throw new Error('Mission lists unknown option id: ' + id);
    const opt = mergeCard(byId[id], (mission.options.overrides || {})[id] || {});
    if (!opt.offRole && TUNING.offRole.cards[id]) opt.offRole = TUNING.offRole.cards[id];
    options[id] = opt;
  }

  const unrest = mission.district && typeof mission.district === 'object' ? mission.district.unrest : null;
  const poStart = mission.scales.publicOrder.fromUnrest && unrest != null
    ? publicOrderStart(unrest)
    : (mission.scales.publicOrder.start ?? 4);

  const s = {
    mission, options, seed,
    rngState: seed | 0,
    turn: 1,
    phase: 'movement',            // movement | directive | resolution | opposition
    minutes: parseClock(mission.clock && mission.clock.start),
    pc: mission.scales.pc.start,
    po: poStart,
    alert: (mission.alert && mission.alert.start) || 0,
    heat: Math.max(mission.heatStart ?? mission.heat ?? 0, (mission.campaign && mission.campaign.heatStart && mission.campaign.heatStart.atLeast) || 0),
    view: (mission.squad && mission.squad.startLocation) || (mission.playLocations && mission.playLocations[0] && mission.playLocations[0].id) || mission.location || null,
    alertByLoc: Object.fromEntries((mission.playLocations || mission.locations || []).filter(l => l.board).map(l => [l.id, (l.alert && l.alert.start) || 0])),
    dayStartHeat: mission.heatStart ?? mission.heat ?? 0,
    heatGainedToday: 0,
    spotted: false,
    exposureHeat: false,
    scriptDone: {},
    smoothUsed: false,
    spareCopyUsed: false,
    exhausted: {},
    carbonOffer: null,
    poisonUsed: false,
    ops: {}, opOrder: [],
    targets: {}, targetOrder: [],
    intel: {},                    // targetId -> true (a Scout observation is on file)
    countersign: {}, presence: {}, assist: {}, // targetId -> true (supporting factors this turn)
    flags: Object.assign({ paperwork: false }, mission.flags || {}),
    props: {}, propOrder: [],     // placed props (doors, cabinets, desks, ...) with their current state
    items: {},                    // documents and other carried things: id -> { id, name, holder:{prop}|{op}, altered }
    resources: Object.assign({ lockpicks: 1 }, mission.rules.resources || {}),
    explored: {}, visible: {},
    log: [],
    outcome: null,                // null | { result:'win'|'lose', reason }
    lastResolution: [],           // outcome records from the latest Resolution (for the result pop-up)
    lastOpposition: [],           // events from the latest Opposition phase
    stats: { filed: 0, ok: 0, bad: 0, pcSpent: 0, poLowest: poStart, pcPenalties: 0 }
  };

  for (const o of mission.operatives) {
    s.ops[o.id] = {
      id: o.id, label: o.label, role: o.role, color: o.color,
      c: o.start[0], r: o.start[1], location: o.location || mission.location || null, transit: 0, transitTo: null, mp: o.mp, maxMp: o.mp, vision: o.vision,
      dir: null,                  // locked directive for this turn
      targets: [],                // valid targets computed when the Directive phase starts
      carry: [],                  // item ids this operative carries
      condition: o.condition || 'fit',
      offRoleCard: null,
      hired: o.hired || null,
      token: tokenFor(o.id),
      rank: o.rank || 0,
      wage: o.wage,
      trait: o.trait || null
    };
    s.opOrder.push(o.id);
  }
  for (const t of mission.targets) {
    s.targets[t.id] = {
      id: t.id, kind: t.kind, name: t.name, tag: t.tag || t.kind.slice(0, 3).toUpperCase(),
      c: t.cell[0], r: t.cell[1], location: t.location || null, known: !!t.known,
      compliance: t.compliance.start, removed: false, agitated: false,
      portrait: t.portrait || portraitFor(t.id),
      token: tokenFor(t.id),
      filePortrait: t.filePortrait || null,
      behaviour: t.behaviour || null, quietAt: t.quietAt ?? null, keyFor: t.keyFor || null,
      patrolStep: 0,
      resolve: normResolve(t.resolve),
      resolveRevealed: !!t.resolveRevealed,
      resolveHint: null,
      tagsRevealed: !!t.tagsRevealed,
      condition: t.condition || 'fit',
      tags: t.tags || [],
      leverage: t.leverage || 0,
      leverageName: t.leverageName || null,
      influence: t.influence || 0,
      fileNo: t.fileNo || null,
      startFrom: t.startFrom || null
    };
    s.targetOrder.push(t.id);
  }
  for (const p of mission.props || []) {
    const def = propDefs[p.prop];
    if (!def) throw new Error('Mission places unknown prop: ' + p.prop);
    s.props[p.id] = {
      id: p.id, prop: p.prop, name: p.name || def.name, c: p.cell[0], r: p.cell[1], location: p.location || null,
      interact: p.interact !== undefined ? p.interact : def.interact,
      blocksMove: p.blocksMove !== undefined ? p.blocksMove : def.blocksMove,
      blocksSight: p.blocksSight !== undefined ? p.blocksSight : def.blocksSight,
      appearsTurn: p.appearsTurn != null ? p.appearsTurn : null,
      state: p.state || def.defaultState || null,                            // doors: locked | closed | open
      holds: [],
      reveals: p.reveals || [],                                              // notice boards: whose movements they reveal
      setsFlag: p.setsFlag || null,
      dossier: p.dossier || null,
      sprite: p.sprite || null,
      overhang: !!p.overhang
    };
    s.propOrder.push(p.id);
  }
  for (const it of mission.items || []) {
    s.items[it.id] = {
      id: it.id, name: it.name, short: it.short || it.name, holder: { prop: it.in }, altered: false,
      leverageOn: it.leverageOn || null, leverage: it.leverage || 1, image: it.image || null,
    };
    if (s.props[it.in]) s.props[it.in].holds.push(it.id);
  }
  applyStart(s);
  return s;
}

/** Carry flags such as a photograph change how an NPC starts. */
export function applyStart(s) {
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    if (!t.startFrom) continue;
    const from = startFrom(t, s.flags);
    t.compliance = from.compliance;
    if (from.leverage) t.leverage = typeof from.leverage === 'number' ? from.leverage : 1;
    if (from.influence) t.influence = from.influence;
    if (from.behaviour) t.behaviour = from.behaviour;
  }
}

export const fmtTime = s => String(Math.floor(s.minutes / 60) % 24).padStart(2, '0') + ':' + String(s.minutes % 60).padStart(2, '0');

/** Add a dry line to the Mission Log (newest first). kind: '' | 'good' | 'bad'. */
export function logLine(s, text, kind = '') {
  s.log.unshift({ t: fmtTime(s), text, kind });
}

const onBoard = (ent, loc) => loc == null || !ent.location || ent.location === loc;
export const opAt = (s, c, r, loc = null) => s.opOrder.map(i => s.ops[i]).find(o => !o.transit && o.c === c && o.r === r && onBoard(o, loc)) || null;
export const targetAt = (s, c, r, loc = null) => s.targetOrder.map(i => s.targets[i]).find(t => !t.removed && t.c === c && t.r === r && onBoard(t, loc)) || null;
export const propAt = (s, c, r, loc = null) => s.propOrder.map(i => s.props[i]).find(p => p.c === c && p.r === r && onBoard(p, loc)) || null;
/** A prop stops movement when it is solid furniture, or a door that is still locked. Closed doors open as you walk through. */
export const propBlocksMove = (p, turn) => propIsPresent(p, turn) && (p.state ? p.state === 'locked' : !!p.blocksMove);
/** A prop stops sight when it is tall, or a door that is not open. `blocksSight: false` is honoured. */
export const propBlocksSight = (p, turn) => {
  if (!propIsPresent(p, turn)) return false;
  if (p.blocksSight === false) return false;
  return p.state ? p.state !== 'open' : !!p.blocksSight;
};
export const propIsPresent = (p, turn) => !!p && (p.appearsTurn == null || turn == null || turn >= p.appearsTurn);
export const isOccupied = (s, c, r, self) => {
  const loc = self && self.location;
  const o = opAt(s, c, r, loc);
  return (o && o !== self) || !!targetAt(s, c, r, loc) || propBlocksMove(propAt(s, c, r, loc), s.turn);
};
/** A target or a prop by id (directives can be filed at either). */
export const entityById = (s, id) => s.targets[id] || s.props[id] || null;
export const opByRole = (s, role) => s.opOrder.map(i => s.ops[i]).find(o => o.role === role) || null;
export const cellKey = key;
