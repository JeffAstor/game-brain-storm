/** Debrief: the ledger, the outcome, and the way back to the map or the title. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tipAttr, hideTips } from '../ui/tooltips.js';
import { debriefWallet, classifyOutcome } from '../game/metrics.js';
import { officerLine, displayCode, partialCopy, NARRATIVE } from '../game/narrative.js';
import { TUNING } from '../data/tuning.js';
import { settlePetition, advanceDay, applyMissionResult } from '../game/campaign.js';
import { applyCarry } from '../game/mission.js';
import { liveSnap, winProgress } from '../game/rules.js';

/** Carry heat is posted once, at debrief. A second call does not add it again. */
export function recordMissionCarry(ctx, state) {
  if (!ctx.campaign || state._carryRecorded) return { heatDelta: 0 };
  const snap = liveSnap(state);
  snap.boxCode = state.opOrder[0] && state.ops[state.opOrder[0]].code;
  const carry = applyCarry(state.mission, snap);
  ctx.campaign.flags = { ...(ctx.campaign.flags || {}), ...snap.flags };
  if (carry.heatDelta) ctx.campaign.heat = Math.max(0, ctx.campaign.heat + carry.heatDelta);
  state._carryRecorded = true;
  return carry;
}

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
  hideTips();
  const raw = ctx.missions.find(x => x.id === missionId);
  const m = (state && state.mission) || raw;
  const o = state.outcome, win = o.result === 'win';
  const ladder = !!(ctx.campaign && ctx.campaign.kind === 'ladder');
  if (ctx.campaign && !state._debriefed) {
    const directed = !!(state.directed || (ctx.campaign.deployment && ctx.campaign.deployment.directed));
    const outcome = classifyOutcome(state);
    const d = debriefWallet({
      wallet: ctx.campaign.wallet, missionPc: state.pc, penalties: state.stats.pcPenalties || 0,
      route: o.route, won: win, outcome, directed,
      heat: state.heat,
      dayStartHeat: (state.dayStartHeat ?? ctx.campaign.dayStartHeat ?? state.heat),
      gainedToday: (state.heatGainedToday || 0),
      fee: m.economy && m.economy.fee,
    });
    ctx.campaign.wallet = d.wallet;
    ctx.campaign.heat = d.heat;
    const lastId = ctx.campaign.missions && ctx.campaign.missions[ctx.campaign.missions.length - 1];
    if (lastId && missionId === lastId) settlePetition(ctx.campaign, !!(state.flags && state.flags.paperClassSucceeded));
    ctx.campaign.heatGainedToday = d.gainedToday;
    if (ladder) {
      recordMissionCarry(ctx, state);
      const district = typeof m.district === 'string' ? m.district : (m.district && m.district.id);
      if (district && ctx.campaign.districts && ctx.campaign.districts[district]) ctx.campaign.where = district;
      applyMissionResult(ctx.campaign, {
        missionId, won: win, route: o.route, po: state.po, poStart: state.poStart, heat: ctx.campaign.heat,
        poisoned: !!(state.flags && (state.flags.poisonUsed || state.poisonUsed)),
        operatives: (state.opOrder || []).map(id => ({ id, condition: state.ops[id].condition, exhausted: (state.exhausted && state.exhausted[id]) || {} })),
      });
      const gap = ctx.campaign.daysBetween || 0;
      for (let i = 0; i < gap; i++) advanceDay(ctx.campaign);
    }
    state._debriefed = true; state.debrief = d;
    const settled = (state.debrief && state.debrief.outcome) || (win ? 'win' : 'failure');
    if (ctx.campaign && ctx.campaign.roster && (settled === 'win' || settled === 'partial')) ctx.campaign.roster.noteResult(state.opOrder, settled);
  }
  const nextId = ladder && ctx.campaign.missions && ctx.campaign.index < ctx.campaign.missions.length
    ? ctx.campaign.missions[ctx.campaign.index] : null;
  const word = (state.debrief && state.debrief.outcome) || (state.outcome && state.outcome.partial ? 'partial' : (win ? 'win' : 'failure'));
  const chips = [['win', 'Success'], ['partial', 'Partial'], ['failure', 'Failure']];
  const scale = chips.map(([k, label]) => `<span class="stamp${k === word ? ' on' : ''}" data-outcome="${k}">${label}</span>`).join(' ');
  const plus = n => (n < 0 ? '\u2212' : '+') + Math.abs(n | 0);
  const feeTpl = (NARRATIVE.ui && NARRATIVE.ui.debrief && NARRATIVE.ui.debrief.fee) || '';
  const feeLine = state.debrief && state.debrief.fee && feeTpl ? `<li>${esc(feeTpl.replace('{n}', String(Math.abs(state.debrief.fee | 0))))}</li>` : '';
  const ledger = state.debrief ? `<ul class="w-log"><li>Returned ${plus(state.debrief.unspent || 0)} PC</li><li>Payout ${plus((state.debrief.payout && state.debrief.payout.pc) || 0)} PC</li>${feeLine}${state.debrief.failureHeat ? '<li>Heat +' + state.debrief.failureHeat + ' on failure</li>' : ''}<li>Wallet ${state.debrief.wallet} PC</li></ul>` : '';
  const ranks = (ctx.campaign && ctx.campaign.roster) ? ctx.campaign.roster.staff.filter(op => state.opOrder.includes(op.id)).map(op => {
    const done = op.missionsCompleted || 0;
    const goal = (op.rank || 0) >= 1 ? TUNING.rosterRules.seniorAfter : TUNING.rosterRules.establishedAfter;
    const label = (op.rank || 0) >= 2 ? 'Senior' : done + ' / ' + goal;
    return `<li>${esc(op.code || op.id)} ${esc(label)}</li>`;
  }).join('') : '';
  const partial = word === 'partial' ? partialCopy(m.id) : null;
  const titled = (partial && partial.title) ? partial : (m.results && (m.results[o.result] || m.results[word === 'win' ? 'success' : word]));
  const title = (titled && titled.title) || (word === 'win' ? 'Directive fulfilled' : 'Directive failed');
  const summary = (titled && typeof titled.text === 'string' && titled.text) || '';
  const reason = o.reason || '';
  const t1 = state.targetOrder.map(id => state.targets[id]);
  root.innerHTML = `
  <div class="screen"><div class="result-wrap"><div class="result-card ${o.result}">
    <div class="eyebrow">${esc(m.name)} &middot; ${esc(m.id)}</div>
    <p class="outcome-scale">${scale}</p>
    <h1 id="resultTitle">${esc(title)}</h1>
    ${summary && summary !== reason ? `<p class="summary">${esc(summary)}</p>` : ''}
    ${reason ? `<p class="reason">${esc(reason)}</p>` : ''}
    ${win ? '' : `<ul class="w-log">${winProgress(state).filter(r => !r.met).map(r => `<li><b>${esc(r.route)}</b> ${esc(r.bits.join('; ') || r.text)}</li>`).join('')}</ul>`}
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
    <div class="actions">${nextId ? '<button class="btn-main" id="btnNext" type="button">Return to the map</button>' : (ladder ? '<button class="btn-main" id="btnChapter" type="button">Chapter end</button>' : '')}<button class="btn-plain" id="btnDossier" type="button">Dossier</button><button class="btn-plain" id="btnTitle" type="button">Return to title</button></div>
    <div class="eyebrow mt-3" style="color:var(--dim)"><span${tipAttr('seed')}>Seed ${state.seed}</span> &middot; Squad ${state.opOrder.join(' + ')}</div>
  </div></div></div>`;
  const next = qs('#btnNext', root);
  if (next) next.addEventListener('click', () => ctx.go('staff'));
  const end = qs('#btnChapter', root);
  if (end) end.addEventListener('click', () => ctx.go('chapter'));
  qs('#btnDossier', root).addEventListener('click', () => ctx.go('dossier', { back: 'result', page: 0 }));
  qs('#btnTitle', root).addEventListener('click', () => ctx.go('title'));
}
