/** Title screen: New assignment, and Continue when a save is already in this browser. */
import { LOGO_SVG } from '../ui/icons.js';
import { qs } from '../ui/dom.js';
import { createLadder, bindForced, presentLadder } from '../game/campaign.js';
import { Roster } from '../game/roster.js';

const SAVE_KEY = 'compliance-save';

function startNew(ctx) {
  const def = (ctx.campaigns && (ctx.campaigns[ctx.campaigns.default] || ctx.campaigns.ladder)) || { id: 'ladder', missions: [], carryWallet: true, daysBetween: 1, startHeat: 0 };
  ctx.campaign = presentLadder(createLadder(def));
  ctx.campaign.roster = new Roster();
  bindForced(ctx.campaign, ctx.missions);
  ctx.go('world');
}

export function mount(root, ctx) {
  let saved = null;
  try { saved = sessionStorage.getItem(SAVE_KEY); } catch (e) { saved = null; }
  root.innerHTML = `
  <div class="screen title-screen">
    <div class="title-bg"></div>
    <div class="title-box">
      ${LOGO_SVG(54)}
      <h1>COMPLIANCE</h1>
      <div class="tagline">Directorate of Harmonious Outcomes</div>
      <div class="title-menu">
        <button class="btn-main" id="btnNew" type="button">New assignment</button>
        ${saved ? '<button class="btn-plain" id="btnLoad" type="button">Continue</button>' : ''}
      </div>
    </div>
    <div class="title-foot">TEST BUILD</div>
  </div>`;
  qs('#btnNew', root).addEventListener('click', () => startNew(ctx));
  if (saved) {
    qs('#btnLoad', root).addEventListener('click', () => {
      try {
        ctx.campaign = JSON.parse(saved);
        if (ctx.campaign && !ctx.campaign.roster) ctx.campaign.roster = new Roster();
      } catch (e) {
        startNew(ctx);
        return;
      }
      ctx.go('world');
    });
  }
}
