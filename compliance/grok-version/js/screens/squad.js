/**
 * Operative selection: between Briefing and Game.
 * One card per pool entry: portrait or token, role, description, MP / vision,
 * and every available action with plain-words effect, risk, PC cost, base success chance and typical effects.
 * All action facts are computed from options.json by game/optionInfo.js, so they cannot drift from the rules.
 */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs, qsa } from '../ui/dom.js';
import { tipAttr } from '../ui/tooltips.js';
import { roleOptions } from '../game/optionInfo.js';
import * as SQ from '../game/squad.js';
import { TUNING } from '../data/tuning.js';
import { deployBudget, wageFor, suggestedBudget, refusalFor, applyRefusalOverride, heatEffects, assessDeploy, knownCardsPc } from '../game/metrics.js';
import { officerLine, displayCode, NARRATIVE } from '../game/narrative.js';
import { prepareMission } from '../game/mission.js';

const RISK = { low: 'Low', moderate: 'Moderate', high: 'High' };

/** Refusal override copy. The cost is taken from the wallet, so the label says Costs 2 PC. */
export function overrideBlock(camp, code) {
  const office = NARRATIVE.campaign.staffOffice || {};
  const hire = (NARRATIVE.campaign.roster.hireLines || {})[code] || {};
  const used = !!camp.refusalOverrideUsed;
  const once = String(office.overrideOnce || '').replaceAll('{n}', used ? '0' : '1');
  const why = (office.m02 && office.m02.overrideWhy) || '';
  const spoken = used && camp.overrideSpoken
    ? `<p class="opc-desc">${esc(hire.override || '')}</p><p class="opc-desc">${esc(office.overrideConfirm || '')}</p>` : '';
  const spent = used ? `<p class="opc-desc">${esc(office.overrideSpent || '')}</p>` : '';
  const full = office.overrideButton || '';
  const card = (office.m02 && office.m02.refusalCard) || '';
  const label = full.length >= 59 ? 'Attend anyway' : full;
  const btn = used ? '' : `<button type="button" class="btn-main override-go" title="${esc(full)}">${esc(label)}</button>`;
  return `<div class="override-block">${card ? `<p class="opc-desc">${esc(card)}</p>` : ''}<p class="opc-desc">${esc(why)}</p><p class="opc-desc">${esc(once)}</p>${spent}${spoken}${btn}</div>`;
}

export function spendOverride(camp) {
  const applied = applyRefusalOverride(camp);
  if (!applied.ok) return applied;
  camp.refusalOverrideUsed = true;
  camp.overrideUsed = true;
  camp.overrideSpoken = true;
  camp.wallet = Math.max(0, (camp.wallet | 0) - applied.pc);
  return applied;
}
const coord = ([c, r]) => String.fromCharCode(65 + c) + (r + 1);

function actionRow(o, sc) {
  const ok = o.onSuccess.length ? o.onSuccess.join('; ') : 'No listed effect.';
  const bad = o.onFailure.length ? o.onFailure.join('; ') : 'No listed result.';
  return `<li class="act${o.usableHere ? '' : ' is-unusable'}">
    <div class="act-head"><b>${esc(o.title)}</b>
      <span class="act-meta"><span class="rb rb-${o.risk}"${tipAttr('risk.' + o.risk)}>${RISK[o.risk]}</span>
      <span class="act-chance"${tipAttr('chance')}>${Math.round(o.chance * 100)}%</span>
      <span class="pcc${o.pc ? '' : ' is-none'}"${tipAttr(o.pc ? 'pc.cost' : 'pc.none')}>${o.pc ? '&minus;' + o.pc + ' ' + esc(sc.pc.label) : 'No ' + esc(sc.pc.label)}</span></span></div>
    <p class="act-plain">${esc(o.plain)}${o.usableHere ? '' : ` <em class="act-na"${tipAttr('squad.unusable')}>Not available on this assignment.</em>`}</p>
    <p class="act-fx"><span class="fx-ok">&#10003; ${esc(ok)}</span><span class="fx-bad">&#10007; ${esc(bad)}</span></p>
    <p class="act-needs">${esc(o.needs.filter(x => x !== 'any operative').join(' · '))}</p>
  </li>`;
}

export function mount(root, ctx, params = {}) {
  const { missionId, squad: initial } = params;
  const found = ctx.missions.find(x => x.id === missionId);
  const m = found && found.locations ? prepareMission(found) : found;
  if (!SQ.hasSquad(m)) { ctx.go('game', { missionId, squad: null }); return; }   // fixed-operative mission: nothing to choose
  const sq = m.squad, sc = m.scales;
  let sel = (initial || []).filter(id => sq.pool.some(p => p.id === id)).slice(0, sq.size);
  let take = null, loan = false, budgetTouched = false;
  const camp = ctx.campaign || { wallet: TUNING.wallet.standaloneStart, heat: 0, dayStartHeat: 0 };
  ctx.campaign = camp;

  const cards = sq.pool.map(p => {
    const role = m.roles[p.role], acts = roleOptions(m, ctx.catalog, p.role, ctx.props);
    const anyActs = roleOptions(m, ctx.catalog, p.role, ctx.props, { includeAny: true }).filter(o => o.any);
    const routes = ((m.briefing && m.briefing.routes) || []).filter(r => r.roles.includes(p.role));
    const helps = ((m.briefing && m.briefing.routes) || []).filter(r => (r.helpers || []).includes(p.role));
    const routeChips = routes.map(r => `<span class="meta-chip route"${tipAttr('route.' + r.route)}>Key to: ${esc(r.name)}</span>`).join('') +
      helps.map(r => `<span class="meta-chip"${tipAttr('route.' + r.route)}>Helps: ${esc(r.name)}</span>`).join('');
    const face = p.portrait || p.figure || role.figure || role.portrait;
    const token = face && face.includes('/tokens/');
    const figure = `<img class="fig-img${token ? ' is-token' : ''}" src="${esc(face)}" alt="${esc(p.label || role.label)}">`;
    const req = (sq.required || []).includes(p.role) ? `<span class="meta-chip diff"${tipAttr('squad.required')}>Required</span>` : '';
    const hire = (NARRATIVE.campaign.roster.hireLines || {})[p.code || p.id] || {};
    const refusedMark = p.refused ? `<span class="meta-chip diff">Refused</span>` : '';
    const refusedLines = p.refused ? `<p class="opc-desc">${esc(hire.refusal || '')}</p><div class="ov-slot" data-ov="${esc(p.code || p.id)}"></div>` : '';
    const lentMark = p.lent ? `<span class="meta-chip">Lent</span>` : '';
    return `<article class="opcard" data-id="${p.id}" style="--c:${p.color}">
      <div class="fig">${figure}<span class="fig-id">${esc(p.code || displayCode(p.id))}</span></div>
      <div class="opc-body">
        <div class="opc-head"><div><span class="eyebrow">${esc(role.title || '')}</span><h3>${esc(role.label)}</h3><small>${esc(p.code || displayCode(p.id))} &bull; ${esc(p.label)}</small></div>${req}${refusedMark}${lentMark}</div>
        ${refusedLines}
        ${officerLine(p.id, 'assign') ? `<p class="opc-desc">${esc(officerLine(p.id, 'assign'))}</p>` : ''}
        <p class="opc-desc">${esc(role.description || '')}</p>
        ${routeChips ? `<div class="opc-routes">${routeChips}</div>` : ''}
        <div class="opc-stats"><span${tipAttr('mp')}><small>MP</small><b>${p.mp}</b></span><span${tipAttr('vision')}><small>Vision</small><b>${p.vision}</b></span><span><small>Rank</small><b>${p.rank || 0}</b></span><span><small>Wage</small><b>${wageFor(p)}</b></span><span><small>Condition</small><b>${esc(p.condition || 'fit')}</b></span></div>
        <h6 class="opc-sub">Actions</h6>
        <ul class="acts">${acts.map(o => actionRow(o, sc)).join('')}</ul>
        ${anyActs.length ? `<h6 class="opc-sub"${tipAttr('anyone')}>Any operative can also</h6><ul class="acts acts-any">${anyActs.map(o => actionRow(o, sc)).join('')}</ul>` : ''}
        <button type="button" class="btn-plain opc-btn" data-toggle="${p.id}"></button>
      </div>
    </article>`;
  }).join('');

  root.innerHTML = `
  <div class="screen">
    <div class="page-bar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b></div></div><span class="crumb">${esc(m.name)} &middot; Assignment of operatives</span></div>
    <div class="page page-wide">
      <h2>Assign operatives</h2>
      <p class="lede">Choose ${sq.size} of ${sq.pool.length}. Picks fill the starting squares in order. Success chances shown are before supporting factors (and before a watching guard).${(m.briefing.routes || []).length ? ` This assignment has ${m.briefing.routes.length} routes; each card shows which route the operative is key to.` : ''}</p>
      <div class="squad-bar">
        <div class="slots" id="slots"${tipAttr('squad.slots')}></div>
        <div class="squad-actions"><button class="btn-plain" id="btnBack" type="button">Back</button><button class="btn-main" id="btnConfirm" type="button">Confirm squad</button></div>
      </div>
      <div class="squad-msg" id="squadMsg"></div>
      <div class="squad-wallet" id="wallet"></div>
      ${sq.pool.some(p => p.refused) ? `<p class="lede">${esc((NARRATIVE.campaign.staffOffice.m02 || {}).refusal || '')}</p>` : ''}
      <div class="opcards">${cards}</div>
    </div>
  </div>`;

  function render() {
    const st = SQ.squadStatus(m, sel);
    qs('#slots', root).innerHTML = Array.from({ length: sq.size }, (_, i) => {
      const p = sq.pool.find(x => x.id === sel[i]), cell = coord(sq.startCells[i]);
      if (!p) return `<div class="slot empty"><span class="slot-n">Slot ${i + 1}</span><b>Unassigned</b><small>Starts at ${cell}</small></div>`;
      const role = m.roles[p.role];
      return `<div class="slot" style="--c:${p.color}"><span class="op-badge"><img src="${esc(role.portrait)}" alt="" style="transform:scale(${role.zoom || 1})"></span><span><span class="slot-n">Slot ${i + 1}</span><b>${p.id} &bull; ${esc(role.label)}</b><small>Starts at ${cell}</small></span></div>`;
    }).join('') + `<div class="slot-count"><b id="squadCount">${st.count} / ${st.size}</b><small>${st.full ? 'Squad complete' : 'Select ' + (st.size - st.count) + ' more'}</small></div>`;
    qsa('.opcard', root).forEach(card => {
      const id = card.dataset.id, on = sel.includes(id), can = SQ.canToggle(m, sel, id);
      card.classList.toggle('is-sel', on);
      card.classList.toggle('is-blocked', !on && !can.ok);
      const b = qs('.opc-btn', card);
      b.textContent = on ? `Remove (slot ${sel.indexOf(id) + 1})` : 'Select';
      b.classList.toggle('btn-main', on); b.classList.toggle('btn-plain', !on);
    });
    const conf = qs('#btnConfirm', root);
    conf.disabled = !st.valid;
    conf.textContent = st.valid ? 'Confirm squad' : `Confirm squad (${st.count}/${st.size})`;
    qs('#squadMsg', root).textContent = st.missing.length ? `Required: ${st.missing.map(r => m.roles[r].label).join(', ')}.` : '';
    const ops = sel.map(id => sq.pool.find(p => p.id === id));
    const wages = ops.reduce((n, o) => n + wageFor(o), 0);
    const picture = assessDeploy({ mission: m, pool: sq.pool, wallet: camp.wallet });
    const directedOnly = picture.mode === 'directed';
    const cardsPc = knownCardsPc(ops, ctx.catalog);
    const wall = camp.wallet + (!directedOnly && loan ? TUNING.wallet.loan.pc : 0);
    const pay = directedOnly ? 0 : wages;
    const left = wall - pay;
    const minB = TUNING.wallet.minBudget;
    const short = !directedOnly && left < minB;
    const suggested = directedOnly ? TUNING.wallet.directed.budget : suggestedBudget({ wallet: wall, wages: pay, cardsPc });
    const maxTake = directedOnly ? TUNING.wallet.directed.budget : Math.max(0, Math.min(TUNING.wallet.missionBudgetMax, left));
    if (directedOnly) take = TUNING.wallet.directed.budget;
    else if (take === null || take > maxTake) take = Math.min(Math.max(suggested, minB), maxTake);
    const levy = heatEffects(camp.heat || 0);
    const levyLine = levy.levy ? `<p class="t-muted"${tipAttr(levy.levy === -1 ? 'levy.watched' : 'levy.referred')}>${esc(levy.levyLabel)}: ${levy.levy} PC per day.</p>` : '';
    const loanFixes = !directedOnly && short && (camp.wallet + TUNING.wallet.loan.pc - wages >= minB);
    const box = qs('#wallet', root);
    const after = directedOnly ? camp.wallet : (short ? camp.wallet : left - take);
    box.innerHTML = `<div class="wallet${short ? ' is-neg' : ''}"><h3${tipAttr('pc')}>PC</h3>
      <div class="flow" aria-label="Wallet ${wall}, minus wages ${pay}, equals ${left}"><div><small>Wallet</small><b>${wall}</b></div><span>−</span><div><small>Wages</small><b class="wg">${pay}</b></div><span>=</span><div><small>Left</small><b class="${short ? 'neg' : ''}">${left}</b></div></div>
      <div class="take"><small>${directedOnly ? 'Directed assignment budget' : 'Then take into the mission (max ' + TUNING.wallet.missionBudgetMax + ')'}</small>
        <div class="stepper"><button type="button" class="btn-ghost" id="dec" ${short || directedOnly ? 'disabled' : ''}>−</button><output id="takeval">${short ? 0 : take}</output><button type="button" class="btn-ghost" id="inc" ${short || directedOnly ? 'disabled' : ''}>+</button><span class="t-muted">Suggested ${suggested}. Wallet after: ${after}</span></div></div>
      <div class="wl-msg${short ? ' neg' : ''}"><b>${directedOnly ? 'Directed assignment' : short ? 'Below the minimum budget' : 'Wages first'}</b> ${directedOnly ? 'No legal squad can deploy. Wages are waived, Heat +2, and the 5 PC budget is not returned.' : short ? 'The mission needs at least ' + minB + ' PC after wages. Take a Directorate loan (+2 PC). Interest is +2 Heat.' : 'Wages come out of the wallet, then you choose the mission budget. Spending it to 0 is allowed. Only a penalty that takes PC to 0 or below loses the assignment.'}</div>
      ${levyLine}
      ${loanFixes && !loan ? '<button type="button" class="btn-main" id="loan" style="margin-top:8px"' + tipAttr('interest') + '>Take Directorate loan</button>' : (loan && !directedOnly ? '<button type="button" class="btn-plain" id="loan" style="margin-top:8px">Repay loan</button>' : '')}
    </div>`;
    const dec = qs('#dec', root), inc = qs('#inc', root);
    if (dec) dec.onclick = () => { take = Math.max(TUNING.wallet.stepperMin, take - 1); budgetTouched = true; render(); };
    if (inc) inc.onclick = () => { take = Math.min(maxTake, take + 1); budgetTouched = true; render(); };
    const loanBtn = qs('#loan', root);
    if (loanBtn) loanBtn.onclick = () => { loan = !loan; take = null; budgetTouched = false; render(); };
    const hit = !directedOnly && ops.map(o => refusalFor(o, m, camp)).find(r => r.refused);
    const refused = hit && !camp.refusalOverrideUsed;
    const directedRefused = directedOnly && ops.some(o => refusalFor(o, m, camp).refused);
    qsa('.ov-slot', root).forEach(slot => { slot.innerHTML = overrideBlock(camp, slot.dataset.ov); });
    if (hit) {
      const who = (hit.hired && TUNING.roster[hit.hired] && TUNING.roster[hit.hired].code) || 'HAL';
      box.insertAdjacentHTML('beforeend', overrideBlock(camp, who));
    }
    qsa('.override-go', root).forEach(ov => { ov.onclick = e => { e.stopPropagation(); if (spendOverride(camp).ok) { take = null; render(); } }; });
    if (directedRefused) box.insertAdjacentHTML('beforeend', `<p class="wl-msg neg"><b>This operative refuses.</b> A Directed assignment cannot override a refusal.</p>`);
    conf.disabled = !st.valid || short || !!refused || directedRefused;
  }

  function toggle(id) {
    const can = SQ.canToggle(m, sel, id);
    if (!can.ok) { qs('#squadMsg', root).textContent = can.reason; return; }
    sel = SQ.toggle(m, sel, id); take = null; render();
  }

  // Whole card toggles; the button is the obvious target, tooltips inside still work on hover.
  qsa('.opcard', root).forEach(card => card.addEventListener('click', e => { if (e.target.closest('.override-go')) return; if (!e.target.closest('[data-tip]') || e.target.closest('.opc-btn')) toggle(card.dataset.id); }));
  qs('#btnBack', root).addEventListener('click', () => ctx.go(params.fromMap ? 'missionMap' : 'world', { missionId }));
  qs('#btnConfirm', root).addEventListener('click', () => {
    if (!SQ.squadStatus(m, sel).valid) return;
    const ops = sel.map(id => sq.pool.find(p => p.id === id));
    const picture = assessDeploy({ mission: m, pool: sq.pool, wallet: camp.wallet });
    const directed = picture.mode === 'directed';
    const dep = deployBudget({
      wallet: camp.wallet, heat: camp.heat, dayStartHeat: camp.dayStartHeat ?? camp.heat,
      gainedToday: camp.heatGainedToday || 0, operatives: ops,
      budget: directed ? null : take, takeLoan: loan, directed,
      cardsPc: knownCardsPc(ops, ctx.catalog),
    });
    if (!dep.ok) { qs('#squadMsg', root).textContent = 'The wallet cannot cover a legal deploy.'; return; }
    camp.wallet = dep.wallet; camp.heat = dep.heat; camp.heatGainedToday = dep.gainedToday;
    if (camp.deployment) camp.deployment.directed = dep.directed;
    const gameParams = {
      missionId, squad: [...sel], budget: dep.budget, wages: dep.wages, heat: dep.heat,
      dayStartHeat: camp.dayStartHeat ?? 0, gainedToday: dep.gainedToday, directed: dep.directed,
      budgetTouched, deploy: { mode: dep.mode, wages: dep.wages, budget: dep.budget, loan: dep.loan, heat: dep.heat },
    };
    if (m.locations && m.locations[0] && m.locations[0].board) {
      const start = (m.locations || []).find(l => l.id === (m.squad && m.squad.startLocation)) || m.locations[0];
      ctx.go('transition', { place: start.name, title: m.name, next: 'game', game: gameParams });
      return;
    }
    ctx.go('game', gameParams);
  });
  render();
}
