/** Result: Directive Fulfilled / Directive Failed, a dry summary, stats, Return to Title and Retry. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tipAttr } from '../ui/tooltips.js';
import { debriefWallet, classifyOutcome } from '../game/metrics.js';
import { officerLine, displayCode } from '../game/narrative.js';
import { TUNING } from '../data/tuning.js';
import { applyMissionResult, closeDay, settlePetition } from '../game/campaign.js';
import { applyCarry } from '../game/mission.js';
import { liveSnap } from '../game/rules.js';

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
  const raw = ctx.missions.find(x => x.id === missionId);
  const m = (state && state.mission) || raw;
  const o = state.outcome, win = o.result === 'win';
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
    if (missionId === 'm05-exit-interview') settlePetition(ctx.campaign, !!(state.flags && state.flags.paperClassSucceeded));
    ctx.campaign.heatGainedToday = d.gainedToday;
    if (kind === 'ladder') {
      const snap = liveSnap(state);
      snap.boxCode = state.opOrder[0] && state.ops[state.opOrder[0]].code;
      const carry = applyCarry(m, snap);
      ctx.campaign.flags = { ...(ctx.campaign.flags || {}), ...snap.flags };
      if (carry.heatDelta) ctx.campaign.heat = Math.max(0, ctx.campaign.heat + carry.heatDelta);
      ctx.campaign.doneMissions = ctx.campaign.doneMissions || [];
      if (!ctx.campaign.doneMissions.includes(missionId)) ctx.campaign.doneMissions.push(missionId);
      ctx.campaign.index = (ctx.campaign.index || 0) + 1;
      const gap = ctx.campaign.daysBetween || 0;
      for (let i = 0; i < gap; i++) {
        ctx.campaign.day = (ctx.campaign.day || 1) + 1;
        if (ctx.campaign.heat < 8 && !(ctx.campaign.heatGainedToday > 0)) ctx.campaign.heat = Math.max(0, ctx.campaign.heat - 1);
        ctx.campaign.dayStartHeat = ctx.campaign.heat;
        ctx.campaign.heatGainedToday = 0;
      }
    }
    state._debriefed = true; state.debrief = d;
    const settled = (state.debrief && state.debrief.outcome) || (win ? 'win' : 'failure');
    if (ctx.campaign && ctx.campaign.roster && (settled === 'win' || settled === 'partial')) ctx.campaign.roster.noteResult(state.opOrder, settled);
  }
  const nextId = kind === 'ladder' && ctx.campaign.missions && ctx.campaign.index < ctx.campaign.missions.length
    ? ctx.campaign.missions[ctx.campaign.index] : null;
  const word = (state.debrief && state.debrief.outcome) || (win ? 'win' : 'failure');
  const scale = ['win', 'partial', 'failure'].map(k => `<span class="stamp${k === word ? ' solid-ok' : ''}">${k === 'win' ? 'Success' : k}</span>`).join(' ');
  const ledger = state.debrief ? `<ul class="w-log"><li>Returned ${state.debrief.unspent || 0} PC</li><li>Payout ${(state.debrief.payout && state.debrief.payout.pc) || 0} PC</li><li>Fee ${state.debrief.fee || 0} PC</li>${state.debrief.failureHeat ? '<li>Heat +' + state.debrief.failureHeat + ' on failure</li>' : ''}<li>Wallet ${state.debrief.wallet} PC</li></ul>` : '';
  const ranks = (ctx.campaign && ctx.campaign.roster) ? ctx.campaign.roster.staff.filter(op => state.opOrder.includes(op.id)).map(op => {
    const done = op.missionsCompleted || 0;
    const goal = (op.rank || 0) >= 1 ? TUNING.rosterRules.seniorAfter : TUNING.rosterRules.establishedAfter;
    const label = (op.rank || 0) >= 2 ? 'Senior' : done + ' / ' + goal;
    return `<li>${esc(op.code || op.id)} ${esc(label)}</li>`;
  }).join('') : '';
  const bag = (m.results && m.results[o.result] && m.results[o.result].title) ? m.results[o.result] : null;
  const r = bag || { title: word === 'win' ? 'Directive fulfilled' : word === 'partial' ? 'A partial stands' : 'Directive failed', text: o.reason || '' };
  const t1 = state.targetOrder.map(id => state.targets[id]);
  root.innerHTML = `
  <div class="screen"><div class="result-wrap"><div class="result-card ${o.result}">
    <div class="eyebrow">${esc(m.name)} &middot; ${esc(m.id)}</div>
    <p class="outcome-scale">${scale}</p>
    <h1 id="resultTitle">${esc(r.title)}</h1>
    <p class="summary">${esc(r.text)}</p>
    <p class="reason">${esc(o.reason)}</p>
    ${win && o.routeName ? `<p class="route-won"${tipAttr('route.' + o.route)}>Route: <b id="resultRoute">${esc(o.routeName)}</b></p>` : ''}
    <div class="stats">
      <div><small>Turns used</small><b>${state.turn} / ${m.turnLimit}</b></div>
      <div><small>Directives filed</small><b>${state.stats.filed} (${state.stats.ok} accepted)</b></div>
      <div${tipAttr('pc')}><small>${esc(m.scales.pc.label)} remaining</small><b>${state.pc} / ${m.scales.pc.max}</b></div>
      <div><small>${esc(m.scales.pc.label)} spent on directives</small><b>${state.stats.pcSpent}</b></div>
      <div${tipAttr('po')}><small>Lowest ${esc(m.scales.publicOrder.label)}</small><b>${esc((m.scales.publicOrder.levels.find(l => l.level === state.stats.poLowest) || {}).name || '')}</b></div>
      <div${tipAttr('compliance')}><small>${esc(t1[0] ? t1[0].name.split(',')[0] : 'Target')} compliance</small><b>${t1[0] ? t1[0].compliance : 0}%</b></div>
    </div>
    ${ledger}
    ${ranks ? `<ul class="w-log">${ranks}</ul>` : ''}
    ${rosterRows(state)}
    ${state.carryPreview ? `<ul class="w-log">${state.carryPreview.lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <div class="actions">${nextId ? '<button class="btn-main" id="btnNext" type="button">Return to the map</button>' : (campaignMode ? '<button class="btn-main" id="btnChapter" type="button">Chapter end</button>' : '')}${campaignMode ? '' : '<button class="btn-main" id="btnRetry" type="button">Retry</button>'}${fromWorld ? '<button class="btn-plain" id="btnMap" type="button">Return to map</button>' : ''}<button class="btn-plain" id="btnDossier" type="button">Dossier</button><button class="btn-plain" id="btnTitle" type="button">Return to title</button></div>
    <div class="eyebrow mt-3" style="color:var(--dim)"><span${tipAttr('seed')}>Seed ${state.seed}</span> &middot; Squad ${state.opOrder.join(' + ')}</div>
  </div></div></div>`;
  const retry = qs('#btnRetry', root);
  if (retry) retry.addEventListener('click', () => {
    const cost = (state.wagesPaid || 0) + (state.budget || 0);
    ctx.campaign.wallet = Math.max(0, ctx.campaign.wallet - cost);
    ctx.go('game', { missionId, squad, budget: state.budget, heat: state.heat, wages: state.wagesPaid, replay: true, directed: !!state.directed });
  });
  const next = qs('#btnNext', root);
  if (next) next.addEventListener('click', () => ctx.go(kind === 'ladder' ? 'staff' : 'world'));
  const end = qs('#btnChapter', root);
  if (end) end.addEventListener('click', () => ctx.go('chapter'));
  qs('#btnDossier', root).addEventListener('click', () => ctx.go('dossier', { back: 'result', page: 0 }));
  if (fromWorld) qs('#btnMap', root).addEventListener('click', () => ctx.go('world'));
  qs('#btnTitle', root).addEventListener('click', () => ctx.go('title'));
}
