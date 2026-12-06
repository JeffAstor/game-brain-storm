/** Mission select: one card per mission found in missions/index.json. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs, qsa } from '../ui/dom.js';

export function mount(root, ctx) {
  const cards = ctx.missions.map(m => `
    <button class="mcard" type="button" data-id="${esc(m.id)}">
      <span class="m-id">${esc(m.id)}</span>
      <span class="m-name">${esc(m.name)}</span>
      <span class="m-desc">${esc(m.description)}</span>
      <span class="m-meta"><span class="meta-chip diff">${esc(m.difficulty || 'Standard')}</span><span class="meta-chip">${m.turnLimit} turns</span><span class="meta-chip">${m.map.size.cols}&times;${m.map.size.rows} map</span></span>
    </button>`).join('');
  root.innerHTML = `
  <div class="screen">
    <div class="page-bar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b></div></div><span class="crumb">Assignments</span></div>
    <div class="page">
      <h2>Select assignment</h2>
      <p class="lede">Open an assignment from the current file.</p>
      <div class="mission-grid"><button class="mcard" type="button" id="btnChapter"><span class="m-id">Chapter</span><span class="m-name">Reallocation of Optimism</span><span class="m-desc">Five days. Dockside, Tenement Row, Civic Centre. Wallet 18. Heat 3.</span><span class="m-meta"><span class="meta-chip diff">Campaign</span><span class="meta-chip">5 days</span></span></button></div>
      <div class="mission-grid">${cards || '<p class="lede">No assignments on file.</p>'}</div>
      <div class="actions"><button class="btn-plain" id="btnBack" type="button">Back</button></div>
    </div>
  </div>`;
  qs('#btnChapter', root).addEventListener('click', () => { ctx.campaign = null; ctx.go('world'); });
  qsa('.mcard', root).forEach(c => { if (c.dataset.id) c.addEventListener('click', () => ctx.go('briefing', { missionId: c.dataset.id })); });
  qs('#btnBack', root).addEventListener('click', () => ctx.go('title'));
}
