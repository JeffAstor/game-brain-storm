/** Result: Directive Fulfilled / Directive Failed, a dry summary, stats, Return to Title and Retry. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tipAttr } from '../ui/tooltips.js';
import { debriefWallet, classifyOutcome } from '../game/metrics.js';
import { officerLine, displayCode } from '../game/narrative.js';
import { applyMissionResult, closeDay } from '../game/campaign.js';

function rosterRows(state) {
  const kind = (state.debrief && state.debrief.outcome) || (state.outcome && state.outcome.result);
  const lineKind = kind === 'failure' || kind === 'lose' ? 'failure' : 'success';
  const rows = (state.opOrder || []).map(id => {
    const op = state.ops && state.ops[id];
    const line = officerLine(id, lineKind);
    const hurt = op && op.condition === 'hurt';
    if (!line && !hurt) return '';
    return `<li><b>${esc(displayCode(id))}</b> ${esc((hurt ? 'Hurt. ' : '') + line)}</li>`;
  }).filter(Boolean);
  return rows.length ? `<ul class="w-log">${rows.join('')}</ul>` : '';
}

export function mount(root, ctx, { missionId, state, squad }) {
  const m = ctx.missions.find(x => x.id === missionId), o = state.outcome, win = o.result === 'win';
  const kind = (ctx.campaign && ctx.campaign.kind) || '';
  const fromWorld = !!(ctx.campaign && kind === 'chapter' && ctx.campaign.deployment);
  const campaignMode = kind === 'chapter' || kind === 'ladder';
  if (ctx.campaign && !state._debriefed) {
    const directed = !!(state.directed || (ctx.campaign.deployment && ctx.campaign.deployment.directed));
    if (fromWorld && !state._carried) {
      state.carryPreview = applyMissionResult(ctx.campaign, {
        missionId, won: win, route: o.route, po: state.po, poStart: state.poStart, heat: state.heat, alert: state.alert,
        operatives: state.opOrder.map(id => ({ id, condition: state.ops[id].condition, exhausted: state.exhausted[id] || {} })),
        poisoned: !!state.poisonUsed,
        detained: state.targetOrder.some(id => state.targets[id].removed),
        journalistDetained: !!(state.targets.journalist && state.targets.journalist.removed),
      });
      state._carried = true;
      closeDay(ctx.campaign);
      ctx.campaign.deployment = null;
    }
    const outcome = classifyOutcome(state);
    const d = debriefWallet({
      wallet: ctx.campaign.wallet, missionPc: state.pc, penalties: state.stats.pcPenalties || 0,
      route: o.route, won: win, outcome, directed,
      heat: fromWorld ? ctx.campaign.heat : state.heat,
      dayStartHeat: fromWorld ? (ctx.campaign.dayStartHeat ?? ctx.campaign.heat) : (state.dayStartHeat ?? state.heat),
      gainedToday: fromWorld ? (ctx.campaign.heatGainedToday || 0) : (state.heatGainedToday || 0),
      fee: m.economy && m.economy.fee,
    });
    ctx.campaign.wallet = d.wallet;
    ctx.campaign.heat = d.heat;
    ctx.campaign.heatGainedToday = d.gainedToday;
    if (kind === 'ladder') {
      ctx.campaign.doneMissions = ctx.campaign.doneMissions || [];
      if (!ctx.campaign.doneMissions.includes(missionId)) ctx.campaign.doneMissions.push(missionId);
      ctx.campaign.index = (ctx.campaign.index || 0) + 1;
      const gap = ctx.campaign.daysBetween || 0;
      for (let i = 0; i < gap; i++) {
        ctx.campaign.day = (ctx.campaign.day || 1) + 1;
        ctx.campaign.dayStartHeat = ctx.campaign.heat;
        ctx.campaign.heatGainedToday = 0;
      }
    }
    state._debriefed = true; state.debrief = d;
  }
  const nextId = kind === 'ladder' && ctx.campaign.missions && ctx.campaign.index < ctx.campaign.missions.length
    ? ctx.campaign.missions[ctx.campaign.index] : null;
  const r = m.results[o.result];
  const t1 = state.targetOrder.map(id => state.targets[id]);
  root.innerHTML = `
  <div class="screen"><div class="result-wrap"><div class="result-card ${o.result}">
    <div class="eyebrow">${esc(m.name)} &middot; ${esc(m.id)}</div>
    <h1 id="resultTitle">${esc(r.title)}</h1>
    <p class="summary">${esc(r.text)}</p>
    <p class="reason">${esc(o.reason)}</p>
    ${win && o.routeName ? `<p class="route-won"${tipAttr('route.' + o.route)}>Route: <b id="resultRoute">${esc(o.routeName)}</b></p>` : ''}
    <div class="stats">
      <div><small>Turns used</small><b>${state.turn} / ${m.turnLimit}</b></div>
      <div><small>Directives filed</small><b>${state.stats.filed} (${state.stats.ok} accepted)</b></div>
      <div${tipAttr('pc')}><small>${esc(m.scales.pc.label)} remaining</small><b>${state.pc} / ${m.scales.pc.max}</b></div>
      <div><small>${esc(m.scales.pc.label)} spent on directives</small><b>${state.stats.pcSpent}</b></div>
      <div${tipAttr('po')}><small>Lowest ${esc(m.scales.publicOrder.label)}</small><b>${esc(m.scales.publicOrder.levels.find(l => l.level === state.stats.poLowest).name)}</b></div>
      <div${tipAttr('compliance')}><small>${esc(t1[0] ? t1[0].name.split(',')[0] : 'Target')} compliance</small><b>${t1[0] ? t1[0].compliance : 0}%</b></div>
    </div>
    ${state.debrief ? `<p class="reason">Wallet now ${state.debrief.wallet} PC.${state.debrief.refundedPenalties ? ' Penalty PC was returned.' : ' Penalty PC stays spent.'}${state.debrief.payout ? ' Route payout applied.' : ''}${state.debrief.fee ? ' Directorate fee ' + state.debrief.fee + ' PC.' : ''}</p>` : ''}
    ${rosterRows(state)}
    ${state.carryPreview ? `<ul class="w-log">${state.carryPreview.lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <div class="actions">${nextId ? '<button class="btn-main" id="btnNext" type="button">Next assignment</button>' : ''}${campaignMode ? '' : '<button class="btn-main" id="btnRetry" type="button">Retry</button>'}${fromWorld ? '<button class="btn-plain" id="btnMap" type="button">Return to map</button>' : ''}${m.squad ? '<button class="btn-plain" id="btnSquad" type="button">Change squad</button>' : ''}<button class="btn-plain" id="btnTitle" type="button">Return to title</button></div>
    <div class="eyebrow mt-3" style="color:var(--dim)"><span${tipAttr('seed')}>Seed ${state.seed}</span> &middot; Squad ${state.opOrder.join(' + ')}</div>
  </div></div></div>`;
  const retry = qs('#btnRetry', root);
  if (retry) retry.addEventListener('click', () => {
    const cost = (state.wagesPaid || 0) + (state.budget || 0);
    ctx.campaign.wallet = Math.max(0, ctx.campaign.wallet - cost);
    ctx.go('game', { missionId, squad, budget: state.budget, heat: state.heat, wages: state.wagesPaid, replay: true, directed: !!state.directed });
  });
  const next = qs('#btnNext', root);
  if (next) next.addEventListener('click', () => ctx.go('briefing', { missionId: nextId }));
  if (m.squad) qs('#btnSquad', root).addEventListener('click', () => ctx.go('squad', { missionId, squad }));
  if (fromWorld) qs('#btnMap', root).addEventListener('click', () => ctx.go('world'));
  qs('#btnTitle', root).addEventListener('click', () => ctx.go('title'));
}
