/** World map for the m03 chapter. Dusk board, stacked operative tokens, no squad token. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tipAttr } from '../ui/tooltips.js';
import { heatEffects, heatLabel } from '../game/metrics.js';
import * as C from '../game/campaign.js';

const POS = {
  dockside: { plate: [3.6, 88], pills: [20, 90], stack: [16.4, 34], sel: [2, 3.3, 41, 93] },
  tenement: { plate: [46.7, 40], pills: [63, 42], stack: [52, 18], sel: [45, 3.3, 53, 45] },
  civic: { plate: [46.7, 53], pills: [63, 55], stack: [52, 64], sel: [45, 51.7, 53, 45] },
};
const ICONS = {
  heat: 'assets/icons/icon-tracker-heat.png',
  unrest: 'assets/icons/icon-tracker-unrest.png',
  control: 'assets/icons/icon-tracker-control.png',
  pc: 'assets/icons/icon-pc-wallet.png',
  HAL: 'assets/icons/icon-map-op-halloway.png',
  KES: 'assets/icons/icon-map-op-kessler.png',
  FEN: 'assets/icons/icon-map-op-fennick.png',
};

function pips(n) {
  return `<span class="upips">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
}

export function mount(root, ctx) {
  if (!ctx.campaign || ctx.campaign.kind !== 'chapter') ctx.campaign = C.createCampaign();
  C.bindForced(ctx.campaign, ctx.missions);
  const camp = ctx.campaign;
  let selected = camp.where;

  root.innerHTML = `
  <div class="world screen">
    <header class="topbar">
      <div class="logo">${LOGO_SVG(30)}<div><b>COMPLIANCE</b><small>DIRECTORATE OF HARMONIOUS OUTCOMES</small></div></div>
      <div class="d-flex align-items-center gap-3 ms-3">
        <div class="stat"${tipAttr('directed.assignment')}><div><small>Day</small><b id="wDay"></b></div></div>
        <div class="stat"${tipAttr('allocation')}><img src="${ICONS.pc}" alt="" style="width:28px;height:28px;border-radius:50%"><div><small>PC</small><b id="wPc"></b></div></div>
        <div class="stat"${tipAttr('heat')}><img src="${ICONS.heat}" alt="" style="width:28px;height:28px;border-radius:50%"><div><small>Heat</small><b id="wHeat"></b></div></div>
      </div>
    </header>
    <section class="heatstrip" aria-label="Directorate Heat">
      <div><span class="eyebrow">Directorate Heat</span><div id="wHeatBig"></div></div>
      <div style="flex:1" id="wSeg"></div>
    </section>
    <div class="w-main">
      <div class="w-stage"><div class="w-board" id="wBoard">
        <img class="art" src="assets/map/map-city-board.png" alt="City board, dusk">
        <div id="wOverlay"></div>
      </div></div>
      <aside class="w-side">
        <section class="panel"><div class="panel-h"><span>Campaign</span><span class="r">${esc(camp.name)}</span></div>
          <div class="days" id="wDays"></div>
          <p class="goal"><b>Goal:</b> by day 5, one more district at Cooperative, with Heat below 7.</p>
          <p id="wEnd"></p>
        </section>
        <section class="panel" id="wDist"></section>
        <section class="panel"><div class="panel-h"><span>Operatives</span></div><div id="wOps"></div></section>
        <section class="panel"><div class="panel-h"><span>Calendar</span></div><ul class="w-log" id="wLog"></ul></section>
      </aside>
    </div>
    <footer class="macro">
      <div class="who" id="wWho"></div>
      <button class="mb" type="button" id="actTravel" title="Pick a district. Takes the squad with you.">Travel</button>
      <button class="mb primary" type="button" id="actAttend"${tipAttr('attend.site')}>Attend Site</button>
      <button class="mb" type="button" id="actLie" title="Heat −1 per operative, to a maximum of −2.">Lie Low</button>
      <div class="dropup">
        <button class="mb" type="button" data-bs-toggle="dropdown">More actions</button>
        <ul class="dropdown-menu">
          <li><button class="dropdown-item" type="button" id="actSick"${tipAttr('sick.leave')}>Sick Leave</button></li>
          <li><button class="dropdown-item" type="button" id="actMeet">Meet Contact</button></li>
          <li><button class="dropdown-item" type="button" id="actRumour">Gather Rumours</button></li>
          <li><button class="dropdown-item" type="button" id="actPatrol">Patrol District</button></li>
          <li><hr class="dropdown-divider"></li>
          <li><h6 class="dropdown-header">Specialist</h6></li>
          <li><button class="dropdown-item" type="button" id="actCultivate">Cultivate Contact</button></li>
          <li><button class="dropdown-item" type="button" id="actStatement">Official Statement</button></li>
          <li><button class="dropdown-item" type="button" id="actSurveil"${tipAttr('surveil.site')}>Surveil Site</button></li>
          <li><button class="dropdown-item" type="button" id="actPrefile">Pre-file Paperwork</button></li>
          <li><button class="dropdown-item" type="button" id="actAudit">Audit Trail</button></li>
          <li><button class="dropdown-item" type="button" id="actReq">Requisition</button></li>
          <li><button class="dropdown-item" type="button" id="actTap">Tap Line</button></li>
        </ul>
      </div>
      <button class="btn btn-main ms-auto" type="button" id="actClose"${tipAttr('close.of.day')}>Close of day →</button>
    </footer>
  </div>`;

  function render() {
    const income = C.dailyIncome(camp);
    const fx = heatEffects(camp.heat);
    qs('#wDay', root).innerHTML = `${camp.day} <i style="color:var(--muted)">of ${camp.days}</i>`;
    qs('#wPc', root).textContent = `${camp.wallet} PC  ${income.net >= 0 ? '+' : ''}${income.net}/day`;
    qs('#wHeat', root).textContent = `${camp.heat}  ${heatLabel(camp.heat)}`;
    qs('#wHeatBig', root).innerHTML = `<b>${camp.heat}</b> <span class="stamp">${esc(fx.display)}</span>${fx.levy ? `<div class="t-muted">${esc(fx.levyLabel)} ${fx.levy} PC</div>` : `<div class="t-muted">Levy · Quiet</div>`}`;
    const seg = [];
    for (let i = 0; i <= 10; i++) {
      const b = heatEffects(i);
      const cls = b.band === 'quiet' ? 'b-quiet' : b.band === 'watched' ? 'b-watched' : b.band === 'inquiry' ? 'b-inq' : 'b-scrut';
      seg.push(`<i class="${cls}${i <= camp.heat ? ' on' : ''}${i === camp.heat ? ' cur' : ''}">${i}</i>`);
    }
    qs('#wSeg', root).innerHTML = `<div class="seg"${tipAttr('heat')}>${seg.join('')}</div><div class="bands"><span style="flex:4">Quiet 0–3</span><span style="flex:4">Watched 4–7</span><span style="flex:2">Referred 8–9</span><span style="flex:1">Inquiry</span></div>`;
    qs('#wDays', root).innerHTML = [1, 2, 3, 4, 5].map(d => `<b class="${d < camp.day ? 'done' : ''}${d === camp.day ? 'now' : ''}">${d}</b>`).join('');
    const here = camp.districts[selected];
    const po = C.missionPublicOrder(here.unrest);
    qs('#wDist', root).innerHTML = `<div class="panel-h"><span>${esc(here.name)}</span><span class="r">${selected === camp.where ? 'squad here' : 'selected'}</span></div>
      <div>${pips(here.unrest)} Unrest ${here.unrest} / 5</div>
      <div class="mt-1"${tipAttr('po')}>Public Order at start <b>${po} / 5</b></div>
      <div class="mt-1"${tipAttr('allocation')}>Control <b>${esc(here.control)}</b></div>
      ${C.isDirected(camp) ? `<p class="mt-2"${tipAttr('directed.assignment')}>Directed today: Warehouse 3, Dockside.</p>` : ''}`;
    qs('#wOps', root).innerHTML = camp.squad.map(o => `<div class="d-flex align-items-center gap-2 mb-1"><img src="${ICONS[o.id]}" alt="" style="width:28px;height:28px;border-radius:50%"><div><b>${o.id}</b> ${esc(o.name)}<div class="t-muted">${esc(o.role)}</div></div><span class="chip">${esc(o.condition)}</span></div>`).join('');
    qs('#wWho', root).innerHTML = `<div class="d-flex">${camp.squad.map(o => `<img src="${ICONS[o.id]}" alt="">`).join('')}</div><div><b>Squad · ${camp.squad.map(o => o.id).join(', ')}</b><small>at ${esc(camp.districts[camp.where].name)}</small></div>`;
    qs('#wLog', root).innerHTML = camp.log.slice(-8).map(t => `<li>${esc(t)}</li>`).join('');
    qs('#wEnd', root).textContent = camp.done && camp.ending ? camp.ending.line : '';
    const stack = POS[camp.where];
    const overlay = C.districtList(camp).map(d => {
      const p = POS[d.id];
      const sel = d.id === selected ? `<div class="w-sel" style="left:${p.sel[0]}%;top:${p.sel[1]}%;width:${p.sel[2]}%;height:${p.sel[3]}%"></div>` : '';
      return `${sel}<button type="button" class="w-plate${d.id === selected ? ' on' : ''}" data-d="${d.id}" style="left:${p.plate[0]}%;top:${p.plate[1]}%">${esc(d.name)}</button>
        <span class="w-pills" style="left:${p.pills[0]}%;top:${p.pills[1]}%"><span class="w-pill">${pips(d.unrest)}</span><span class="w-pill" ${tipAttr('allocation').trim()}>${esc(d.control)}</span></span>`;
    }).join('');
    const faces = camp.squad.map((o, i) => `<img src="${ICONS[o.id]}" alt="" style="left:${i * 18}%;top:${(2 - i) * 8}%">`).join('');
    qs('#wOverlay', root).innerHTML = overlay + `<button type="button" class="w-stack" id="wStack" style="left:${stack.stack[0]}%;top:${stack.stack[1]}%" title="Squad. One macro action each per day.">${faces}<span class="ct">${camp.squad.length}</span></button>`;
    qs('#wOverlay', root).querySelectorAll('[data-d]').forEach(b => b.onclick = () => { selected = b.dataset.d; render(); });
    const locked = camp.done;
    qs('#actTravel', root).disabled = locked || selected === camp.where;
    const site = C.currentSite(camp);
    qs('#actAttend', root).disabled = locked || !site;
    qs('#actAttend', root).textContent = site ? 'Attend Site' : 'Attend Site';
    qs('#actAttend', root).title = site ? `Deploys the squad to ${site.name}. Wages are paid.` : 'No site here.';
    qs('#actClose', root).disabled = locked;
    qs('#actClose', root).textContent = C.isDirected(camp) ? 'Directed assignment' : 'Close of day →';
  }

  function run(fn) {
    const res = fn(camp);
    if (res && res.ok === false && res.reason === 'directed') qs('#wEnd', root).textContent = 'Directed today: Warehouse 3, Dockside.';
    render();
  }

  qs('#actTravel', root).onclick = () => run(c => C.travel(c, selected));
  qs('#actAttend', root).onclick = () => {
    const res = C.attendSite(camp);
    if (!res.ok) { render(); return; }
    camp.deployment = res;
    ctx.go('squad', { missionId: res.missionId, fromWorld: true });
  };
  qs('#actLie', root).onclick = () => run(C.lieLow);
  qs('#actSick', root).onclick = () => run(C.sickLeave);
  qs('#actMeet', root).onclick = () => run(C.meetContact);
  qs('#actRumour', root).onclick = () => run(C.gatherRumours);
  qs('#actPatrol', root).onclick = () => run(C.patrolDistrict);
  qs('#actCultivate', root).onclick = () => run(C.cultivateContact);
  qs('#actStatement', root).onclick = () => run(C.officialStatement);
  qs('#actSurveil', root).onclick = () => run(C.surveilSite);
  qs('#actPrefile', root).onclick = () => run(C.prefile);
  qs('#actAudit', root).onclick = () => run(C.auditTrail);
  qs('#actReq', root).onclick = () => run(C.requisition);
  qs('#actTap', root).onclick = () => run(C.tapLine);
  qs('#actClose', root).onclick = () => run(C.closeDay);
  render();
}
