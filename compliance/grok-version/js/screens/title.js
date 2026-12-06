/** Title screen: logo, New assignment, Resume file (not available yet). */
import { LOGO_SVG } from '../ui/icons.js';
import { toast } from '../ui/toast.js';
import { qs } from '../ui/dom.js';
import { createLadder, createCampaign, bindForced } from '../game/campaign.js';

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
        <button class="btn-plain" id="btnMap" type="button">Open the map</button>
        <button class="btn-plain" id="btnFiles" type="button">Sample files</button>
        <button class="btn-plain is-disabled" id="btnLoad" type="button" aria-disabled="true" title="The file is not available.">Resume file</button>
      </div>
    </div>
    <div class="title-foot">TEST BUILD</div>
  </div>`;
  qs('#btnNew', root).addEventListener('click', () => {
    const def = (ctx.campaigns && (ctx.campaigns[ctx.campaigns.default] || ctx.campaigns.ladder)) || { id: 'ladder', missions: ['m01-form-14b', 'm02-wellness-inspection', 'm03-warehouse-3', 'm04-lost-property', 'm05-exit-interview'], carryWallet: true, daysBetween: 1, startHeat: 0 };
    ctx.campaign = createLadder(def);
    bindForced(ctx.campaign, ctx.missions);
    ctx.go('briefing', { missionId: ctx.campaign.missions[0] });
  });
  qs('#btnMap', root).addEventListener('click', () => {
    ctx.campaign = createCampaign();
    bindForced(ctx.campaign, ctx.missions);
    ctx.go('world');
  });
  qs('#btnFiles', root).addEventListener('click', () => ctx.go('missionSelect'));
  // Resume file is a stub: it stays clickable only to explain itself.
  qs('#btnLoad', root).addEventListener('click', () => toast('The file is not available.'));
}
