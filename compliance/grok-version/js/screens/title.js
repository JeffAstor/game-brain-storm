/** Title screen: logo, New Game, Load Game (not available yet). */
import { LOGO_SVG } from '../ui/icons.js';
import { toast } from '../ui/toast.js';
import { qs } from '../ui/dom.js';

export function mount(root, ctx) {
  root.innerHTML = `
  <div class="screen title-screen">
    <div class="title-bg"></div>
    <div class="title-box">
      ${LOGO_SVG(54)}
      <h1>COMPLIANCE</h1>
      <div class="tagline">Directorate of Harmonious Outcomes</div>
      <div class="title-menu">
        <button class="btn-main" id="btnNew" type="button">New Game</button>
        <button class="btn-plain is-disabled" id="btnLoad" type="button" aria-disabled="true" title="Not yet available">Load Game</button>
      </div>
    </div>
    <div class="title-foot">PHASE 0 &middot; TEST BUILD</div>
  </div>`;
  qs('#btnNew', root).addEventListener('click', () => ctx.go('missionSelect'));
  // Load Game is intentionally a stub for Phase 0: it stays clickable only to explain itself.
  qs('#btnLoad', root).addEventListener('click', () => toast('Load Game: not yet available.'));
}
