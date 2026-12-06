/**
 * rules.js — the game rules from the design document, as pure functions over the state.
 * Sections referenced: 1 (core rules), 2 (roles), 3 (directive system), 4 (meters), 7 (fog).
 * No DOM access here, so these can be tested from node (see tests/rules.test.mjs).
 */
import { key, inBounds, cellDef, enterCost, isAdjacent, manhattan, hasLineOfSight } from './board.js';
import { isOccupied, opByRole, nextRandom, randInt, logLine } from './state.js';

const RISK_ORDER = ['low', 'moderate', 'high'];

/* ------------------------------------------------------------------ movement */

/**
 * Cells an operative can reach this phase (design doc 1: orthogonal, cost per cell, unused MP lost).
 * Dijkstra over the grid. Cells holding another operative/target and impassable cells are blocked.
 * @returns {{dist:Object<string,number>, prev:Object<string,string>}}
 */
export function reachable(s, op) {
  const map = s.mission.map, dist = {}, prev = {};
  const open = [{ c: op.c, r: op.r, d: 0 }];
  dist[key(op.c, op.r)] = 0;
  while (open.length) {
    open.sort((a, b) => a.d - b.d);
    const cur = open.shift();
    if (cur.d > dist[key(cur.c, cur.r)]) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = cur.c + dc, nr = cur.r + dr;
      const cost = enterCost(map, nc, nr);
      if (cost === Infinity || isOccupied(s, nc, nr, op)) continue;
      const nd = cur.d + cost;
      if (nd > op.mp) continue;
      const k = key(nc, nr);
      if (dist[k] === undefined || nd < dist[k]) { dist[k] = nd; prev[k] = key(cur.c, cur.r); open.push({ c: nc, r: nr, d: nd }); }
    }
  }
  return { dist, prev };
}

/** Path (list of {c,r}, excluding the start) from the result of reachable(). */
export function pathTo(reach, op, c, r) {
  const path = [];
  let k = key(c, r);
  while (k && k !== key(op.c, op.r)) { const [pc, pr] = k.split(',').map(Number); path.unshift({ c: pc, r: pr }); k = reach.prev[k]; }
  return path;
}

/** Move an operative to a reachable cell and spend the MP. Returns false when illegal. */
export function moveOperative(s, opId, c, r) {
  const op = s.ops[opId];
  if (s.phase !== 'movement' || !op) return false;
  const reach = reachable(s, op), cost = reach.dist[key(c, r)];
  if (cost === undefined || cost === 0) return false;
  op.c = c; op.r = r; op.mp -= cost;
  computeVision(s);
  return true;
}

/* ----------------------------------------------------------------------- fog */

/** Recompute which cells are visible now; seen cells are remembered (doc section 7). */
export function computeVision(s) {
  const map = s.mission.map;
  s.visible = {};
  for (const id of s.opOrder) {
    const o = s.ops[id], v = o.vision;
    for (let r = o.r - v; r <= o.r + v; r++) for (let c = o.c - v; c <= o.c + v; c++) {
      if (!inBounds(map, c, r)) continue;
      if ((c - o.c) ** 2 + (r - o.r) ** 2 > v * v + 1) continue;
      if (hasLineOfSight(map, o.c, o.r, c, r)) { s.visible[key(c, r)] = true; s.explored[key(c, r)] = true; }
    }
  }
}

export function revealArea(s, c0, r0, rad) {
  const map = s.mission.map;
  for (let r = r0 - rad; r <= r0 + rad; r++) for (let c = c0 - rad; c <= c0 + rad; c++) if (inBounds(map, c, r)) s.explored[key(c, r)] = true;
}

/** Initial exploration from mission.fog. */
export function initFog(s) {
  const fog = s.mission.fog || { enabled: false };
  const map = s.mission.map;
  if (!fog.enabled || fog.initiallyExplored === 'all') {
    for (let r = 0; r < map.size.rows; r++) for (let c = 0; c < map.size.cols; c++) s.explored[key(c, r)] = true;
  }
  computeVision(s);
}

/* --------------------------------------------------------------- directives */

/** Valid targets for an operative: adjacent ones, plus visible ones within 5 cells for the Scout (doc 2). */
export function targetsFor(s, op) {
  const map = s.mission.map, list = [];
  for (const id of s.targetOrder) {
    const t = s.targets[id];
    if (t.removed) continue;
    const adj = isAdjacent(op, t);
    const far = op.role === 'scout' && !adj && manhattan(op, t) <= 5 && hasLineOfSight(map, op.c, op.r, t.c, t.r);
    if (adj || far) list.push({ id: t.id, kind: t.kind, name: t.name, adjacent: adj });
  }
  return list;
}

/** Supporting factors that improve risk by one step (doc 3 "Risk Levels"). */
export function supportsFor(s, op, targetId) {
  const out = [];
  if (op.role === 'talker') {
    const paper = opByRole(s, 'paper'), enf = opByRole(s, 'enforcer');
    if (paper && isAdjacent(op, paper)) out.push('Paper adjacent: countersigned copy');
    else if (s.countersign[targetId]) out.push('Countersigned copy supplied this turn');
    if (enf && isAdjacent(op, enf)) out.push('Enforcer adjacent: visible intimidation modifier');
    else if (s.presence[targetId]) out.push('Visible presence maintained here');
  }
  if (s.intel[targetId]) out.push('Scout observation on file');
  return out;
}

export const effectiveRisk = (risk, supports) => supports.length ? RISK_ORDER[Math.max(0, RISK_ORDER.indexOf(risk) - 1)] : risk;

/** Options that pass every gate for this operative and target (doc 3 "How the Menu Is Built"). */
export function optionsFor(s, op, target) {
  return Object.values(s.options).filter(o => {
    if (o.role !== op.role) return false;                                   // role gate
    if (!o.kinds.includes(target.kind)) return false;
    if (!target.adjacent && !o.range) return false;                         // adjacency (Scout range options excepted)
    if (o.uses && (s.resources[o.uses] || 0) <= 0) return false;           // item gate
    if (o.pc > s.pc) return false;                                          // meter gate: can't afford
    const req = o.requires || {};
    if (req.flag && !s.flags[req.flag]) return false;                       // information / document gate
    if (req.complianceAtLeast !== undefined && s.targets[target.id].compliance < req.complianceAtLeast) return false;
    return true;
  });
}

export const allActiveOps = s => s.opOrder.map(i => s.ops[i]).filter(o => o.targets.length > 0);

/* --------------------------------------------------------------- meters */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function changePC(s, n, why) {
  const sc = s.mission.scales.pc, before = s.pc;
  s.pc = clamp(s.pc + n, sc.min, sc.max);
  if (s.pc !== before) logLine(s, `${sc.label} ${n > 0 ? '+' : ''}${n}${why ? ' (' + why + ')' : ''}.`, n < 0 ? 'bad' : 'good');
}

export function changePO(s, delta, where) {
  const sc = s.mission.scales.publicOrder, before = s.po, top = sc.levels[0].level;
  s.po = clamp(s.po + delta, sc.collapseLevel, top);
  if (s.po === before) return;
  const name = sc.levels.find(l => l.level === s.po).name.toUpperCase();
  logLine(s, `${sc.label} ${s.po < before ? 'degraded' : 'improved'} to ${name}. (${String(where || 'DISTRICT').toUpperCase()})`, s.po < before ? 'bad' : 'good');
  s.stats.poLowest = Math.min(s.stats.poLowest, s.po);
  const d = sc.disturbance;
  if (d && before > d.atOrBelow && s.po <= d.atOrBelow) {                  // doc 4: Visible Disturbance costs PC
    logLine(s, 'Visible disturbance recorded.', 'bad');
    changePC(s, -d.pcCost, `${sc.label} reached disturbance level`);
  }
}

export function changeCompliance(s, targetId, n) {
  const t = s.targets[targetId], max = s.mission.scales.compliance.max;
  t.compliance = clamp(t.compliance + n, 0, max);
}

/* -------------------------------------------------------- lock & resolution */

/**
 * Lock one operative's directive (or pass). PC is paid at lock time (doc 4 "Spending").
 * @returns {boolean} true when accepted
 */
export function lockDirective(s, opId, optionId, targetId) {
  const op = s.ops[opId];
  if (s.phase !== 'directive' || !op || op.dir || !op.targets.length) return false;
  if (optionId === 'pass') { op.dir = { pass: true, title: 'Pass' }; logLine(s, `${op.id} passes this turn.`); return true; }
  const opt = s.options[optionId], tg = op.targets.find(t => t.id === targetId);
  if (!opt || !tg || !optionsFor(s, op, tg).includes(opt)) return false;
  if (opt.pc) { s.pc = clamp(s.pc - opt.pc, s.mission.scales.pc.min, s.mission.scales.pc.max); s.stats.pcSpent += opt.pc; logLine(s, `${s.mission.scales.pc.label} -${opt.pc} paid on lock (${opt.title}).`, 'bad'); }
  op.dir = { pass: false, optId: optionId, title: opt.title, targetId };
  if (optionId === 'p_counter') s.countersign[targetId] = true;
  if (opt.presence) s.presence[targetId] = true;
  logLine(s, `${op.id} locks: ${opt.title} (${tg.name}).`);
  return true;
}

/**
 * Resolve one operative's locked directive: risk-weighted random result (doc 3, "Resolution").
 * Returns an outcome record (used by the result pop-up) or null for a pass / no directive.
 */
function resolveOne(s, op) {
  const d = op.dir;
  if (!d) return null;
  if (d.pass) { logLine(s, `${op.id} passes. No directive filed.`); return null; }
  const opt = s.options[d.optId], t = s.targets[d.targetId];
  const before = { comp: t.compliance, pc: s.pc, po: s.po };
  const sup = supportsFor(s, op, t.id), risk = effectiveRisk(opt.risk, sup);
  const chance = s.mission.rules.successChance[risk];
  const ok = nextRandom(s) < chance;
  const res = ok ? opt.ok : opt.bad;
  let text = res.text.replace('{target}', t.name);
  if (res.comp) {
    let n = randInt(s, res.comp[0], res.comp[1]);
    const paper = opByRole(s, 'paper');
    if (ok && res.paperBonus && paper && isAdjacent(op, paper)) n += res.paperBonus;
    changeCompliance(s, t.id, n);
    text += ` ${s.mission.scales.compliance.label} ${n >= 0 ? '+' : ''}${n}%.`;
  }
  logLine(s, `${op.id} ${s.mission.roles[op.role].label}: ${text}`, ok ? 'good' : 'bad');
  s.stats.filed++; ok ? s.stats.ok++ : s.stats.bad++;
  if (res.pc) changePC(s, res.pc, opt.title);
  if (res.po && (res.poChance === undefined || nextRandom(s) < res.poChance)) changePO(s, res.po, t.name);
  if (ok && res.poUp && nextRandom(s) < res.poUp) changePO(s, 1, t.name);
  if (ok && res.remove) { t.removed = true; logLine(s, `${t.name} removed from the board.`, 'good'); }
  if (ok && res.intel) s.intel[t.id] = true;
  if (ok && res.reveal) revealArea(s, t.c, t.r, res.reveal);
  if (ok && res.paperwork) s.flags.paperwork = true;
  if (opt.uses) s.resources[opt.uses]--;
  d.result = ok ? 'ok' : 'bad';
  return {
    opId: op.id, role: op.role, optId: opt.id, title: opt.title, targetId: t.id, targetName: t.name,
    ok, risk, baseRisk: opt.risk, chance, supports: sup, text,
    pcPaid: opt.pc || 0,                                    // already paid at lock time
    compBefore: before.comp, compAfter: t.compliance, comp: t.compliance - before.comp,
    pc: s.pc - before.pc, poBefore: before.po, poAfter: s.po, po: s.po - before.po,
    removed: !!(ok && res.remove), intel: !!(ok && res.intel), reveal: ok && res.reveal ? res.reveal : 0, paperwork: !!(ok && res.paperwork)
  };
}

/**
 * Resolve every locked directive in the mission's default order (doc: Talker, Paper, Enforcer, Scout).
 * Returns the outcome records in resolution order and keeps them on s.lastResolution.
 */
export function resolveAll(s) {
  const out = [];
  for (const role of s.mission.rules.resolutionOrder) {
    for (const id of s.opOrder) { const op = s.ops[id]; if (op.role === role) { const r = resolveOne(s, op); if (r) out.push(r); } }
  }
  s.countersign = {}; s.presence = {};
  computeVision(s);
  s.lastResolution = out;
  return out;
}

/* ------------------------------------------------------------------ outcome */

/**
 * Win / lose conditions from the mission JSON, checked at the end of every Resolution phase (doc 1).
 * Win is tested first. Returns {result, reason} or null.
 */
export function checkOutcome(s) {
  const m = s.mission;
  for (const w of m.win) {
    if (w.type === 'targetCompliance' && s.targets[w.target].compliance >= w.atLeast) return { result: 'win', reason: w.text };
  }
  for (const l of m.lose) {
    if (l.type === 'pcAtMost' && s.pc <= l.value) return { result: 'lose', reason: l.text };
    if (l.type === 'publicOrderAtMost' && s.po <= l.value) return { result: 'lose', reason: l.text };
    if (l.type === 'turnsExhausted' && s.turn >= m.turnLimit) return { result: 'lose', reason: l.text };
  }
  return null;
}
