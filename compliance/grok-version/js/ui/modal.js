/**
 * modal.js — thin wrapper around Bootstrap modals.
 * Modals are created on demand and removed from the DOM when hidden, so screens never leak backdrops.
 */
import { el, esc } from './dom.js';

/**
 * Create and show a modal.
 * @returns {{root:HTMLElement, hide:()=>void, instance:any}}
 */
export function openModal({ id, size = '', title = '', titleHtml = null, body = '', footer = '', staticBackdrop = false, onHidden }) {
  const root = el('div', 'modal fade');
  root.id = id; root.tabIndex = -1; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="modal-dialog modal-dialog-centered ${size}"><div class="modal-content">
    <div class="modal-header">${titleHtml || `<h5 class="modal-title" style="font-size:14px;letter-spacing:.1em">${esc(title)}</h5>`}</div>
    <div class="modal-body">${body}</div>
    <div class="modal-footer">${footer}</div></div></div>`;
  document.body.appendChild(root);
  const instance = new window.bootstrap.Modal(root, staticBackdrop ? { backdrop: 'static', keyboard: false } : {});
  root.addEventListener('hidden.bs.modal', () => { instance.dispose(); root.remove(); if (onHidden) onHidden(); });
  instance.show();
  return { root, instance, hide: () => instance.hide() };
}

/** Yes/No confirmation. Resolves true when confirmed. */
export function confirmModal(title, text, yesLabel = 'Confirm') {
  return new Promise(resolve => {
    let answer = false;
    const m = openModal({
      id: 'confirmModal', title,
      body: `<p class="confirm-text">${esc(text)}</p>`,
      footer: `<button type="button" class="btn-cancel" data-no>Cancel</button><button type="button" class="btn-main" data-yes style="padding:5px 18px;font-size:11px">${esc(yesLabel)}</button>`,
      onHidden: () => resolve(answer)
    });
    m.root.querySelector('[data-no]').addEventListener('click', () => m.hide());
    m.root.querySelector('[data-yes]').addEventListener('click', () => { answer = true; m.hide(); });
  });
}

/** Close every open modal and drop leftover backdrops (called when a screen unmounts). */
export function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => { const i = window.bootstrap.Modal.getInstance(m); if (i) i.dispose(); m.remove(); });
  document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());
  document.body.classList.remove('modal-open'); document.body.style.removeProperty('overflow'); document.body.style.removeProperty('padding-right');
}
