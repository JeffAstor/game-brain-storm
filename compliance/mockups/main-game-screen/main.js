/* Compliance — interactive main-screen mock-up (vanilla JS, no build step).
 * Rules source: Compliance-Design-Document.md (sections 1-4, 6-8). Mock-level only, not a full game.
 * Layout/visual source: mockups/main-game-screen/image.jpg.
 * Assets: ../../assets/shared/*.jpg (operative portraits, PC icon, document icon, fog texture).
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ data */
  var COLS = 24, ROWS = 15;
  var ASSET = '../../assets/shared/';

  /* Cell data for the 24x15 board laid over the city image (rough alignment).
   * .  street / plaza            cost 1
   * p  park / courtyard / crowd  difficult terrain, cost 2
   * B  building                  blocked (movement + sight)
   * w  river                     blocked
   * x  outside the mapped area   blocked
   * S  site marker               blocked (targets are entered from the 4 neighbouring cells)  */
  var MAP = [
    'xxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxB.B.B.B.BB..p.pxxxx',
    'xxxxpB.B..S..pB.S..ppxxx',
    'xxx...................xx',
    'xxxBpB.B.ppB.BB.BB.BpBxx',
    'xxx...S...............xx',
    'xxxBpB.B.BpB.pB.p.S.pBxx',
    'xxx...................xx',
    'xxxpBp.S.BpB.BB.Bp.BpBxx',
    'xxxwp.................xx',
    'xxxwwp.B.BpB..B.BB.BpBxx',
    'xxxpwwpB.BBB.S..BB.BBBxx',
    'xxxxpwwp.............xxx',
    'xxxxxpwwpBBB.pp.pp.Bxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxx'
  ];

  var SITES = {
    power:  { id: 'power',  name: 'Power Station',  c: 10, r: 2,  fx: 0.4430, fy: 0.1371, icon: 'factory', tone: 'cream', comp: 12, office: false },
    park:   { id: 'park',   name: 'Riverside Park', c: 16, r: 2,  fx: 0.7014, fy: 0.1675, icon: 'tree',    tone: 'green', comp: 0,  office: false },
    civic:  { id: 'civic',  name: 'Civic Center',   c: 6,  r: 5,  fx: 0.2606, fy: 0.3859, icon: 'civic',   tone: 'brick', comp: 20, office: true },
    media:  { id: 'media',  name: 'Media Tower',    c: 18, r: 6,  fx: 0.7888, fy: 0.4248, icon: 'tower',   tone: 'cream', comp: 8,  office: false },
    depot:  { id: 'depot',  name: 'North Depot',    c: 7,  r: 8,  fx: 0.3146, fy: 0.5862, icon: 'box',     tone: 'cream', comp: 5,  office: true },
    harbor: { id: 'harbor', name: 'Old Harbor',     c: 13, r: 11, fx: 0.5570, fy: 0.7427, icon: 'anchor',  tone: 'dark',  comp: 15, office: false }
  };

  var ICONS = {
    factory: '<path d="M3 20V10l5 3v-3l5 3V6h3v14z"/><path d="M17 20V4h3v16"/>',
    tree: '<circle cx="12" cy="9" r="6"/><path d="M12 15v6"/>',
    civic: '<path d="M3 9l9-5 9 5z"/><path d="M5 11v7M10 11v7M14 11v7M19 11v7M3 20h18"/>',
    tower: '<path d="M12 11v10M9 21h6"/><circle cx="12" cy="9" r="1.6"/><path d="M7.5 5.5a6 6 0 000 7M16.5 5.5a6 6 0 010 7"/>',
    box: '<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 11h10M4 15c0 4 4 6 8 6s8-2 8-6"/>'
  };
  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  }

  var ROLE = {
    talker:   { label: 'Talker',   img: 'talker-token.jpg',   zoom: 1.42 },
    paper:    { label: 'Paper',    img: 'paper-token.jpg',    zoom: 1.16 },
    enforcer: { label: 'Enforcer', img: 'enforcer-token.jpg', zoom: 1.14 },
    scout:    { label: 'Scout',    img: 'scout-token.jpg',    zoom: 1.32 }
  };

  /* Image operatives (A1..D4) mapped to doc roles. fx/fy = where the image has its baked-in marker. */
  var OPDEF = [
    { id: 'A1', name: 'Field Team',  role: 'talker',   color: '#7d9a3c', c: 9,  r: 4, vision: 6, pct: 78, timer: '00:38', fx: 0.4043, fy: 0.2913 },
    { id: 'B2', name: 'Intel Unit',  role: 'scout',    color: '#3f7cc0', c: 14, r: 5, vision: 8, pct: 62, timer: '00:45', fx: 0.5889, fy: 0.3859 },
    { id: 'C3', name: 'Media Asset', role: 'paper',    color: '#8a4fb0', c: 10, r: 8, vision: 6, pct: 41, timer: '00:29', fx: 0.4392, fy: 0.5425 },
    { id: 'D4', name: 'Legal Team',  role: 'enforcer', color: '#d1a231', c: 15, r: 8, vision: 6, pct: 66, timer: '00:52', fx: 0.6581, fy: 0.5910 }
  ];
  var RESOLVE_ORDER = ['talker', 'paper', 'enforcer', 'scout']; /* doc default: Talker, Paper, Enforcer, Scout */

  var NPCDEF = [
    { id: 'n1', kind: 'clerk',     name: 'Duty Clerk',      tag: 'CLK', c: 9,  r: 3 },
    { id: 'n2', kind: 'clerk',     name: 'Records Clerk',   tag: 'CLK', c: 5,  r: 5 },
    { id: 'n3', kind: 'group',     name: 'Occupant group',  tag: 'GRP', c: 15, r: 2 },
    { id: 'n4', kind: 'group',     name: 'Occupant group',  tag: 'GRP', c: 14, r: 11 },
    { id: 'n5', kind: 'organiser', name: 'Organiser',       tag: 'ORG', c: 17, r: 7 }
  ];

  var PO_LEVELS = [
    { lvl: 5, name: 'SECURE' }, { lvl: 4, name: 'STABLE' }, { lvl: 3, name: 'TENSE' },
    { lvl: 2, name: 'UNREST' }, { lvl: 1, name: 'CRITICAL' }, { lvl: 0, name: 'COLLAPSE' }
  ];
  function poName(l) { return PO_LEVELS[5 - l].name; }

  var RISK_ORDER = ['low', 'moderate', 'high'];
  var RISK_LABEL = { low: 'Low', moderate: 'Moderate', high: 'High' };
  var RISK_CHANCE = { low: 0.85, moderate: 0.65, high: 0.45 };

  /* Directive option catalogue — signature options from doc section 2, costs from sections 3-4.
   * Risk for Talker/Paper/Scout options is not stated in the doc and is assumed (see report). */
  var OPTIONS = [
    /* Talker */
    { id: 't_present', role: 'talker', title: 'Present Protocol 9-C directive', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'group'],
      preview: 'Occupants begin packing.',
      ok: { comp: [10, 20], text: 'Protocol 9-C directive presented at {site}. Receipt acknowledged.' },
      bad: { comp: [-5, -5], text: 'Directive at {site} returned for clarification. Second form requested.' } },
    { id: 't_stipend', role: 'talker', title: 'Offer expedited relocation stipend', risk: 'moderate', pc: 1, kinds: ['site', 'group'],
      preview: 'Compliance rises quickly; stipend is drawn from PC.',
      ok: { comp: [20, 30], text: 'Relocation stipend accepted at {site}. Receipt filed in duplicate.' },
      bad: { po: -1, text: 'Stipend query at {site} escalates. Occupants request written assurances.' } },
    { id: 't_voluntary', role: 'talker', title: 'Request voluntary compliance under temporary measures', risk: 'low', pc: 0, kinds: ['clerk', 'group'],
      preview: 'Risk of a polite refusal.',
      ok: { comp: [5, 15], poUp: 0.25, text: 'Voluntary compliance recorded at {site}. Temporary measures acknowledged.' },
      bad: { comp: [-5, -5], text: 'Voluntary compliance declined at {site}. Refusal noted in pencil.' } },
    { id: 't_cite', role: 'talker', title: 'Cite ministerial guidance', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'organiser'],
      preview: 'Stronger if Paper is adjacent.',
      ok: { comp: [10, 20], paperBonus: 10, text: 'Ministerial guidance cited at {site}. No objection minuted.' },
      bad: { comp: [-5, -5], text: 'Guidance at {site} disputed. Reference number requested.' } },
    /* Paper */
    { id: 'p_counter', role: 'paper', title: 'Supply and countersign directive', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'group'],
      preview: 'Talker options here gain a countersigned copy.',
      ok: { comp: [5, 10], paperwork: true, text: 'Directive countersigned for {site}. Carbon copy retained.' },
      bad: { comp: [-5, -5], text: 'Countersignature at {site} rejected. Stamp pad found dry.' } },
    { id: 'p_dup', role: 'paper', title: 'Duplicate forms', risk: 'low', pc: 0, kinds: ['site'],
      preview: 'Blank forms restocked.',
      ok: { text: 'Forms duplicated at {site}. Blank stock restored.' },
      bad: { text: 'Duplication at {site} spoiled. One form lost to ink.' } },
    { id: 'p_log', role: 'paper', title: 'File immediate departure log', risk: 'moderate', pc: 0, kinds: ['site'],
      gate: function (ctx) { return S.comp[ctx.site.id] >= 30; }, gateNote: 'needs 30% compliance',
      preview: 'Signed log on file; PC +2 on acceptance.',
      ok: { comp: [5, 10], pc: 2, text: 'Departure log for {site} filed and signed.' },
      bad: { pc: -1, text: 'Departure log for {site} contradicts earlier statement. Note appended.' } },
    { id: 'p_alter', role: 'paper', title: 'Alter advance paperwork', risk: 'high', pc: 1, kinds: ['site'], office: true,
      preview: 'Risk of witness contradiction.',
      ok: { comp: [15, 25], intel: true, text: 'Advance paperwork at {site} amended. Original withdrawn.' },
      bad: { pc: -1, po: -1, text: 'Altered paperwork at {site} queried by a third party.' } },
    /* Enforcer */
    { id: 'e_cite', role: 'enforcer', title: 'Cite internal security protocol 14-B', risk: 'moderate', pc: 0, kinds: ['organiser', 'group'],
      preview: 'Subject advised of procedural consequences.',
      ok: { comp: [10, 15], text: 'Protocol 14-B cited near {site}. Subject advised and attendance recorded.' },
      bad: { po: -1, text: 'Protocol 14-B cited near {site}. Subject disputes jurisdiction.' } },
    { id: 'e_custody', role: 'enforcer', title: 'Authorise protective custody of agitator', risk: 'high', pc: 2, kinds: ['organiser'],
      preview: 'Agitator removed under documented custody.',
      ok: { remove: true, pc: 1, text: 'Agitator taken into documented protective custody near {site}.' },
      bad: { pc: -1, po: -1, text: 'Custody paperwork near {site} incomplete. Contradictory witness note.' } },
    { id: 'e_incident', role: 'enforcer', title: 'Stage documented workplace incident', risk: 'high', pc: 3, kinds: ['organiser'],
      preview: 'Token removed; entry added to the log.',
      ok: { remove: true, poChance: 0.5, po: -1, text: 'Workplace incident documented near {site}. Subject no longer on site.' },
      bad: { pc: -1, po: -1, text: 'Incident near {site} observed by occupants. Report is incomplete.' } },
    { id: 'e_lethal', role: 'enforcer', title: 'Request lethal compliance authorisation', risk: 'high', pc: 3, kinds: ['organiser'],
      gate: function () { return S.paperwork; }, gateNote: 'needs prior paperwork',
      preview: 'Requires prior paperwork. Leaves evidence.',
      ok: { remove: true, pc: -2, po: -1, text: 'Compliance authorisation exercised near {site}. Incident closed.' },
      bad: { pc: -1, po: -1, text: 'Authorisation near {site} not honoured. Query raised.' } },
    { id: 'e_presence', role: 'enforcer', title: 'Maintain visible presence', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'group', 'organiser'],
      preview: 'No direct action. Adds an intimidation modifier here.',
      presence: true,
      ok: { comp: [10, 10], text: 'Visible presence maintained at {site}. Intimidation modifier applied.' },
      bad: { text: 'Presence at {site} unremarked.' } },
    /* Scout */
    { id: 's_observe', role: 'scout', title: 'Observe and note positions', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'group', 'organiser'], range: true,
      preview: 'Next turn: risk improves one step here.',
      ok: { intel: true, reveal: 2, text: 'Positions at {site} observed and noted.' },
      bad: { text: 'Observation of {site} obstructed. Nothing of use recorded.' } },
    { id: 's_entry', role: 'scout', title: 'Quiet entry / bypass simple lock', risk: 'moderate', pc: 0, kinds: ['site'], pick: true,
      preview: 'Uses one lockpick. Opens options for others.',
      ok: { intel: true, reveal: 2, text: 'Quiet entry at {site}. Lock bypassed, premises noted.' },
      bad: { text: 'Lock at {site} resisted. Contradictory note filed.' } },
    { id: 's_copy', role: 'scout', title: 'Copy or photograph document', risk: 'moderate', pc: 0, kinds: ['site', 'clerk'],
      preview: 'Copy may satisfy a paperwork requirement.',
      ok: { paperwork: true, intel: true, text: 'Document at {site} copied. Original returned unnoticed.' },
      bad: { text: 'Copy at {site} illegible. Film spoiled.' } },
    { id: 's_radio', role: 'scout', title: 'Radio short status report', risk: 'low', pc: 0, kinds: ['site', 'clerk', 'group', 'organiser'], range: true,
      preview: 'Reduces fog on one zone.',
      ok: { reveal: 3, text: 'Status report for {site} transmitted. Zone cleared of fog.' },
      bad: { text: 'Radio report for {site} garbled. Repeat requested.' } }
  ];
  var OPT = {};
  OPTIONS.forEach(function (o) { OPT[o.id] = o; });

  /* ------------------------------------------------------------- utilities */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function key(c, r) { return c + ',' + r; }
  function inb(c, r) { return c >= 0 && r >= 0 && c < COLS && r < ROWS; }
  function tile(c, r) { return inb(c, r) ? MAP[r].charAt(c) : 'x'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

  var seedParam = (location.search.match(/seed=(\d+)/) || [])[1];
  var seedState = seedParam ? parseInt(seedParam, 10) : (Date.now() & 0x7fffffff);
  function rng() { /* mulberry32 */
    seedState |= 0; seedState = (seedState + 0x6D2B79F5) | 0;
    var t = Math.imul(seedState ^ (seedState >>> 15), 1 | seedState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rint(a, b) { return Math.round(a + rng() * (b - a)); }

  /* ----------------------------------------------------------------- state */
  var S = {
    turn: 5, maxTurns: 6, phase: 'movement', pc: 42, pcMax: 100, po: 3, influence: 3,
    minutes: 9 * 60 + 40, day: 12, selected: null, busy: false, ended: false,
    ops: {}, npcs: [], comp: {}, intel: {}, countersign: {}, presence: {},
    paperwork: false, picks: 2, disturbanceTurn: null,
    explored: {}, visible: {}, log: []
  };

  function resetState() {
    OPDEF.forEach(function (d) {
      S.ops[d.id] = { id: d.id, name: d.name, role: d.role, color: d.color, c: d.c, r: d.r, vision: d.vision,
        pct: d.pct, timer: d.timer, mp: 4, dir: null, targets: [] };
    });
    S.npcs = NPCDEF.map(function (n) { return { id: n.id, kind: n.kind, name: n.name, tag: n.tag, c: n.c, r: n.r, removed: false, agitated: false }; });
    Object.keys(SITES).forEach(function (k) { S.comp[k] = SITES[k].comp; S.intel[k] = false; });
    for (var r = 2; r <= 12; r++) for (var c = 4; c <= 20; c++) if (tile(c, r) !== 'x') S.explored[key(c, r)] = true;
  }
  resetState();

  function fmtTime() { return pad2(Math.floor(S.minutes / 60) % 24) + ':' + pad2(S.minutes % 60); }
  function addTime(m) { S.minutes += m; }

  function log(text, kind) { S.log.unshift({ t: fmtTime(), text: text, kind: kind || '' }); if (S.log.length > 60) S.log.pop(); renderLog(); }

  /* ------------------------------------------------------------ geometry */
  function opAt(c, r) { for (var id in S.ops) if (S.ops[id].c === c && S.ops[id].r === r) return S.ops[id]; return null; }
  function npcAt(c, r) { for (var i = 0; i < S.npcs.length; i++) { var n = S.npcs[i]; if (!n.removed && n.c === c && n.r === r) return n; } return null; }
  function siteAt(c, r) { for (var k in SITES) if (SITES[k].c === c && SITES[k].r === r) return SITES[k]; return null; }
  function occupied(c, r, self) { var o = opAt(c, r); if (o && o !== self) return true; return !!npcAt(c, r) || !!siteAt(c, r); }
  function adjacent(a, b) { return Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1; }

  function nearestSite(c, r) {
    var best = null, bd = 1e9;
    Object.keys(SITES).forEach(function (k) { var s = SITES[k], d = Math.abs(s.c - c) + Math.abs(s.r - r); if (d < bd) { bd = d; best = s; } });
    return best;
  }

  /* Movement: orthogonal only, 4 MP, difficult 2, blocked impassable, no stacking/pass-through. */
  function reachable(op) {
    var dist = {}, prev = {}, open = [{ c: op.c, r: op.r, d: 0 }];
    dist[key(op.c, op.r)] = 0;
    while (open.length) {
      open.sort(function (a, b) { return a.d - b.d; });
      var cur = open.shift();
      if (cur.d > dist[key(cur.c, cur.r)]) continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dv) {
        var nc = cur.c + dv[0], nr = cur.r + dv[1], t = tile(nc, nr), cost;
        if (t === '.') cost = 1; else if (t === 'p') cost = 2; else return;
        if (occupied(nc, nr, op)) return;
        var nd = cur.d + cost;
        if (nd > op.mp) return;
        var k = key(nc, nr);
        if (dist[k] === undefined || nd < dist[k]) { dist[k] = nd; prev[k] = key(cur.c, cur.r); open.push({ c: nc, r: nr, d: nd }); }
      });
    }
    return { dist: dist, prev: prev };
  }

  /* Line of sight: Bresenham, buildings block (the end cell itself stays visible). */
  function clearLine(c0, r0, c1, r1) {
    var dc = Math.abs(c1 - c0), dr = Math.abs(r1 - r0), sc = c0 < c1 ? 1 : -1, sr = r0 < r1 ? 1 : -1, err = dc - dr, c = c0, r = r0;
    while (!(c === c1 && r === r1)) {
      var e2 = 2 * err;
      if (e2 > -dr) { err -= dr; c += sc; }
      if (e2 < dc) { err += dc; r += sr; }
      if (c === c1 && r === r1) break;
      var t = tile(c, r);
      if (t === 'B' || t === 'x') return false;
    }
    return true;
  }
  function seen(c0, r0, c1, r1) { return clearLine(c0, r0, c1, r1) || clearLine(c1, r1, c0, r0); }

  function computeVision() {
    S.visible = {};
    Object.keys(S.ops).forEach(function (id) {
      var o = S.ops[id], v = o.vision;
      for (var r = o.r - v; r <= o.r + v; r++) for (var c = o.c - v; c <= o.c + v; c++) {
        if (!inb(c, r) || tile(c, r) === 'x') continue;
        if ((c - o.c) * (c - o.c) + (r - o.r) * (r - o.r) > v * v + 1) continue;
        if (seen(o.c, o.r, c, r)) { S.visible[key(c, r)] = true; S.explored[key(c, r)] = true; }
      }
    });
  }
  function revealArea(c0, r0, rad) {
    for (var r = r0 - rad; r <= r0 + rad; r++) for (var c = c0 - rad; c <= c0 + rad; c++)
      if (inb(c, r) && tile(c, r) !== 'x') S.explored[key(c, r)] = true;
  }

  /* ---------------------------------------------------------- directives */
  function targetName(t) { return t.kind === 'site' ? t.name : t.name; }

  function targetsFor(op) {
    var list = [];
    Object.keys(SITES).forEach(function (k) {
      var s = SITES[k], adj = Math.abs(s.c - op.c) + Math.abs(s.r - op.r) === 1;
      var far = op.role === 'scout' && !adj && Math.abs(s.c - op.c) + Math.abs(s.r - op.r) <= 5 && seen(op.c, op.r, s.c, s.r);
      if (adj || far) list.push({ kind: 'site', id: s.id, name: s.name, c: s.c, r: s.r, siteId: s.id, adjacent: adj });
    });
    S.npcs.forEach(function (n) {
      if (n.removed) return;
      var adj = Math.abs(n.c - op.c) + Math.abs(n.r - op.r) === 1;
      var far = op.role === 'scout' && !adj && Math.abs(n.c - op.c) + Math.abs(n.r - op.r) <= 5 && seen(op.c, op.r, n.c, n.r);
      if (adj || far) list.push({ kind: n.kind, id: n.id, name: n.name + (n.agitated ? ' (agitated)' : ''), c: n.c, r: n.r, siteId: nearestSite(n.c, n.r).id, adjacent: adj });
    });
    return list;
  }

  function otherOp(role) { for (var id in S.ops) if (S.ops[id].role === role) return S.ops[id]; return null; }

  function supportsFor(op, opt, siteId) {
    var s = [];
    if (op.role === 'talker') {
      var paper = otherOp('paper'), enf = otherOp('enforcer');
      if (paper && adjacent(op, paper)) s.push('Paper adjacent: countersigned copy');
      else if (S.countersign[siteId]) s.push('Countersigned copy supplied this turn');
      if (enf && adjacent(op, enf)) s.push('Enforcer adjacent: visible intimidation modifier');
      else if (S.presence[siteId]) s.push('Visible presence maintained here');
    }
    if (S.intel[siteId]) s.push('Scout observation on file');
    return s;
  }
  function improve(risk) { return RISK_ORDER[Math.max(0, RISK_ORDER.indexOf(risk) - 1)]; }
  function effectiveRisk(opt, supports) { return supports.length ? improve(opt.risk) : opt.risk; }

  function optionsFor(op, target) {
    var site = SITES[target.siteId];
    return OPTIONS.filter(function (o) {
      if (o.role !== op.role) return false;
      if (o.kinds.indexOf(target.kind) < 0) return false;
      if (!target.adjacent && !o.range) return false;
      if (o.office && !site.office) return false;
      if (o.pick && S.picks <= 0) return false;
      if (o.pc > S.pc) return false;
      if (o.gate && !o.gate({ site: site, op: op, target: target })) return false;
      if (o.id === 'e_custody' || o.id === 'e_incident' || o.id === 'e_lethal') { var n = S.npcs.filter(function (x) { return x.id === target.id; })[0]; if (!n) return false; }
      return true;
    });
  }

  function activeOps() {
    return Object.keys(S.ops).map(function (id) { return S.ops[id]; }).filter(function (o) { return o.targets.length > 0; });
  }
  function allDecided() { return activeOps().every(function (o) { return !!o.dir; }); }

  /* ------------------------------------------------------------ meters */
  function changePC(n, why) {
    var before = S.pc;
    S.pc = clamp(S.pc + n, 0, S.pcMax);
    if (S.pc !== before) log('PC ' + (n > 0 ? '+' : '') + n + (why ? ' (' + why + ')' : '') + '.', n < 0 ? 'bad' : 'good');
    renderPC();
  }
  function changePO(delta, siteName, why) {
    var before = S.po;
    S.po = clamp(S.po + delta, 0, 5);
    if (S.po === before) return;
    if (S.po < before) log('Public Order degraded to ' + poName(S.po) + '. (' + String(siteName || 'DISTRICT').toUpperCase() + ')', 'bad');
    else log('Public Order improved to ' + poName(S.po) + '. (' + String(siteName || 'DISTRICT').toUpperCase() + ')', 'good');
    if (before >= 3 && S.po <= 2) { /* doc: reaching Visible Disturbance costs 3 PC */
      S.disturbanceTurn = S.turn;
      log('Visible disturbance recorded. Reduce Public Order before the end of next turn.', 'bad');
      changePC(-3, 'Public Order reached Visible Disturbance');
    }
    if (S.po > 2) S.disturbanceTurn = null;
    renderPO();
  }
  function changeComp(siteId, n) { S.comp[siteId] = clamp(S.comp[siteId] + n, 0, 100); renderLocs(); }

  /* ------------------------------------------------------------ resolution */
  function resolveOp(op) {
    var d = op.dir;
    if (!d) return;
    if (d.pass) { log(op.id + ' (' + ROLE[op.role].label + ') passes. No directive filed.'); return; }
    var opt = OPT[d.optId], site = SITES[d.siteId];
    var sup = supportsFor(op, opt, d.siteId);
    var risk = effectiveRisk(opt, sup);
    var chance = RISK_CHANCE[risk];
    var ok = rng() < chance;
    var res = ok ? opt.ok : opt.bad;
    var text = res.text.replace('{site}', site.name);
    var n = 0;
    if (res.comp) {
      n = rint(res.comp[0], res.comp[1]);
      if (ok && res.paperBonus && otherOp('paper') && adjacent(op, otherOp('paper'))) n += res.paperBonus;
      changeComp(d.siteId, n);
      text += ' Compliance ' + (n >= 0 ? '+' : '') + n + '%.';
    }
    log(op.id + ' ' + ROLE[op.role].label + ': ' + text, ok ? 'good' : 'bad');
    if (res.pc) changePC(res.pc, opt.title);
    if (res.po) {
      if (res.poChance === undefined || rng() < res.poChance) changePO(res.po, site.name);
    }
    if (ok && res.poUp && rng() < res.poUp) changePO(1, site.name);
    if (ok && res.remove) {
      var npc = S.npcs.filter(function (x) { return x.id === d.targetId; })[0];
      if (npc) { npc.removed = true; log(npc.name + ' removed from the board.', 'good'); }
    }
    if (ok && res.intel) S.intel[d.siteId] = true;
    if (ok && res.reveal) { var tg = d.target; revealArea(tg.c, tg.r, res.reveal); }
    if (ok && res.paperwork) S.paperwork = true;
    if (opt.pick) S.picks--;
    if (opt.id === 'p_log' && ok) log('Departure log on file at ' + site.name + '.', 'good');
    op.pct = clamp(op.pct + (ok ? 3 : -8), 0, 100);
    pulse(op.id, ok);
  }

  function runResolution() {
    log('Resolution Phase started.');
    RESOLVE_ORDER.forEach(function (role) { var op = otherOp(role); if (op) resolveOp(op); });
    S.countersign = {}; S.presence = {};
    renderAll();
    checkMission();
  }

  function checkMission() {
    if (S.ended) return;
    if (S.pc <= 0) return endMission('Cover blown', 'Political Capital has reached 0. All High-risk options are withdrawn and external scrutiny begins (doc section 4).');
    if (S.po <= 0) return endMission('External intervention', 'Public Order has collapsed. External Regime Security removes all remaining operatives (doc section 6).');
  }
  function endMission(title, text) {
    S.ended = true;
    log('Mission ended: ' + title + '.', 'bad');
    qs('#endTitle').textContent = title;
    qs('#endText').textContent = text;
    showModal(endModal);
    renderBottom();
  }

  /* ------------------------------------------------------------ opposition */
  function bfsStep(from, goal, blockedFn) {
    var q = [from], prev = {}; prev[key(from.c, from.r)] = null;
    while (q.length) {
      var cur = q.shift();
      if (Math.abs(cur.c - goal.c) + Math.abs(cur.r - goal.r) === 1) {
        var k = key(cur.c, cur.r), path = [];
        while (k) { var p = k.split(','); path.unshift({ c: +p[0], r: +p[1] }); k = prev[k]; }
        return path[1] || null;
      }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dv) {
        var nc = cur.c + dv[0], nr = cur.r + dv[1], kk = key(nc, nr), t = tile(nc, nr);
        if (prev.hasOwnProperty(kk) || (t !== '.' && t !== 'p') || blockedFn(nc, nr)) return;
        prev[kk] = key(cur.c, cur.r); q.push({ c: nc, r: nr });
      });
    }
    return null;
  }

  function runOpposition() {
    log('Opposition turn started.');
    var live = function (k) { return S.npcs.filter(function (n) { return !n.removed && n.kind === k; }); };
    live('organiser').forEach(function (o) {
      var near = S.npcs.filter(function (n) { return !n.removed && (n.kind === 'clerk' || n.kind === 'group') && adjacent(o, n); })[0];
      var enf = otherOp('enforcer');
      if (enf && adjacent(o, enf)) {
        log(o.name + ' slips away from the Enforcer.');
      }
      if (near) {
        var s = nearestSite(o.c, o.r);
        changeComp(s.id, -10);
        near.agitated = near.kind === 'group' ? true : near.agitated;
        log('Counter-directive issued at ' + s.name + '. Compliance -10%.', 'bad');
        return;
      }
      var targets = S.npcs.filter(function (n) { return !n.removed && (n.kind === 'clerk' || n.kind === 'group'); });
      var best = null, bd = 1e9;
      targets.forEach(function (t) { var d = Math.abs(t.c - o.c) + Math.abs(t.r - o.r); if (d < bd) { bd = d; best = t; } });
      if (best) {
        var step = bfsStep(o, best, function (c, r) { return occupied(c, r, null); });
        if (step) { o.c = step.c; o.r = step.r; log('Organiser relocates toward ' + nearestSite(best.c, best.r).name + '.'); }
      }
    });
    live('group').forEach(function (g) {
      var s = nearestSite(g.c, g.r);
      if (S.comp[s.id] >= 70) { g.removed = true; log('Occupants of ' + s.name + ' begin departure. Group token removed.', 'good'); }
      else if (g.agitated) log('Occupants near ' + s.name + ' are agitated.');
    });
    live('clerk').forEach(function (c) {
      var s = nearestSite(c.c, c.r);
      if (rng() < 0.5) log('Clerk at ' + s.name + ' files routine report. No effect.');
    });
  }

  /* ------------------------------------------------------- phase machine */
  function setPhase(p) {
    S.phase = p;
    S.selected = (p === 'movement') ? S.selected : null;
    renderAll();
  }

  function endMovement() {
    addTime(5);
    log('Movement Phase ended. Unused movement points are lost.');
    Object.keys(S.ops).forEach(function (id) { S.ops[id].dir = null; S.ops[id].targets = targetsFor(S.ops[id]); });
    S.selected = null;
    log('Directive Phase started.');
    var n = activeOps().length;
    log(n ? n + ' operative' + (n === 1 ? '' : 's') + ' adjacent to a valid target.' : 'No operative is adjacent to a valid target.');
    setPhase('directive');
  }
  function lockDirectives() {
    addTime(5);
    var n = Object.keys(S.ops).filter(function (id) { return S.ops[id].dir && !S.ops[id].dir.pass; }).length;
    log('Directives locked (' + n + ' filed).');
    addTime(10);
    setPhase('resolution');
    runResolution();
  }
  function continueTurn() {
    if (S.ended) return;
    S.busy = true;
    setPhase('opposition');
    addTime(10);
    renderHeader();
    setTimeout(function () {
      runOpposition();
      /* end-of-turn checks */
      if (S.po >= 4) changePC(1, 'Public Order still Calm at turn end');
      if (S.disturbanceTurn !== null && S.turn > S.disturbanceTurn && S.po <= 2) {
        S.busy = false;
        return endMission('Visible disturbance unresolved', 'Public Order was not reduced before the end of the following turn (doc section 4).');
      }
      if (S.turn >= S.maxTurns) {
        S.busy = false; S.ended = true;
        var ok = Object.keys(S.comp).filter(function (k) { return S.comp[k] >= 70; }).length;
        qs('#endTitle').textContent = 'Operational window closed';
        qs('#endText').textContent = 'Turn ' + S.maxTurns + ' of ' + S.maxTurns + ' complete. PC ' + S.pc + '/100, Public Order ' + poName(S.po) + ', ' + ok + ' of 6 locations at 70% compliance or better. Objective scoring is not yet defined in the design document.';
        log('Operational window closed.');
        renderAll(); showModal(endModal);
        return;
      }
      S.turn++;
      Object.keys(S.ops).forEach(function (id) { var o = S.ops[id]; o.mp = 4; o.dir = null; o.targets = []; });
      S.busy = false;
      log('Movement Phase started. Turn ' + S.turn + ' of ' + S.maxTurns + '.');
      setPhase('movement');
    }, 1100);
  }

  function primaryAction() {
    if (S.busy || S.ended) return;
    if (S.phase === 'movement') endMovement();
    else if (S.phase === 'directive') { if (allDecided()) lockDirectives(); }
    else if (S.phase === 'resolution') continueTurn();
  }

  /* -------------------------------------------------------------- movement */
  function selectOp(id) {
    if (S.busy || S.ended) return;
    if (S.phase === 'movement') {
      S.selected = (S.selected === id) ? null : id;
      renderAll();
    } else if (S.phase === 'directive') {
      var op = S.ops[id];
      S.selected = id;
      if (!op.targets.length) { hint(op.id + ' has no adjacent target this turn.'); }
      else if (op.dir) { hint(op.id + ' has already locked a directive this turn.'); }
      else openDirective(op);
      renderAll();
    } else { S.selected = id; renderAll(); }
  }

  function moveSelected(c, r) {
    var op = S.ops[S.selected];
    if (!op || S.busy || S.phase !== 'movement') return;
    var reach = reachable(op), k = key(c, r);
    if (reach.dist[k] === undefined || reach.dist[k] === 0) return;
    var path = [], cur = k;
    while (cur) { var p = cur.split(','); path.unshift({ c: +p[0], r: +p[1] }); cur = reach.prev[cur]; }
    var cost = reach.dist[k], fromName = nearestSite(op.c, op.r).name;
    S.busy = true;
    var i = 1;
    (function step() {
      if (i >= path.length) {
        op.mp -= cost; S.busy = false;
        computeVision();
        log(op.id + ' moves to ' + String.fromCharCode(65 + op.c) + (op.r + 1) + ' (' + cost + ' MP).');
        renderAll();
        return;
      }
      op.c = path[i].c; op.r = path[i].r; i++;
      renderTokens(); computeVision(); renderFog();
      setTimeout(step, 85);
    })();
  }

  /* ---------------------------------------------------------------- modals */
  var dirModal, rulesModal, endModal, activeModal = null, pendingModal = null;
  function showModal(m) {
    if (activeModal && activeModal !== m) { pendingModal = m; activeModal.hide(); return; }
    activeModal = m; m.show();
  }
  function wireModal(elm, m) {
    elm.addEventListener('hidden.bs.modal', function () {
      if (activeModal === m) activeModal = null;
      if (pendingModal) { var p = pendingModal; pendingModal = null; activeModal = p; p.show(); }
    });
  }

  var dirCtx = null;
  function openDirective(op) {
    dirCtx = { op: op, targetIdx: 0 };
    renderDirectiveModal();
    showModal(dirModal);
  }
  function renderDirectiveModal() {
    var op = dirCtx.op, t = op.targets[dirCtx.targetIdx], site = SITES[t.siteId], role = ROLE[op.role];
    qs('#dirTitle').innerHTML =
      '<span class="dm-badge" style="--c:' + op.color + '"><img src="' + ASSET + role.img + '" alt="" style="transform:scale(' + role.zoom + ')"></span>' +
      '<span class="dm-who"><b>' + op.id + ' • ' + esc(op.name.toUpperCase()) + '</b><small>' + role.label + '</small></span>' +
      '<span class="dm-arrow">&rarr;</span>' +
      '<span class="dm-target"><b>' + esc(t.name) + '</b><small>' + (t.kind === 'site' ? 'Location' : (t.kind === 'organiser' ? 'Agitator' : t.kind === 'group' ? 'Group token' : 'Official')) + ' &middot; ' + esc(site.name) + ' compliance ' + S.comp[site.id] + '%' + (t.adjacent ? '' : ' &middot; observed, not adjacent') + '</small></span>';
    var tabs = qs('#dirTargets');
    tabs.innerHTML = '';
    if (op.targets.length > 1) {
      op.targets.forEach(function (tg, i) {
        var b = el('button', 'dm-tab' + (i === dirCtx.targetIdx ? ' is-on' : ''), esc(tg.name));
        b.type = 'button'; b.dataset.i = i; tabs.appendChild(b);
      });
      tabs.classList.remove('d-none');
    } else tabs.classList.add('d-none');
    var opts = optionsFor(op, t), body = qs('#dirOptions');
    body.innerHTML = '';
    var sup = [];
    if (opts.length) {
      opts.forEach(function (o) {
        var s = supportsFor(op, o, t.siteId), risk = effectiveRisk(o, s);
        sup = s;
        var row = el('button', 'dm-opt');
        row.type = 'button'; row.dataset.opt = o.id;
        row.innerHTML =
          '<span class="dm-opt-main"><b>' + esc(o.title) + '</b><small>' + esc(o.preview) + (s.length ? ' <em>(' + esc(s[0].toLowerCase()) + ')</em>' : '') + '</small></span>' +
          '<span class="dm-opt-meta"><span class="rb rb-' + risk + '">' + RISK_LABEL[risk] + (risk !== o.risk ? ' &darr;' : '') + '</span>' +
          '<span class="pcc' + (o.pc ? '' : ' is-none') + '">' + (o.pc ? '&minus;' + o.pc + ' PC' : 'No PC') + '</span></span>';
        body.appendChild(row);
      });
    } else {
      body.appendChild(el('div', 'dm-empty', 'No options currently qualify for this target. Requirements that are not met are omitted.'));
    }
    var pass = el('button', 'dm-opt dm-pass');
    pass.type = 'button'; pass.dataset.opt = 'pass';
    pass.innerHTML = '<span class="dm-opt-main"><b>Pass</b><small>No directive this turn. No cost.</small></span><span class="dm-opt-meta"><span class="rb rb-none">&mdash;</span><span class="pcc is-none">No PC</span></span>';
    body.appendChild(pass);
    var mods = qs('#dirMods'), list = supportsFor(op, null, t.siteId);
    mods.innerHTML = list.length ? '<b>Modifiers</b> ' + list.map(esc).join(' &middot; ') : '<b>Modifiers</b> none';
    qs('#dirPC').textContent = 'PC ' + S.pc;
  }

  function lockChoice(optId) {
    var op = dirCtx.op, t = op.targets[dirCtx.targetIdx];
    if (optId === 'pass') { op.dir = { pass: true, title: 'Pass' }; log(op.id + ' passes this turn.'); }
    else {
      var o = OPT[optId];
      if (o.pc) { S.pc = clamp(S.pc - o.pc, 0, S.pcMax); log('PC -' + o.pc + ' paid on lock (' + o.title + ').', 'bad'); }
      op.dir = { optId: optId, title: o.title, siteId: t.siteId, targetId: t.id, target: { c: t.c, r: t.r }, pass: false };
      if (optId === 'p_counter') S.countersign[t.siteId] = true;
      if (o.presence) S.presence[t.siteId] = true;
      log(op.id + ' locks: ' + o.title + ' (' + t.name + ').');
    }
    dirModal.hide();
    renderAll();
  }

  /* ----------------------------------------------------------------- hint */
  var hintTimer = null;
  function hint(text) { var h = qs('#hint'); h.textContent = text; h.classList.add('is-on'); clearTimeout(hintTimer); hintTimer = setTimeout(function () { h.classList.remove('is-on'); updateHint(); }, 2600); }
  function updateHint() {
    var h = qs('#hint');
    var msg = {
      movement: S.selected ? 'Click a highlighted cell to move. ' + S.ops[S.selected].id + ' has ' + S.ops[S.selected].mp + ' MP.' : 'Select an operative, then click a highlighted cell to move.',
      directive: allDecided() ? 'All directives chosen. Lock Directives to resolve.' : 'Select an operative next to a target to choose a directive.',
      resolution: 'Resolution complete. Review the Mission Log, then Continue.',
      opposition: 'Opposition is acting.'
    }[S.phase];
    h.textContent = msg; h.classList.add('is-on');
  }

  /* ------------------------------------------------------------- rendering */
  var board, cellsEl, tokensEl, npcEl, fogDark, fogDim, markersEl, ghostsEl;

  function fit() {
    var stage = qs('#stage'), pad = 14;
    var w = stage.clientWidth - pad * 2, h = stage.clientHeight - pad * 2, ar = 1316 / 824;
    var bw = Math.min(w, h * ar), bh = bw / ar;
    board.style.width = bw + 'px'; board.style.height = bh + 'px';
    board.style.setProperty('--u', (bw / 100) + 'px');
  }

  function buildBoard() {
    board = qs('#board');
    ghostsEl = qs('#ghosts'); cellsEl = qs('#cells'); markersEl = qs('#markers'); npcEl = qs('#npcs');
    tokensEl = qs('#optokens'); fogDark = qs('#fogDark'); fogDim = qs('#fogDim');
    /* ghost patches hide the image's baked-in A1..D4 markers once operatives move away */
    OPDEF.forEach(function (d) {
      var g = el('div', 'ghost'); g.style.left = (d.fx * 100) + '%'; g.style.top = (d.fy * 100) + '%'; ghostsEl.appendChild(g);
      var gl = el('div', 'ghost ghost-l'); gl.style.left = (d.fx * 100) + '%'; gl.style.top = (d.fy * 100) + '%'; ghostsEl.appendChild(gl);
    });
    /* cells */
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var cell = el('div', 'cell');
      cell.dataset.c = c; cell.dataset.r = r; cell.dataset.t = tile(c, r);
      cellsEl.appendChild(cell);
    }
    /* site markers: positioned exactly over the baked-in markers */
    Object.keys(SITES).forEach(function (k) {
      var s = SITES[k], m = el('div', 'site tone-' + s.tone);
      m.style.left = (s.fx * 100) + '%'; m.style.top = (s.fy * 100) + '%'; m.dataset.id = s.id;
      m.innerHTML = '<span class="site-ring">' + icon(s.icon, 22) + '</span><span class="site-cap">' + s.name.toUpperCase() + '</span>';
      markersEl.appendChild(m);
    });
    /* NPC tokens */
    S.npcs.forEach(function (n) {
      var t = el('div', 'npc npc-' + n.kind); t.dataset.id = n.id; t.title = n.name;
      t.innerHTML = '<span>' + n.tag + '</span><i class="ag">!</i>';
      npcEl.appendChild(t);
    });
    /* operative tokens */
    Object.keys(S.ops).forEach(function (id) {
      var o = S.ops[id], t = el('button', 'optok'); t.type = 'button'; t.dataset.id = id; t.style.setProperty('--c', o.color);
      t.title = id + ' • ' + o.name + ' (' + ROLE[o.role].label + ')';
      t.innerHTML = '<span class="ring">' + id + '</span><span class="cap">' + id + '</span><span class="lk"></span>';
      tokensEl.appendChild(t);
    });
  }

  function pos(elm, c, r) { elm.style.left = ((c + 0.5) / COLS * 100) + '%'; elm.style.top = ((r + 0.5) / ROWS * 100) + '%'; }

  function renderTokens() {
    qsa('.optok').forEach(function (t) {
      var o = S.ops[t.dataset.id]; pos(t, o.c, o.r);
      t.classList.toggle('is-sel', S.selected === o.id);
      t.classList.toggle('needs', S.phase === 'directive' && o.targets.length > 0 && !o.dir);
      t.classList.toggle('locked', !!o.dir && !o.dir.pass);
      t.classList.toggle('passed', !!o.dir && !!o.dir.pass);
      qs('.lk', t).textContent = o.dir ? (o.dir.pass ? '\u2013' : '\u2713') : '';
    });
    qsa('.npc').forEach(function (t) {
      var n = S.npcs.filter(function (x) { return x.id === t.dataset.id; })[0];
      pos(t, n.c, n.r);
      var vis = !n.removed && S.explored[key(n.c, n.r)];
      t.classList.toggle('is-hidden', !vis);
      t.classList.toggle('is-agit', !!n.agitated);
    });
  }

  function renderFog() {
    var cv = document.createElement('canvas'); cv.width = COLS; cv.height = ROWS;
    var cx = cv.getContext('2d'), dim = document.createElement('canvas'); dim.width = COLS; dim.height = ROWS;
    var dx = dim.getContext('2d');
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var k = key(c, r), expl = S.explored[k] && tile(c, r) !== 'x', vis = S.visible[k];
      if (!expl) { cx.fillStyle = 'rgba(0,0,0,' + (tile(c, r) === 'x' ? '1' : '0.9') + ')'; cx.fillRect(c, r, 1, 1); }
      else if (!vis) { dx.fillStyle = 'rgba(0,0,0,0.24)'; dx.fillRect(c, r, 1, 1); }
    }
    fogDark.style.webkitMaskImage = fogDark.style.maskImage = 'url(' + cv.toDataURL() + ')';
    fogDim.style.webkitMaskImage = fogDim.style.maskImage = 'url(' + dim.toDataURL() + ')';
  }

  function renderCells() {
    var op = (S.phase === 'movement' && S.selected) ? S.ops[S.selected] : null;
    var reach = op ? reachable(op) : null;
    var tgt = {};
    if (S.phase === 'directive' && S.selected) S.ops[S.selected].targets.forEach(function (t) { tgt[key(t.c, t.r)] = true; });
    qsa('.cell').forEach(function (cell) {
      var c = +cell.dataset.c, r = +cell.dataset.r, k = key(c, r);
      var d = reach ? reach.dist[k] : undefined;
      cell.classList.toggle('reach', d !== undefined && d > 0);
      cell.classList.toggle('reach2', d !== undefined && d > 0 && tile(c, r) === 'p');
      cell.classList.toggle('is-origin', !!op && op.c === c && op.r === r);
      cell.classList.toggle('is-target', !!tgt[k]);
      if (d !== undefined && d > 0) cell.setAttribute('data-cost', d); else cell.removeAttribute('data-cost');
    });
  }

  function pulse(id, ok) {
    var t = qs('.optok[data-id="' + id + '"]'); if (!t) return;
    t.classList.remove('pulse-ok', 'pulse-bad'); void t.offsetWidth; t.classList.add(ok ? 'pulse-ok' : 'pulse-bad');
  }

  function zoneOf(o) {
    if (o.r <= 4) return 'Northside Grid';
    if (o.c <= 10) return 'Westbridge';
    if (o.r <= 7) return 'Downtown District';
    return 'Civic Center';
  }

  function renderHeader() {
    qs('#hPC').textContent = S.pc + ' / ' + S.pcMax;
    qs('#hInf').textContent = S.influence;
    qs('#hTime').textContent = 'Day ' + S.day + ' \u2013 ' + fmtTime();
  }

  var PHASE_NAME = { movement: 'MOVEMENT PHASE', directive: 'DIRECTIVE PHASE', resolution: 'RESOLUTION PHASE', opposition: 'OPPOSITION TURN' };
  function renderPhase() {
    var name = PHASE_NAME[S.phase];
    qs('#phName').textContent = name;
    qs('#phTurn').textContent = 'TURN ' + S.turn + ' OF ' + S.maxTurns;
    qs('#phWho').textContent = S.phase === 'opposition' ? 'Opposition' : 'Player';
    var dots = qs('#turnDots'); dots.innerHTML = '';
    for (var i = 1; i <= S.maxTurns; i++) {
      var d = el('i', 'td' + (i < S.turn ? ' done' : '') + (i === S.turn ? ' cur' : ''));
      dots.appendChild(d);
    }
    qsa('#phSteps li').forEach(function (li) {
      var order = ['movement', 'directive', 'resolution', 'opposition'], i = order.indexOf(li.dataset.p), cur = order.indexOf(S.phase);
      li.classList.toggle('cur', i === cur); li.classList.toggle('done', i < cur);
    });
  }

  function renderPC() {
    var pct = Math.round(S.pc / S.pcMax * 100);
    qs('#pcBar').style.width = pct + '%';
    qs('#pcBar').classList.toggle('low', pct < 25);
    qs('#pcVal').textContent = S.pc + ' / ' + S.pcMax;
    qs('#pcPct').textContent = pct + '%';
    qs('#pcZero').classList.toggle('d-none', S.pc > 0);
    renderHeader();
  }

  function renderPO() {
    var box = qs('#poList'); box.innerHTML = '';
    PO_LEVELS.forEach(function (l) {
      var row = el('div', 'po-row' + (l.lvl === S.po ? ' cur' : '') + (l.lvl > S.po ? ' above' : ''));
      row.innerHTML = '<b>' + l.lvl + '</b><span class="po-line">' + (l.lvl === S.po ? '<i class="warn">\u26A0</i>' : '') + '<em></em>' + (l.lvl === S.po ? '<i class="warn">\u26A0</i>' : '') + '</span><span class="po-name">' + l.name + '</span>';
      box.appendChild(row);
    });
  }

  function renderOps() {
    var box = qs('#opList'); box.innerHTML = '';
    Object.keys(S.ops).forEach(function (id) {
      var o = S.ops[id], role = ROLE[o.role];
      var row = el('div', 'op-row' + (S.selected === id ? ' sel' : ''));
      row.dataset.id = id;
      var state = '';
      if (S.phase === 'movement') state = '<span class="chip">MP ' + o.mp + '/4</span>';
      else if (S.phase === 'directive') {
        if (!o.targets.length) state = '<span class="chip dim">No target</span>';
        else if (o.dir) state = '<span class="chip ok">' + (o.dir.pass ? 'Passed' : 'Locked') + '</span>';
        else state = '<span class="chip warn">Choose</span>';
      } else if (o.dir && !o.dir.pass) state = '<span class="chip ok">Filed</span>';
      var lockLine = (o.dir && !o.dir.pass && S.phase !== 'movement') ? '<span class="op-lock">' + esc(o.dir.title) + '</span>' : '';
      var low = o.pct < 50;
      row.innerHTML =
        '<span class="op-badge" style="--c:' + o.color + '"><img src="' + ASSET + role.img + '" alt="" style="transform:scale(' + role.zoom + ')"></span>' +
        '<span class="op-main"><span class="op-name">' + id + ' &bull; ' + esc(o.name.toUpperCase()) + '</span>' +
        '<span class="op-loc">' + zoneOf(o) + ' &middot; <span class="op-role">' + role.label + '</span></span>' +
        '<span class="op-st">' + state + lockLine + '</span></span>' +
        '<span class="op-timer" title="Placeholder from the reference image (not defined in the design doc)"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + o.timer + '</span>' +
        '<span class="op-pct" title="Placeholder readiness from the reference image (not defined in the design doc)"><span class="pv">' + o.pct + '%</span><span class="bar' + (low ? ' low' : '') + '"><i style="width:' + o.pct + '%"></i></span></span>' +
        (low ? '<span class="op-warn">\u26A0</span>' : '');
      box.appendChild(row);
    });
  }

  function renderLocs() {
    var box = qs('#locList'); box.innerHTML = '';
    Object.keys(SITES).forEach(function (k) {
      var s = SITES[k], v = S.comp[k];
      var row = el('div', 'loc-row' + (S.intel[k] ? ' intel' : ''));
      row.innerHTML = '<span class="loc-n">' + s.name + (S.intel[k] ? ' <em title="Scout observation on file">\u25C9</em>' : '') + '</span><span class="bar"><i style="width:' + v + '%"></i><u style="left:70%"></u></span><span class="loc-v">' + v + '%</span>';
      box.appendChild(row);
    });
  }

  function renderLog() {
    var box = qs('#logList'); if (!box) return;
    box.innerHTML = '';
    S.log.slice(0, 40).forEach(function (e) {
      var li = el('li', e.kind ? 'lg-' + e.kind : '');
      li.innerHTML = '<time>' + e.t + '</time><span>' + esc(e.text) + '</span>';
      box.appendChild(li);
    });
  }

  function renderBottom() {
    var label = PHASE_NAME[S.phase];
    qs('#bbPhase').textContent = label;
    var mid = qs('#bbMid'), btn = qs('#primaryBtn'), txt = qs('#primaryTxt');
    var html = '';
    if (S.phase === 'movement') {
      var sel = S.selected ? S.ops[S.selected] : null;
      var mp = sel ? sel.mp : 0;
      html = '<div class="mp-lab">Movement Points' + (sel ? ' <small>' + sel.id + ' &middot; ' + ROLE[sel.role].label + '</small>' : '') + '</div>' +
        '<div class="mp-row"><span class="mp-num">' + (sel ? mp + ' / 4' : '\u2013 / 4') + '</span><span class="pips">' +
        [0, 1, 2, 3].map(function (i) { return '<i class="pip' + (sel && i < mp ? ' on' : '') + '"></i>'; }).join('') + '</span></div>';
      txt.textContent = 'END MOVEMENT'; btn.disabled = S.busy || S.ended;
    } else if (S.phase === 'directive') {
      var act = activeOps(), done = act.filter(function (o) { return !!o.dir; }).length;
      html = '<div class="mp-lab">Directives</div><div class="mp-row"><span class="mp-num">' + done + ' / ' + act.length + '</span><span class="pips">' +
        (act.length ? act.map(function (o) { return '<i class="pip sq' + (o.dir ? ' on' : '') + '" title="' + o.id + '"></i>'; }).join('') : '<small class="muted">none required</small>') + '</span></div>';
      txt.textContent = 'LOCK DIRECTIVES'; btn.disabled = !allDecided() || S.busy || S.ended;
    } else if (S.phase === 'resolution') {
      html = '<div class="mp-lab">Resolution order</div><div class="mp-row"><span class="order">Talker &rsaquo; Paper &rsaquo; Enforcer &rsaquo; Scout</span></div>';
      txt.textContent = 'CONTINUE'; btn.disabled = S.busy || S.ended;
    } else {
      html = '<div class="mp-lab">Opposition</div><div class="mp-row"><span class="order">Organisers &rsaquo; Crowds &rsaquo; Officials</span></div>';
      txt.textContent = 'OPPOSITION\u2026'; btn.disabled = true;
    }
    mid.innerHTML = html;
  }

  function renderAll() {
    renderHeader(); renderPhase(); renderPC(); renderPO(); renderOps(); renderLocs(); renderLog();
    renderTokens(); renderCells(); renderFog(); renderBottom(); updateHint();
  }

  /* ---------------------------------------------------------------- wiring */
  function wire() {
    qs('#primaryBtn').addEventListener('click', primaryAction);
    qs('#cells').addEventListener('click', function (e) {
      var cell = e.target.closest('.cell'); if (!cell) return;
      var c = +cell.dataset.c, r = +cell.dataset.r, o = opAt(c, r);
      if (o) return selectOp(o.id);
      if (S.phase === 'movement' && S.selected) {
        if (cell.classList.contains('reach')) moveSelected(c, r);
        else { S.selected = null; renderAll(); }
      }
    });
    qs('#optokens').addEventListener('click', function (e) {
      var t = e.target.closest('.optok'); if (t) selectOp(t.dataset.id);
    });
    qs('#opList').addEventListener('click', function (e) {
      var row = e.target.closest('.op-row'); if (row) selectOp(row.dataset.id);
    });
    qs('#dirOptions').addEventListener('click', function (e) {
      var b = e.target.closest('.dm-opt'); if (b) lockChoice(b.dataset.opt);
    });
    qs('#dirTargets').addEventListener('click', function (e) {
      var b = e.target.closest('.dm-tab'); if (!b) return;
      dirCtx.targetIdx = +b.dataset.i; renderDirectiveModal();
    });
    qsa('[data-act="rules"]').forEach(function (b) { b.addEventListener('click', function () { showModal(rulesModal); }); });
    qs('#actReset').addEventListener('click', function () { location.reload(); });
    qs('#endReset').addEventListener('click', function () { location.reload(); });
    var mode = 0, modes = ['grid-sub', 'grid-types', 'grid-off'];
    board.classList.add(modes[0]);
    qs('#actGrid').addEventListener('click', function () {
      board.classList.remove(modes[mode]); mode = (mode + 1) % modes.length; board.classList.add(modes[mode]);
    });
    qs('#logToggle').addEventListener('click', function () { qs('#logCard').classList.toggle('collapsed'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !activeModal && S.phase === 'movement' && S.selected) { S.selected = null; renderAll(); }
    });
    window.addEventListener('resize', fit);
  }

  function init() {
    buildBoard();
    wire();
    dirModal = new bootstrap.Modal(qs('#dirModal'));
    rulesModal = new bootstrap.Modal(qs('#rulesModal'));
    endModal = new bootstrap.Modal(qs('#endModal'), { backdrop: 'static', keyboard: false });
    wireModal(qs('#dirModal'), dirModal); wireModal(qs('#rulesModal'), rulesModal); wireModal(qs('#endModal'), endModal);
    S.log = [
      { t: '09:05', text: 'Public Order degraded to TENSE. (CIVIC CENTER)', kind: 'bad' },
      { t: '09:18', text: 'B2 acquired intel at Media Tower.', kind: '' },
      { t: '09:32', text: 'Movement Phase started.', kind: '' }
    ];
    computeVision();
    fit();
    renderAll();
    fit();
    window.__compliance = { state: S, seed: seedState };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
