/**
 * directiveModal.js — the Directive choice menu (design doc section 8).
 * Header = operative -> target, then one row per available option, plus Pass.
 */
import { esc, qs } from './dom.js';
import { openModal } from './modal.js';
import { optionsFor, supportsFor, effectiveRisk } from '../game/rules.js';

const RISK_LABEL = { low: 'Low', moderate: 'Moderate', high: 'High' };
const KIND_LABEL = { site: 'Location', organiser: 'Agitator', group: 'Group token', clerk: 'Official' };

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
    const tg = op.targets[ti], t = s.targets[tg.id];
    $('#dirTitle').innerHTML =
      `<span class="dm-badge" style="--c:${op.color}"><img src="${role.portrait}" alt="" style="transform:scale(${role.zoom || 1})"></span>` +
      `<span class="dm-who"><b>${op.id} • ${esc(op.label.toUpperCase())}</b><small>${esc(role.label)}</small></span><span class="dm-arrow">&rarr;</span>` +
      `<span class="dm-target"><b>${esc(t.name)}</b><small>${KIND_LABEL[t.kind] || t.kind} &middot; compliance ${t.compliance}%${tg.adjacent ? '' : ' &middot; observed, not adjacent'}</small></span>`;
    const tabs = $('#dirTargets'); tabs.innerHTML = '';
    if (op.targets.length > 1) {
      op.targets.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dm-tab' + (i === ti ? ' is-on' : ''); b.dataset.i = i; b.textContent = s.targets[x.id].name; tabs.appendChild(b); });
      tabs.classList.remove('d-none');
    } else tabs.classList.add('d-none');

    const opts = optionsFor(s, op, tg), body = $('#dirOptions'), sup = supportsFor(s, op, tg.id);
    body.innerHTML = '';
    const rows = opts.map(o => {
      const risk = effectiveRisk(o.risk, sup);
      return `<button type="button" class="dm-opt" data-opt="${o.id}"><span class="dm-opt-main"><b>${esc(o.title)}</b><small>${esc(o.preview || '')}${sup.length ? ` <em>(${esc(sup[0].toLowerCase())})</em>` : ''}</small></span>` +
        `<span class="dm-opt-meta"><span class="rb rb-${risk}">${RISK_LABEL[risk]}${risk !== o.risk ? ' &darr;' : ''}</span><span class="pcc${o.pc ? '' : ' is-none'}">${o.pc ? '&minus;' + o.pc + ' PC' : 'No PC'}</span></span></button>`;
    });
    body.innerHTML = (rows.length ? rows.join('') : '<div class="dm-empty">No options currently qualify for this target. Requirements that are not met are omitted.</div>') +
      '<button type="button" class="dm-opt dm-pass" data-opt="pass"><span class="dm-opt-main"><b>Pass</b><small>No directive this turn. No cost.</small></span><span class="dm-opt-meta"><span class="rb rb-none">&mdash;</span><span class="pcc is-none">No PC</span></span></button>';
    $('#dirMods').innerHTML = sup.length ? `<b>Modifiers</b> ${sup.map(esc).join(' &middot; ')}` : '<b>Modifiers</b> none';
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
