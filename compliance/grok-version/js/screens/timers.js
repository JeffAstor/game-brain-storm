/** Component sheet for the countdown. The same markup the mission screen uses. */
import { LOGO_SVG } from '../ui/icons.js';
import { timerHtml } from '../ui/timer.js';
import { qs } from '../ui/dom.js';

export function mount(root, ctx) {
  const crisis = timerHtml({ id: 'crisis', label: 'Inquiry', remaining: 2, total: 2, note: 'A lost Inquiry if the turns expire.' });
  const taxi = timerHtml({ id: 'taxi', label: 'Taxi', remaining: 6, total: 6, note: 'At the door on the last turn.' });
  root.innerHTML = `
  <div class="screen">
    <header class="topbar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b><small>TIMERS</small></div></div></header>
    <div class="page" style="max-width:520px">
      <h2>Timers</h2>
      <p class="lede">One component. The crisis counts down two turns. A taxi, or any other clock, is the same object with different data.</p>
      ${crisis}
      ${taxi}
      <div class="actions"><button class="btn-plain" type="button" id="back">Return to title</button></div>
    </div>
  </div>`;
  qs('#back', root).onclick = () => ctx.go('title');
}
