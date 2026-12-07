/** Chapter end. Commended, Reassigned, or Retired. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { tally } from '../game/campaign.js';

const TITLES = { commended: 'Commended', reassigned: 'Reassigned', retired: 'Retired' };

export function mount(root, ctx, params = {}) {
  const camp = ctx.campaign || { heat: 0, districts: {} };
  const ending = params.ending
    ? { id: params.ending, line: '', heat: camp.heat }
    : (camp.ending || tally(camp));
  root.innerHTML = `
  <div class="screen">
    <header class="topbar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b><small>CHAPTER END</small></div></div></header>
    <div class="page" style="max-width:640px">
      <div class="eyebrow">The Quarterly Return</div>
      <h1>${esc(TITLES[ending.id] || ending.id)}</h1>
      <p class="lede">${esc(ending.line || '')}</p>
      <p>Heat ${ending.heat ?? camp.heat}. ${ending.quotaMet ? 'The quota is met.' : 'The quota was missed.'}</p>
      <div class="actions"><button class="btn-main" type="button" id="btnTitle">Return to title</button></div>
    </div>
  </div>`;
  qs('#btnTitle', root).onclick = () => ctx.go('title');
}
