/** Result: Directive Fulfilled / Directive Failed, a dry summary, stats, Return to Title and Retry. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';

export function mount(root, ctx, { missionId, state }) {
  const m = ctx.missions.find(x => x.id === missionId), o = state.outcome, win = o.result === 'win';
  const r = m.results[o.result];
  const t1 = state.targetOrder.map(id => state.targets[id]);
  root.innerHTML = `
  <div class="screen"><div class="result-wrap"><div class="result-card ${o.result}">
    <div class="eyebrow">${esc(m.name)} &middot; ${esc(m.id)}</div>
    <h1 id="resultTitle">${esc(r.title)}</h1>
    <p class="summary">${esc(r.text)}</p>
    <p class="reason">${esc(o.reason)}</p>
    <div class="stats">
      <div><small>Turns used</small><b>${state.turn} / ${m.turnLimit}</b></div>
      <div><small>Directives filed</small><b>${state.stats.filed} (${state.stats.ok} accepted)</b></div>
      <div><small>${esc(m.scales.pc.label)} remaining</small><b>${state.pc} / ${m.scales.pc.max}</b></div>
      <div><small>${esc(m.scales.pc.label)} spent on directives</small><b>${state.stats.pcSpent}</b></div>
      <div><small>Lowest ${esc(m.scales.publicOrder.label)}</small><b>${esc(m.scales.publicOrder.levels.find(l => l.level === state.stats.poLowest).name)}</b></div>
      <div><small>${esc(t1[0] ? t1[0].name.split(',')[0] : 'Target')} compliance</small><b>${t1[0] ? t1[0].compliance : 0}%</b></div>
    </div>
    <div class="actions"><button class="btn-main" id="btnRetry" type="button">Retry</button><button class="btn-plain" id="btnTitle" type="button">Return to Title</button></div>
    <div class="eyebrow mt-3" style="color:var(--dim)">Seed ${state.seed}</div>
  </div></div></div>`;
  qs('#btnRetry', root).addEventListener('click', () => ctx.go('game', { missionId }));
  qs('#btnTitle', root).addEventListener('click', () => ctx.go('title'));
}
