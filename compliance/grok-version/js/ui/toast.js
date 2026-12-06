/** toast.js — small Bootstrap toast, used for "Not yet available" style messages. */
import { el, esc } from './dom.js';

export function toast(message, ms = 2600) {
  const host = document.getElementById('toasts');
  const t = el('div', 'toast align-items-center', `<div class="d-flex"><div class="toast-body">${esc(message)}</div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`);
  t.setAttribute('role', 'status');
  host.appendChild(t);
  const inst = new window.bootstrap.Toast(t, { delay: ms });
  t.addEventListener('hidden.bs.toast', () => t.remove());
  inst.show();
}
