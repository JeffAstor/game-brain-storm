/**
 * Game screen: the mock-up layout (header, board, sidebar, bottom bar) driven by the mission JSON.
 * This file is the controller. It owns the UI state (selection, busy flag), calls the pure rules/phases
 * modules to change the game state, then re-renders with the ui/ view modules.
 */
import { LOGO_SVG, CLOCK_SVG, PC_SVG, ORDER_SVG, MOVE_SVG } from '../ui/icons.js';
import { qs, qsa, esc } from '../ui/dom.js';
import { openModal, confirmModal } from '../ui/modal.js';
import { RULES_HTML } from '../ui/rulesHtml.js';
import { createBoardView } from '../ui/boardView.js';
import * as view from '../ui/sidebar.js';
import { createState, applyStart, opAt, logLine } from '../game/state.js';
import * as R from '../game/rules.js';
import * as P from '../game/phases.js';
import { newSeed } from '../game/seed.js';
import * as SQ from '../game/squad.js';
import { tipAttr, hideTips } from '../ui/tooltips.js';
import { playResolution } from '../ui/resolutionPopup.js';
import { renderNpcPanel, clearPanelPops } from '../ui/npcPanel.js';
import { heatEffects, publicOrderStart, alertBand } from '../game/metrics.js';
import { applyPrep, prepareMission } from '../game/mission.js';
import { timerHtml, timersFor } from '../ui/timer.js';

const TEMPLATE = (m) => `
<div class="app-game">
  <header class="topbar">
    <div class="logo">${LOGO_SVG(34)}<div><b>COMPLIANCE</b><small>${esc(m.name.toUpperCase())}</small></div></div>
    <div class="stat"${tipAttr('pc')}>${PC_SVG}<div><small>${esc(m.scales.pc.name)}</small><b id="hPC"></b></div></div>
    <div class="stat"${tipAttr('po')}>${ORDER_SVG}<div><small>${esc(m.scales.publicOrder.label)}</small><b id="hPO"></b></div></div>
    <div class="stat"${tipAttr('time')}>${CLOCK_SVG}<div><small>Time</small><b id="hTime"></b></div></div>
    <div class="stat"><div><small>Mission</small><b id="hMis"></b></div></div>
    <div class="stat"><div><small>Turn</small><b id="hTurn"></b></div></div>
    <span class="chip bad d-none" id="hInquiry">Inquiry</span>
    <button class="help" type="button" data-act="rules" title="Rules reference" aria-label="Rules reference">?</button>
  </header>

  <div class="play">
    <main class="stage" id="stage">
      <div class="stage-bar" id="stageBar">
        <div id="scriptBanner" class="is-empty"></div>
        <div class="board-legend" aria-label="Map key">
          <span class="lg-chip"${tipAttr('fog')}><i class="lg-fog"></i>Fog of war</span>
          <span class="lg-chip"${tipAttr('adjacency')}><i class="lg-adj"></i>Adjacent</span>
          <span class="lg-chip"${tipAttr('terrain')}><i class="lg-terr"></i>Difficult terrain</span>
          <span class="lg-chip"${tipAttr('los')}><i class="lg-los"></i>Line of sight</span>
        </div>
      </div>
      <div class="board-fit">
      <div class="board grid-sub" id="board">
        <div class="map-art"></div>
        <div class="props" id="props"></div>
        <div class="cells" id="cells"></div>
        <div class="markers" id="markers"></div>
        <div class="npcs" id="npcs"></div>
        <div class="fog"><div class="fog-dim" id="fogDim" style="position:absolute"></div><div class="fog-dark" id="fogDark" style="position:absolute"></div></div>
        <div class="optokens" id="optokens"></div>
      </div>
      </div>
      <div class="hint" id="hint"></div>
    </main>

    <aside class="sidebar">
      <section class="card2">
        <h6><span${tipAttr('phase')}>Phase &amp; Turn</span> <span class="ph-pill" id="phName"></span></h6>
        <div class="turn-row"><span id="phTurn"${tipAttr('turn')}></span><span class="turn-dots" id="turnDots"></span></div>
        <ul class="ph-steps" id="phSteps"><li data-p="movement"${tipAttr('phase.movement')}>Movement</li><li data-p="directive"${tipAttr('phase.directive')}>Directive</li><li data-p="resolution"${tipAttr('phase.resolution')}>Resolution</li><li data-p="opposition"${tipAttr('phase.opposition')}>Opposition</li></ul>
        <div class="ph-who">Turn of: <span id="phWho">Operatives</span></div>
      </section>
      <section class="card2">
        <h6><span${tipAttr('pc')}>${esc(m.scales.pc.name)}</span></h6>
        <div class="pc-row"${tipAttr('pc.bar')}><span class="bar"><i id="pcBar"></i></span><span class="v" id="pcVal"></span><span class="p" id="pcPct"></span></div>
        <span class="cover-blown d-none" id="pcZero"${tipAttr('pc')}>RSO INFORMED</span>
      </section>
      <section class="card2"><h6><span${tipAttr('po')}>${esc(m.scales.publicOrder.label)}</span></h6><div id="poList"></div></section>
      <section class="panel alert-strip" id="alertCard"></section>
      <section class="heat-warn d-none" id="heatCard"></section>
      <section class="panel d-none" id="districtCard"></section>
      <div id="npcDock"></div>
      <section class="panel d-none" id="carbonBox"></section>
      <section class="card2"><h6>Operatives <span id="opCount"></span></h6><div id="opList"></div></section>
      <section class="card2"><h6><span${tipAttr('routes')}>Objective &middot; any one route</span></h6><div id="routeList"></div><div id="debriefList"></div></section>
      <section class="card2"><h6><span${tipAttr('compliance')}>People &middot; Compliance</span></h6><div id="locList"></div></section>
      <section class="card2" id="logCard">
        <button class="log-head" id="logToggle" type="button"><span>Assignment log</span>
          <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 9l7 7 7-7"/></svg></button>
        <ul class="log-list" id="logList"></ul>
      </section>
    </aside>
  </div>

  <footer class="bottombar">
    <div class="bb-phase" id="bbPhaseBox"><small>CURRENT PHASE</small><b id="bbPhase"></b></div>
    <div class="bb-mid" id="bbMid"></div>
    <div class="bb-right">
      <div class="dropup" id="travelMenu"></div>
      <button class="primary" id="primaryBtn" type="button">${MOVE_SVG}<span id="primaryTxt"></span></button>
      <div class="dropup">
        <button class="kebab" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Menu">&#8942;</button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><button class="dropdown-item" type="button" data-act="rules">Rules reference</button></li>
          <li><button class="dropdown-item" type="button" id="actGrid">Cycle grid overlay</button></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item" type="button" id="actRestart">Restart assignment</button></li>
          <li><button class="dropdown-item" type="button" id="actQuit">Return to title</button></li>
        </ul>
      </div>
    </div>
  </footer>
</div>`;

export function mount(root, ctx, params = {}) {
  const { missionId, squad } = params;
  const found = ctx.missions.find(x => x.id === missionId);
  const base = found && found.locations ? prepareMission(found) : found;
  // Squad missions need a confirmed selection; without one, go and choose.
  if (SQ.hasSquad(base) && !(squad && SQ.squadStatus(base, squad).valid)) { ctx.go('squad', { missionId }); return; }
  const mission = SQ.buildMission(base, squad || []);
  const seed = newSeed();
  const s = createState(mission, ctx.catalog, seed, ctx.props);
  const dep = (ctx.campaign && ctx.campaign.deployment) || {};
  if (dep.district) {
    s.mission.district = { ...s.mission.district, ...dep.district };
    if (s.mission.scales.publicOrder.fromUnrest) {
      s.po = publicOrderStart(dep.district.unrest);
      s.stats.poLowest = s.po;
    }
  }
  if (typeof params.budget === 'number') { s.pc = params.budget; s.budget = params.budget; }
  else s.budget = s.pc;
  if (typeof params.heat === 'number') {
    s.heat = params.heat;
    s.dayStartHeat = params.dayStartHeat ?? s.heat;
    s.heatGainedToday = params.gainedToday || 0;
    s.directed = !!params.directed;
    if (!params.replay) s.alert += heatEffects(s.heat).alertAtStart;
  }
  const heatFloor = s.mission.campaign && s.mission.campaign.heatStart && s.mission.campaign.heatStart.atLeast;
  if (heatFloor != null) s.heat = Math.max(s.heat, heatFloor);
  s.campaign = ctx.campaign || null;
  if (ctx.campaign && ctx.campaign.flags) { Object.assign(s.flags, ctx.campaign.flags); applyStart(s); }
  if (ctx.campaign && ctx.campaign.macros && ctx.campaign.macros.length) {
    const prep = applyPrep(s.mission, ctx.campaign.macros);
    for (const [id, value] of Object.entries(prep.compliance || {})) if (s.targets[id]) s.targets[id].compliance = value;
  }
  s.bannerOff = {};
  s.pulse = {};
  if (dep.alertBonus) s.alert += dep.alertBonus;
  s.wagesPaid = params.wages || 0;
  if (params.loadouts) {
    for (const id of Object.keys(params.loadouts)) if (s.ops[id]) s.ops[id].cards = params.loadouts[id];
  }
  if (ctx.campaign && ctx.campaign.squad) {
    for (const slot of ctx.campaign.squad) {
      const op = s.ops[slot.id];
      if (!op) continue;
      op.condition = slot.condition || op.condition;
      if (slot.exhausted) s.exhausted[slot.id] = { ...slot.exhausted };
    }
  }
  if (ctx.campaign && ctx.campaign.flags && ctx.campaign.flags.statement) s.po = Math.min(s.mission.scales.publicOrder.levels[0].level, s.po + 1);
  if (dep.district && (dep.district.control === 'Cooperative' || dep.district.control === 'Compliant')) {
    for (const id of s.targetOrder) if (s.targets[id].kind !== 'guard') s.targets[id].compliance = Math.min(100, s.targets[id].compliance + 10);
  }
  s.poStart = s.po;
  P.startMission(s);
  try {
    if (sessionStorage.getItem('tester') === '1') {
      window.__tester = {
        win() {
          for (const id of s.targetOrder) if (s.targets[id]) s.targets[id].compliance = 100;
          s.outcome = R.checkOutcome(s) || { result: 'win', reason: 'The route is complete.', route: 'persuasion' };
          ctx.go('result', { missionId, state: s, squad });
        },
        split() {
          const ids = s.opOrder;
          const boards = (s.mission.playLocations || []).filter(l => l.board);
          if (ids[1] && boards.length > 1) {
            s.ops[ids[1]].location = boards[1].id;
            s.ops[ids[1]].c = 1;
            s.ops[ids[1]].r = 1;
            if (!s.view) s.view = boards[0].id;
            R.switchView(s, boards[0].id);
          }
          if (typeof renderAll === 'function') renderAll();
        },
        where() {
          return {
            view: s.view,
            ops: s.opOrder.map(id => ({ id, location: s.ops[id].location, c: s.ops[id].c, r: s.ops[id].r })),
            boards: (s.mission.playLocations || []).filter(l => l.board).map(l => l.id),
          };
        },
      };
    }
  } catch (e) { /* sessionStorage is unavailable in some embeds */ }
  const lastId = ctx.campaign && ctx.campaign.missions && ctx.campaign.missions[ctx.campaign.missions.length - 1];
  if (ctx.campaign && ctx.campaign.consequences && ctx.campaign.consequences.length && mission.id === lastId) {
    const extra = ctx.campaign.consequences.map(c => ({ id: c.id, name: c.name, text: 'Brought forward from an earlier assignment.', effect: 'alert' }));
    s.mission = { ...s.mission, locationDeck: [...(s.mission.locationDeck || []), ...extra] };
    logLine(s, 'Consequence cards on the file: ' + ctx.campaign.consequences.map(c => c.name).join(', ') + '.');
    s.alert = Math.min(5, s.alert + Math.min(2, ctx.campaign.consequences.length));
  }
  if (dep.surveil) {
    for (const id of s.targetOrder) { s.targets[id].resolveRevealed = true; s.targets[id].tagsRevealed = true; }
    for (let r = 0; r < s.mission.map.size.rows; r++) for (let c = 0; c < s.mission.map.size.cols; c++) {
      s.explored[c + ',' + r] = true; s.visible[c + ',' + r] = true;
    }
  }
  logLine(s, `Random seed ${seed}.`);
  root.innerHTML = `<div class="screen game-screen">${TEMPLATE(mission)}</div>`;
  const locs = (s.mission.playLocations || []).filter(l => l.board);
  if (locs.length > 1) {
    const bar = document.createElement('div');
    bar.id = 'locBar';
    bar.className = 'd-flex flex-wrap gap-1 px-2 py-1';
    qs('.screen', root).prepend(bar);
  }

  // UI-only state (not part of the game state): which operative is selected, whether an animation is running.
  // compShown: per-target compliance to DISPLAY on the board while result pop-ups step through (null = live value).
  const ui = { selected: null, busy: false, pos: null, timers: [], compShown: null, ti: 0 };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); ui.timers.push(t); return t; };
  const board = createBoardView(root, s, { onCell, onToken }, ctx.props);
  let hintTimer = null;

  function renderCarbon(rootEl, state) {
    const box = qs('#carbonBox', rootEl);
    if (!box) return;
    const offer = state.carbonOffer;
    if (!offer) { box.classList.add('d-none'); box.innerHTML = ''; return; }
    const ids = R.carbonCopyCandidates(state, offer.targetId);
    box.classList.remove('d-none');
    box.innerHTML = `<h6>Carbon Copy</h6><p>A second person in the room who shares a tag. One step safer. A failed roll raises Alert.</p>` +
      (ids.length ? ids.map(id => `<button type="button" class="btn-ghost" data-cc="${id}">${state.targets[id].name}</button>`).join('') : '<p>No one else shares a tag.</p>') +
      `<button type="button" class="btn-plain" id="ccSkip">Let it pass</button>`;
    qsa('[data-cc]', box).forEach(b => b.addEventListener('click', () => { R.playCarbonCopy(state, b.dataset.cc); renderAll(); }));
    qs('#ccSkip', box).addEventListener('click', () => { state.carbonOffer = null; renderAll(); });
  }

  /* ------------------------------------------------------------ rendering */
  function paintLocations() {
    const bar = qs('#locBar', root);
    if (!bar) return;
    const held = {};
    for (const id of s.opOrder) { const o = s.ops[id]; if (o.location && !o.transit) held[o.location] = true; }
    bar.innerHTML = locs.map(l => {
      const alert = (s.alertByLoc && s.alertByLoc[l.id]) || 0;
      const band = alertBand(alert);
      const pulse = s.pulse && s.pulse[l.id] ? ' loc-pulse' : '';
      const foes = s.targetOrder.filter(id => { const t = s.targets[id]; return t && t.location === l.id && t.behaviour && !t.removed; }).length;
      return `<button type="button" class="loc-sw${l.id === s.view ? ' on' : ''}${pulse}" data-loc="${esc(l.id)}">${held[l.id] ? '<i class="loc-dot"></i>' : ''}<b>${esc(l.name)}</b><small>Alert ${alert} · ${esc(band.name)}</small><small>Opposition ${foes}</small></button>`;
    }).join('');
    s.pulse = {};
    bar.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => { s.camHold = true; R.switchView(s, btn.dataset.loc); renderAll(); }));
  }

  function paintBanner() {
    const el = qs('#scriptBanner', root);
    const ev = (s.mission.script || []).find(e => e.turn === s.turn && !(s.bannerOff && s.bannerOff[e.id]));
    if (!el) return;
    el.classList.remove('d-none');
    if (!ev) { el.classList.add('is-empty'); el.innerHTML = ''; return; }
    const chips = [];
    if (ev.heat) chips.push('Heat ' + (ev.heat > 0 ? '+' : '') + ev.heat);
    if (ev.siteCompliance) chips.push('Site ' + ev.siteCompliance);
    if (ev.alert) chips.push('Alert');
    if (ev.compliance) chips.push('Compliance');
    el.classList.remove('is-empty');
    el.innerHTML = `<p>${esc(String(ev.log || ev.id).replace(/\[NWB\]\s*/g, ''))}</p>${chips.length ? `<div class="banner-chips">${chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}<button type="button" id="bannerDismiss">Dismiss</button>`;
    qs('#bannerDismiss', el).onclick = () => { s.bannerOff[ev.id] = true; paintBanner(); board.fit(); };
  }

  function paintTravel() {
    const box = qs('#travelMenu', root);
    if (!box) return;
    const op = ui.selected && s.ops[ui.selected];
    const loc = op && (s.mission.playLocations || []).find(l => l.id === op.location);
    const exits = ((loc && loc.exits) || []).filter(e => e.to && e.to !== 'out' && e.to !== 'exit');
    if (!op || s.phase !== 'movement' || op.transit || !exits.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<button class="btn-plain" type="button" id="travelBtn">Travel</button><ul class="travel-list" hidden>${exits.map(e => {
      const dest = (s.mission.playLocations || []).find(l => l.id === e.to);
      return `<li><button type="button" data-exit="${esc(e.id)}">${esc((dest && dest.name) || e.to)} · arrives T${s.turn + (e.turns || 1)}</button></li>`;
    }).join('')}</ul>`;
    qs('#travelBtn', box).onclick = () => { const list = qs('.travel-list', box); list.hidden = !list.hidden; };
    box.querySelectorAll('[data-exit]').forEach(b => b.onclick = () => { R.travelOperative(s, op.id, b.dataset.exit); renderAll(); });
  }

  function paintTimers() {
    let el = qs('#timerDock', root);
    if (!el) {
      el = document.createElement('div');
      el.id = 'timerDock';
      const side = qs('.sidebar', root);
      if (side) side.prepend(el);
    }
    if (el) el.innerHTML = timersFor(s.mission, s).map(timerHtml).join('');
  }

  function renderAll() {
    if (s.turn > 1 && s.pulsedTurn !== s.turn) {
      s.pulse = s.pulse || {};
      for (const id of s.opOrder) {
        const loc = s.ops[id].location;
        if (loc && loc !== s.view) s.pulse[loc] = true;
      }
      s.pulsedTurn = s.turn;
    }
    paintLocations();
    paintBanner();
    paintTravel();
    paintTimers();
    hideTips();                                        // the hovered element is about to be replaced
    view.renderHeader(root, s); view.renderPhase(root, s); view.renderPC(root, s); view.renderPO(root, s);
    view.renderOps(root, s, ui); view.renderTargets(root, s); view.renderRoutes(root, s); view.renderLog(root, s);
    board.fit();
    board.renderTokens(ui);
    const sel = ui.selected ? s.ops[ui.selected] : null;
    board.renderCells(ui, s.phase === 'movement' && sel ? R.reachable(s, sel) : null);
    board.renderFog();
    view.renderBottom(root, s, ui);
    renderCarbon(root, s);
    renderNpcPanel(root, s, ui, {
      onAction: (optId, targetId) => { if (ui.selected) R.lockDirective(s, ui.selected, optId, targetId); renderAll(); },
      onTarget: i => { ui.ti = i; renderAll(); },
      onRefresh: () => renderAll(),
    });
    qs('#bbPhaseBox', root).dataset.tip = 'phase.' + (s.phase === 'opposition' ? 'opposition' : s.phase);
    setHint(view.hintFor(s, ui), false);
  }
  function setHint(text, temporary) {
    const h = qs('#hint', root); h.textContent = text; h.classList.add('is-on');
    clearTimeout(hintTimer);
    if (temporary) hintTimer = setTimeout(() => setHint(view.hintFor(s, ui), false), 2600);
  }

  /* ------------------------------------------------------------- selection */
  function selectOp(id) {
    if (ui.busy || s.outcome) return;
    const op = s.ops[id];
    if (s.phase === 'movement') { ui.selected = ui.selected === id ? null : id; renderAll(); }
    else if (s.phase === 'directive') {
      ui.selected = id; ui.ti = 0; renderAll();
      if (!op.targets.length) setHint(`${id} has no one in reach. The file stays empty until you move next to a person.`, true);
      else if (op.dir) setHint(`${id} has already locked a directive this turn.`, true);
      else setHint('The file is on the right. Choose an action, or open Basic actions.', true);
    } else { ui.selected = id; renderAll(); }
  }
  function onToken(id) { selectOp(id); }
  function onCell(c, r, cell) {
    const o = opAt(s, c, r);
    if (o) return selectOp(o.id);
    if (s.phase === 'movement' && ui.selected) {
      const op = s.ops[ui.selected];
      const dist = R.reachable(s, op).dist[c + ',' + r];
      if (dist > 0) moveSelected(c, r);
      else if (!opAt(s, c, r)) { ui.selected = null; renderAll(); }
    }
  }

  /** Animate the walk one cell at a time, then apply the move through the rules module. */
  function moveSelected(c, r) {
    const op = s.ops[ui.selected], reach = R.reachable(s, op);
    const path = R.pathTo(reach, op, c, r), id = op.id;
    ui.busy = true; ui.pos = { [id]: { c: op.c, r: op.r } };
    let i = 0;
    (function step() {
      if (i >= path.length) {
        ui.pos = null; ui.busy = false;
        R.moveOperative(s, id, c, r);
        logLine(s, `${id} moves to ${view.coord({ c, r })} (${reach.dist[`${c},${r}`]} MP).`);
        return renderAll();
      }
      ui.pos[id] = path[i++]; board.renderTokens(ui); later(step, 85);
    })();
  }

  /* ------------------------------------------------------------ phase flow */
  function primaryAction() {
    if (ui.busy) return;
    if (s.phase === 'movement') {
      P.endMovement(s); ui.selected = null; renderAll();
      // If nobody can act there is nothing to lock: show the empty directive phase, the player can lock to continue.
    } else if (s.phase === 'directive') {
      if (!P.canLock(s)) return;
      P.lockAndResolve(s); ui.selected = null;
      // Show each outcome as a pop-up; the NPC ring starts at the pre-resolution value and steps with each card.
      const recs = s.lastResolution;
      ui.busy = true;
      ui.compShown = {};
      for (const r of [...recs].reverse()) if (!r.isProp) ui.compShown[r.targetId] = r.compBefore;
      renderAll();
      playResolution(recs, s, r => { if (!r.isProp) ui.compShown[r.targetId] = r.compAfter; board.renderTokens(ui); board.pulse(r.opId, r.ok); if (!r.isProp) board.flashTarget(r.targetId, r.comp); })
        .then(() => { if (!alive) return; ui.busy = false; ui.compShown = null; renderAll(); });
    } else if (s.phase === 'resolution') {
      if (s.outcome) return ctx.go('result', { missionId, state: s, squad });
      ui.busy = true;
      const ev = P.runOpposition(s); renderAll();
      for (const e of ev) if (e.kind === 'undermine') board.flashTarget(e.target, e.comp);
      if (s.outcome) { later(() => ctx.go('result', { missionId, state: s, squad }), 1600); return; }
      later(() => {
        P.nextTurn(s);
        const arrived = s.justArrived || [];
        s.justArrived = [];
        if (arrived.length && !s.camHold) {
          const prefer = ui.selected && arrived.includes(ui.selected) ? ui.selected
            : arrived.find(id => s.ops[id].location && s.ops[id].location !== s.view) || arrived[0];
          if (s.ops[prefer] && s.ops[prefer].location) R.switchView(s, s.ops[prefer].location);
          s.camHold = true;
        }
        ui.busy = false;
        if (s.outcome) ctx.go('result', { missionId, state: s, squad });
        else renderAll();
      }, ev.length ? 1800 : 700);
    }
  }

  /* ---------------------------------------------------------------- modals */
  const showRules = () => openModal({ id: 'rulesModal', size: 'modal-lg modal-dialog-scrollable', title: 'Rules reference', body: RULES_HTML, footer: '<button type="button" class="btn-cancel" data-bs-dismiss="modal">Close</button>' });

  /* ---------------------------------------------------------------- wiring */
  qs('#primaryBtn', root).addEventListener('click', primaryAction);
  qs('#opList', root).addEventListener('click', e => { const row = e.target.closest('.op-row'); if (row) selectOp(row.dataset.id); });
  qs('#logToggle', root).addEventListener('click', () => qs('#logCard', root).classList.toggle('collapsed'));
  qsa('[data-act="rules"]', root).forEach(b => b.addEventListener('click', showRules));
  qs('#actGrid', root).addEventListener('click', () => setHint('Grid overlay: ' + board.cycleGrid(), true));
  qs('#actRestart', root).addEventListener('click', async () => { if (await confirmModal('Restart assignment', 'Restart this assignment from the beginning? Progress will be lost.', 'Restart')) ctx.go('game', { missionId, squad, budget: s.budget, heat: s.heat, wages: s.wagesPaid, replay: true }); });
  qs('#actQuit', root).addEventListener('click', async () => { if (await confirmModal('Return to title', 'Leave this assignment and return to the title screen?', 'Return')) ctx.go('title'); });
  const onKey = e => { if (e.key === 'Escape' && !document.querySelector('.modal.show') && s.phase === 'movement' && ui.selected) { ui.selected = null; renderAll(); } };
  const onResize = () => board.fit();
  document.addEventListener('keydown', onKey); window.addEventListener('resize', onResize);

  let alive = true;
  board.fit(); renderAll(); board.fit();
  window.__compliance = { state: s, seed };          // debug/test hook only

  return () => {                                       // cleanup when leaving the screen
    alive = false;
    ui.timers.forEach(clearTimeout); clearTimeout(hintTimer);
    const ov = document.getElementById('rpOverlay'); if (ov) ov.remove();
    document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize);
    clearPanelPops();
    delete window.__compliance;
  };
}
