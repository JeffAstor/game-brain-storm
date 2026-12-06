/** Briefing: dry objective, operatives, win and lose conditions, Begin. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';

export function mount(root, ctx, { missionId }) {
  const m = ctx.missions.find(x => x.id === missionId);
  const b = m.briefing;
  const ops = m.operatives.map(o => {
    const role = m.roles[o.role];
    return `<div class="op-card"><span class="op-badge" style="--c:${o.color}"><img src="${role.portrait}" alt="" style="transform:scale(${role.zoom || 1})"></span>
      <span><b>${o.id} &bull; ${esc(o.label.toUpperCase())}</b><small>${esc(role.label)} &middot; ${o.mp} MP &middot; sight ${o.vision}</small></span></div>`;
  }).join('');
  const li = list => list.map(x => `<li>${esc(x.text)}</li>`).join('');
  root.innerHTML = `
  <div class="screen">
    <div class="page-bar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b></div></div><span class="crumb">Briefing</span></div>
    <div class="page">
      <span class="stamp">${esc(m.classification || 'Internal')}</span>
      <h2>${esc(m.name)}</h2>
      <p class="lede">${esc(b.location)} &middot; Turn limit ${m.turnLimit}</p>
      <div class="brief">
        <div>
          <div class="panel objective"><h6>Objective</h6><p class="obj">${esc(b.objective)}</p></div>
          <div class="panel mt-3"><h6>Situation</h6>${b.text.map(t => `<p>${esc(t)}</p>`).join('')}${(b.notes || []).map(t => `<p class="text-secondary"><em>${esc(t)}</em></p>`).join('')}</div>
        </div>
        <div>
          <div class="panel"><h6>Operatives</h6>${ops}</div>
          <div class="panel win mt-3"><h6>Directive fulfilled when</h6><ul>${li(m.win)}</ul></div>
          <div class="panel lose mt-3"><h6>Directive failed when</h6><ul>${li(m.lose)}</ul></div>
        </div>
      </div>
      <div class="actions"><button class="btn-main" id="btnBegin" type="button">Begin</button><button class="btn-plain" id="btnBack" type="button">Back</button></div>
    </div>
  </div>`;
  qs('#btnBegin', root).addEventListener('click', () => ctx.go('game', { missionId }));
  qs('#btnBack', root).addEventListener('click', () => ctx.go('missionSelect'));
}
