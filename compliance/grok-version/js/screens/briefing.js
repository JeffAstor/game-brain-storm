/** Briefing: dry objective, operatives, win and lose conditions, Begin. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tipAttr } from '../ui/tooltips.js';

export function mount(root, ctx, { missionId }) {
  const m = ctx.missions.find(x => x.id === missionId);
  const b = m.briefing;
  // Squad missions list the pool (chosen on the next screen); fixed missions list their operatives.
  const list = m.squad ? m.squad.pool : m.operatives;
  const ops = list.map(o => {
    const role = m.roles[o.role];
    return `<div class="op-card"><span class="op-badge" style="--c:${o.color}"><img src="${role.portrait}" alt="" style="transform:scale(${role.zoom || 1})"></span>
      <span><b>${o.id} &bull; ${esc(o.label.toUpperCase())}</b><small><span${tipAttr('role')}>${esc(role.label)}</span> &middot; <span${tipAttr('mp')}>${o.mp} MP</span> &middot; <span${tipAttr('vision')}>vision ${o.vision}</span></small></span></div>`;
  }).join('');
  const opsTitle = m.squad ? `Available operatives (assign ${m.squad.size})` : 'Operatives';
  const li = list => list.map(x => `<li>${esc(x.text)}</li>`).join('');
  // Win list: an anyOf condition lists each alternative (each is a route).
  const winItems = m.win.flatMap(w => w.type === 'anyOf' ? w.of : [w]);
  const routes = (b.routes || []).map(r => `<div class="route-hint" data-route="${esc(r.route)}"${tipAttr('route.' + r.route)}>
      <div class="rh-head"><b>${esc(r.name)}</b><span>${r.roles.map(x => `<span class="meta-chip">${esc(m.roles[x].label)}</span>`).join('')}</span></div>
      <p>${esc(r.text)}</p></div>`).join('');
  root.innerHTML = `
  <div class="screen">
    <div class="page-bar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b></div></div><span class="crumb">Briefing</span></div>
    <div class="page">
      <span class="eyebrow"${tipAttr('dho')}>Directorate of Harmonious Outcomes</span>
      <span class="stamp"${tipAttr('classification')}>${esc(m.classification || 'Internal – Policy Alignment Section')}</span>
      <h2>${esc(m.name)}</h2>
      <p class="lede">${esc(b.location)} &middot; <span${tipAttr('turn')}>Turn limit ${m.turnLimit}</span></p>
      <div class="brief">
        <div>
          <div class="panel objective"><h6>Objective</h6><p class="obj">${esc(b.objective)}</p></div>
          <div class="panel mt-3"><h6>Situation</h6>${b.text.map(t => `<p>${esc(t)}</p>`).join('')}${(b.notes || []).map(t => `<p class="text-secondary"><em>${esc(t)}</em></p>`).join('')}</div>
          ${routes ? `<div class="panel mt-3 routes"><h6${tipAttr('routes')}>Routes &middot; any one will do</h6>${routes}</div>` : ''}
        </div>
        <div>
          <div class="panel"><h6>${opsTitle}</h6>${ops}</div>
          <div class="panel win mt-3"><h6>Directive fulfilled when</h6><ul>${li(winItems)}</ul>${winItems.length > 1 ? '<p class="text-secondary small mb-0">Any one of these.</p>' : ''}</div>
          <div class="panel lose mt-3"><h6>Directive failed when</h6><ul>${li(m.lose)}</ul></div>
        </div>
      </div>
      <div class="actions"><button class="btn-main" id="btnBegin" type="button">${m.squad ? 'Choose squad' : 'Begin'}</button><button class="btn-plain" id="btnBack" type="button">Back</button></div>
    </div>
  </div>`;
  qs('#btnBegin', root).addEventListener('click', () => ctx.go(m.squad ? 'squad' : 'game', { missionId }));
  qs('#btnBack', root).addEventListener('click', () => ctx.go('missionSelect'));
}
