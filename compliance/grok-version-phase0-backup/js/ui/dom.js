/** dom.js — tiny DOM helpers shared by the screens. */
export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** el('div', 'cls', '<b>html</b>') — create an element. */
export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

/** Escape text before putting it into innerHTML. Mission JSON is data, so always escape it. */
export const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
