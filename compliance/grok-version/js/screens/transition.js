/** Location card. 600 ms in, 900 ms hold, 400 ms out. A click or a key skips it. */
import { qs } from '../ui/dom.js';

const IN_MS = 600;
const HOLD_MS = 900;
const OUT_MS = 400;

export function mount(root, ctx, params = {}) {
  const title = params.title || 'The assignment opens.';
  const place = params.place || '';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
  <div class="screen trans${reduced ? ' is-reduced' : ''}${params.freeze ? ' is-hold' : ''}">
    <div class="trans-card" id="transCard">
      <div class="eyebrow">LOCATION</div>
      <h1>${place}</h1>
      <p>${title}</p>
    </div>
  </div>`;
  const goOn = () => ctx.go(params.next || 'game', params.game || {});
  if (params.freeze) return;
  const card = qs('#transCard', root);
  let timer = 0;
  let left = false;
  let armed = false;
  setTimeout(() => { armed = true; }, 400);
  const leave = () => {
    if (left || !armed) return;
    left = true;
    clearTimeout(timer);
    root.removeEventListener('click', leave);
    window.removeEventListener('keydown', leave);
    goOn();
  };
  root.addEventListener('click', leave);
  window.addEventListener('keydown', leave);
  const holdForShot = (() => { try { return sessionStorage.getItem('tester') === '1'; } catch (e) { return false; } })();
  if (!holdForShot && reduced) {
    card.classList.add('is-in');
    timer = setTimeout(leave, 150);
  } else if (!holdForShot) {
    requestAnimationFrame(() => card.classList.add('is-in'));
    timer = setTimeout(() => { card.classList.add('is-out'); timer = setTimeout(leave, OUT_MS); }, IN_MS + HOLD_MS);
  } else card.classList.add('is-in');
  return () => { clearTimeout(timer); root.removeEventListener('click', leave); window.removeEventListener('keydown', leave); };
}

export const TRANSITION = { in: IN_MS, hold: HOLD_MS, out: OUT_MS, reduced: 150 };
