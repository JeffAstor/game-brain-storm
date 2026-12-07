/**
 * resolutionPopup.js — shows each directive's outcome as a quick card during Resolution.
 *
 * Card: operative portrait, option title, target, a rubber-stamp SUCCESS / FAILURE (CSS animation, ~500 ms),
 * and small deltas (compliance, PC, Public Order, notes). Auto-advances after HOLD_MS or on click / Enter /
 * Space / Esc, then the next record. All motion is CSS; JS only swaps cards and runs the timer.
 */
import { el, esc } from './dom.js';
import { tipAttr } from './tooltips.js';
import { TUNING } from '../data/tuning.js';

export const HOLD_MS = 2000;   // time each card stays up (stamp lands at ~0.7 s, so ~1.3 s to read the deltas)
const riskLabel = id => { const row = TUNING.risk.ladder.find(r => r.id === id); return row ? row.label : ''; };
const riskIndex = id => TUNING.risk.ladder.findIndex(r => r.id === id);
const signed = n => (n > 0 ? '+' : '\u2212') + Math.abs(n);

/** Delta chips for one outcome record. Pure apart from string building, so it is easy to check. */
export function deltaChips(rec, mission) {
  const sc = mission.scales, chips = [];
  if (rec.comp) chips.push({ cls: rec.comp > 0 ? 'up' : 'down', tip: 'compliance', text: `${sc.compliance.label} ${signed(rec.comp)}% \u2192 ${rec.compAfter}%` });
  if (rec.pcPaid) chips.push({ cls: 'down', tip: 'pc.cost', text: `${sc.pc.label} \u2212${rec.pcPaid} (paid on lock)` });
  if (rec.pc) chips.push({ cls: rec.pc > 0 ? 'up' : 'down', tip: 'pc', text: `${sc.pc.label} ${signed(rec.pc)}` });
  if (rec.po) {
    const name = sc.publicOrder.levels.find(l => l.level === rec.poAfter).name;
    chips.push({ cls: rec.po > 0 ? 'up' : 'down', tip: 'po', text: `${sc.publicOrder.label} ${signed(rec.po)} \u2192 ${name}` });
  }
  if (rec.removed) chips.push({ cls: 'up', tip: 'npc', text: 'Target removed' });
  if (rec.intel) chips.push({ cls: 'up', tip: 'intel', text: 'Observation on file' });
  if (rec.reveal) chips.push({ cls: 'up', tip: 'fog', text: 'Fog cleared' });
  if (rec.paperwork) chips.push({ cls: 'up', tip: 'intel', text: 'Paperwork on file' });
  if (rec.unlocked) chips.push({ cls: 'up', tip: 'prop.door', text: `${rec.unlocked} open` });
  if (rec.picked) chips.push({ cls: 'up', tip: 'carry', text: `${rec.picked} taken` });
  if (rec.filed) chips.push({ cls: 'up', tip: 'route.documentation', text: `${rec.filed} amended` });
  if (rec.intelOn && rec.intelOn.length) chips.push({ cls: 'up', tip: 'intel', text: `Observation on file: ${rec.intelOn.join(', ')}` });
  if (rec.flag) { const r = routeName(mission, rec.flag); if (r) chips.push({ cls: 'up obj', tip: 'routes', text: `Objective step: ${r}` }); }
  if (!chips.length) chips.push({ cls: 'none', tip: '', text: 'No change recorded' });
  return chips;
}

/** Name of the win route a flag belongs to (for the "Objective step" chip). */
function routeName(m, flag) {
  const walk = (c, name) => { if (!c) return null; if (c.type === 'flag' && c.flag === flag) return name; for (const x of c.of || []) { const h = walk(x, x.name || name); if (h) return h; } return null; };
  for (const w of m.win) { const h = walk(w, w.name); if (h) return h; }
  return null;
}

/**
 * Play the records one after another. onStep(rec, index) runs as each card appears (the game uses it to
 * move the NPC's compliance ring step by step). Resolves when the last card is dismissed.
 */
export function playResolution(records, s, onStep) {
  return new Promise(resolve => {
    if (!records.length) return resolve();
    const m = s.mission;
    const overlay = el('div', 'rp-overlay'); overlay.id = 'rpOverlay';
    document.body.appendChild(overlay);
    let i = -1, timer = null;

    function show() {
      clearTimeout(timer);
      i++;
      if (i >= records.length) { cleanup(); return resolve(); }
      const r = records[i], op = s.ops[r.opId], role = m.roles[r.role];
      const chips = deltaChips(r, m).map((c, k) =>
        `<span class="rp-chip ${c.cls}" style="animation-delay:${720 + k * 90}ms"${c.tip ? tipAttr(c.tip) : ''}>${esc(c.text)}</span>`).join('');
      const shifted = riskIndex(r.risk) - riskIndex(r.baseRisk);
      const riskNote = shifted < 0 ? ` (improved from ${riskLabel(r.baseRisk)})` : shifted > 0 ? ` (raised from ${riskLabel(r.baseRisk)})` : (r.watched ? ' (guard watching)' : '');
      overlay.innerHTML = `
        <div class="rp-card ${r.ok ? 'ok' : 'bad'}" role="status" aria-live="polite" style="--c:${op.color}; --hold:${HOLD_MS}ms">
          <div class="rp-head">
            <span class="op-badge rp-badge"><img src="${esc(role.portrait)}" alt="" style="transform:scale(${role.zoom || 1})"></span>
            <div class="rp-who"><small>${r.opId} &bull; ${esc(role.label)} &rarr; ${esc(r.targetName)}</small><b>${esc(r.title)}</b>
              <span class="rp-risk">${riskLabel(r.risk)} risk${riskNote} &middot; ${Math.round(r.chance * 100)}% chance</span></div>
            <span class="rp-n">${i + 1} / ${records.length}</span>
          </div>
          <div class="rp-stampzone"><span class="rp-stamp">${r.ok ? 'Success' : 'Failure'}</span></div>
          <div class="rp-chips">${chips}</div>
          <p class="rp-text">${esc(r.text)}</p>
          <div class="rp-foot"><span>Click to continue</span><i class="rp-timer"></i></div>
        </div>`;
      overlay.dataset.index = i; overlay.dataset.result = r.ok ? 'ok' : 'bad';
      if (onStep) onStep(r, i);
      timer = setTimeout(show, HOLD_MS);
    }
    const onKey = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); show(); } };
    function cleanup() { clearTimeout(timer); document.removeEventListener('keydown', onKey); overlay.remove(); }
    overlay.addEventListener('click', show);
    document.addEventListener('keydown', onKey);
    show();
  });
}
