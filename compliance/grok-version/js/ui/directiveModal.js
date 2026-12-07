/**
 * directiveModal.js — the Directive choice menu (design doc section 8).
 * Header = operative -> target, then one row per available option, plus Pass.
 */
import { esc, qs } from './dom.js';
import { tipAttr } from './tooltips.js';
import { openModal } from './modal.js';
import { optionsFor, supportsFor, assessRisk, chanceFor, watchersOf, itemsAtHand } from '../game/rules.js';
import { entityById } from '../game/state.js';
import { TUNING } from '../data/tuning.js';

const RISK_LABEL = Object.fromEntries(TUNING.risk.ladder.map(r => [r.id, r.label]));
const KIND_LABEL = { site: 'Location', organiser: 'Agitator', group: 'Group token', clerk: 'Official', guard: 'Guard', door: 'Door', cabinet: 'Cabinet', desk: 'Desk', radio: 'Radio', notice: 'Notice board' };
const STATE_LABEL = { locked: 'locked', closed: 'closed', open: 'open' };

/**
 * @param s state   @param op operative   @param onChoose (optionId, targetId) => void
 */
export function openDirectiveModal(s, op, onChoose) {
  let ti = 0;
  const role = s.mission.roles[op.role];
  const m = openModal({
    id: 'dirModal', size: 'modal-lg',
    titleHtml: '<h5 class="dm-title" id="dirTitle"></h5>',
    body: '<div class="dm-tabs d-none" id="dirTargets"></div><div class="dm-mods" id="dirMods"></div><div id="dirOptions"></div>',
    footer: '<span class="dm-foot-note" id="dirPC"></span><button type="button" class="btn-cancel" data-bs-dismiss="modal" id="dirCancel">Cancel</button>'
  });
  const $ = sel => qs(sel, m.root);

  function render() {
    const tg = op.targets[ti], t = entityById(s, tg.id);
    const detail = tg.prop
      ? `<span${tipAttr('prop.' + tg.kind)}>${KIND_LABEL[tg.kind] || tg.kind}</span>${t.state ? ' &middot; ' + STATE_LABEL[t.state] : ''}${t.holds && t.holds.length ? ' &middot; holds ' + t.holds.map(i => esc(s.items[i].name)).join(', ') : ''}`
      : `${KIND_LABEL[t.kind] || t.kind} &middot; <span${tipAttr('compliance')}>compliance ${t.compliance}%</span>`;
    $('#dirTitle').innerHTML =
      `<span class="dm-badge" style="--c:${op.color}"><img src="${role.portrait}" alt="" style="transform:scale(${role.zoom || 1})"></span>` +
      `<span class="dm-who"><b>${op.id} • ${esc(op.label.toUpperCase())}</b><small>${esc(role.label)}</small></span><span class="dm-arrow">&rarr;</span>` +
      `<span class="dm-target"><b>${esc(t.name)}</b><small>${detail}${tg.adjacent ? ` &middot; <span${tipAttr('adjacency')}>adjacent</span>` : ` &middot; <span${tipAttr('los')}>observed, not adjacent</span>`}</small></span>`;
    const tabs = $('#dirTargets'); tabs.innerHTML = '';
    if (op.targets.length > 1) {
      op.targets.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dm-tab' + (i === ti ? ' is-on' : ''); b.dataset.i = i; b.textContent = entityById(s, x.id).name; tabs.appendChild(b); });
      tabs.classList.remove('d-none');
    } else tabs.classList.add('d-none');

    const opts = optionsFor(s, op, tg), body = $('#dirOptions'), sup = supportsFor(s, op, tg.id);
    const watchers = watchersOf(s, op), hand = itemsAtHand(s, op);
    body.innerHTML = '';
    const rows = opts.map(o => {
      const assessed = assessRisk(s, op, o, t, { crossRole: !!o.crossRole });
      const watched = assessed.watched;
      const basePct = Math.round(chanceFor(s, o.risk) * 100);
      const rollPct = Math.round(assessed.chance * 100);
      const steps = [];
      if (assessed.resolveStep) steps.push('Resolve ' + (assessed.resolveStep > 0 ? '+' : '') + assessed.resolveStep);
      for (const name of assessed.supports || []) steps.push(name);
      if (assessed.leverage) steps.push('Leverage: ignores Resolve');
      const riskTip = tipAttr('chance', `${RISK_LABEL[o.risk] || o.risk} ${basePct}%. Rolls at ${rollPct}%.${steps.length ? ' ' + steps.join(', ') + '.' : ''}`);
      const note = [o.covert ? `<em${tipAttr('covert')}>covert${watched ? ', guard watching' : ''}</em>` : '', sup.length ? `<em>(${esc(sup[0].toLowerCase())})</em>` : ''].filter(Boolean).join(' ');
      const stepLine = steps.length ? `<small class="dm-steps">${esc(steps.join(' · '))}</small>` : '';
      return `<button type="button" class="dm-opt" data-opt="${o.id}"><span class="dm-opt-main"><b>${esc(o.title)}</b><small>${esc(o.preview || '')} ${note}</small></span>` +
        `<span class="dm-opt-meta"><span class="rb rb-${o.risk}"${riskTip}>${RISK_LABEL[o.risk] || o.risk}</span><span class="dm-pct"${tipAttr('chance')}>${basePct}%</span>${stepLine}<span class="pcc${o.pc ? '' : ' is-none'}"${tipAttr(o.pc ? 'pc.cost' : 'pc.none')}>${o.pc ? '&minus;' + o.pc + ' PC' : 'No PC'}</span></span></button>`;
    });
    body.innerHTML = (rows.length ? rows.join('') : '<div class="dm-empty">No option currently qualifies for this target. Unmet requirements are not listed.</div>') +
      '<button type="button" class="dm-opt dm-pass" data-opt="pass" data-tip="pass"><span class="dm-opt-main"><b>Pass</b><small>No directive this turn. No cost.</small></span><span class="dm-opt-meta"><span class="rb rb-none">&mdash;</span><span class="pcc is-none">No PC</span></span></button>';
    $('#dirMods').dataset.tip = 'modifiers';
    const mods = sup.map(esc).concat(watchers.length ? [`${esc(watchers.map(w => w.name).join(', '))} can see ${op.id} (covert work riskier)`] : []).concat(hand.length ? [`In hand: ${hand.map(i => esc(s.items[i].name)).join(', ')}`] : []);
    $('#dirMods').innerHTML = mods.length ? `<b>Modifiers</b> ${mods.join(' &middot; ')}` : '<b>Modifiers</b> none';
    $('#dirPC').textContent = `${s.mission.scales.pc.label} ${s.pc}`;
  }

  m.root.addEventListener('click', e => {
    const opt = e.target.closest('.dm-opt'), tab = e.target.closest('.dm-tab');
    if (opt) { const tid = op.targets[ti].id, id = opt.dataset.opt; m.hide(); onChoose(id, tid); }
    else if (tab) { ti = +tab.dataset.i; render(); }
  });
  render();
  return m;
}
