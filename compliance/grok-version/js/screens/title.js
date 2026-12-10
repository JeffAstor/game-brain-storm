/** Title screen: logo, New assignment, Resume file (not available yet). */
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
        <button class="btn-main" id="btnNew" type="button">New assignment</button>
        <button class="btn-plain is-disabled" id="btnLoad" type="button" aria-disabled="true" title="The file is not available.">Resume file</button>
      </div>
    </div>
    <div class="title-foot">TEST BUILD</div>
  </div>`;
  qs('#btnNew', root).addEventListener('click', () => ctx.go('missionSelect'));
  // Resume file is a stub: it stays clickable only to explain itself.
  qs('#btnLoad', root).addEventListener('click', () => toast('The file is not available.'));
}
