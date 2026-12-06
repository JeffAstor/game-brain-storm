/**
 * tooltips.js — one delegated tooltip/popover manager for the whole app.
 *
 * Mark any element with  data-tip="key"  (key into data/glossary.json) and optionally
 * data-tip-extra="text"  for a context line (e.g. "Currently 50%"). Hovering or focusing it shows a
 * Bootstrap tooltip; entries with "long": true (or long text) show as a hover popover instead.
 * Delegation means freshly re-rendered elements need no setup, and only one tip exists at a time.
 */
import { esc } from './dom.js';

let glossary = {}, active = null;

export function initTooltips(g) {
  glossary = g || {};
  document.addEventListener('mouseover', onEnter);
  document.addEventListener('focusin', onEnter);
  document.addEventListener('mouseout', e => { if (active && !active.el.contains(e.relatedTarget)) hideTips(); });
  document.addEventListener('focusout', () => hideTips());
  document.addEventListener('pointerdown', () => hideTips(), true);   // clicking re-renders; drop the tip first
}

/** Glossary entry for a key ("po.Secure" also matches "po.secure"). */
export function entry(key) { return glossary[key] || glossary[String(key).toLowerCase()] || null; }

function onEnter(e) {
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (!el || (active && active.el === el)) return;
  const g = entry(el.dataset.tip);
  if (!g || g.title == null || g.text == null) return;
  hideTips();
  const extra = el.dataset.tipExtra ? `<span class="tip-extra">${esc(el.dataset.tipExtra)}</span>` : '';
  const placement = el.dataset.tipPlace || 'auto';
  const W = window.bootstrap, isLong = g.long || g.text.length > 150;
  // animation:false: Bootstrap's fade-in completion callback throws if the tip is disposed mid-fade
  // (fast mouse moves, or a re-render under the pointer); without the fade it completes synchronously.
  const inst = isLong
    ? new W.Popover(el, { trigger: 'manual', animation: false, html: true, placement, container: 'body', customClass: 'cx-pop', title: esc(g.title), content: esc(g.text) + extra })
    : new W.Tooltip(el, { trigger: 'manual', animation: false, html: true, placement, container: 'body', customClass: 'cx-tip', title: `<b>${esc(g.title)}</b><span>${esc(g.text)}</span>${extra}` });
  inst.show();
  active = { el, inst };
}

/** Remove the visible tip (called on screen changes and re-renders). */
export function hideTips() {
  if (active) { try { active.inst.dispose(); } catch (e) { /* element already gone */ } active = null; }
  document.querySelectorAll('body > .tooltip, body > .popover').forEach(t => t.remove());
}

/** Attribute string helper for templates: tipAttr('pc') -> ' data-tip="pc"'. */
export const tipAttr = (key, extra) => ` data-tip="${esc(key)}"${extra ? ` data-tip-extra="${esc(extra)}"` : ''}`;
