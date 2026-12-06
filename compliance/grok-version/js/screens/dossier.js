/** Dossier reader. Pages come from the narrative hook, not from a mission file. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { hookById } from '../game/narrative.js';
import { dossierLine } from '../game/mission.js';

export function mount(root, ctx, params = {}) {
  const hook = hookById('T2');
  const pages = (hook && hook.pages) || [{ text: dossierLine() }];
  const flags = (ctx.campaign && ctx.campaign.flags) || {};
  const carried = Object.entries(flags).filter(([k, v]) => /\.(route|box)$/.test(k) && v && v !== 'none' && v !== 'to be assigned');
  let page = Math.max(0, Math.min(pages.length - 1, (params.page | 0) || 0));
  const cover = params.cover;

  function render() {
    const body = cover
      ? `<h1>Register 9-C</h1><p class="lede">Ash Row. Kept by I. Marek.</p>`
      : `<p class="dossier-page">${esc((pages[page] && (pages[page].text || pages[page])) || '')}</p>`;
    root.innerHTML = `
    <div class="screen">
      <header class="topbar">
        <div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b><small>DOSSIER</small></div></div>
      </header>
      <div class="page" style="max-width:640px">
        <div class="eyebrow">Page ${cover ? 'cover' : (page + 1) + ' of ' + pages.length}</div>
        ${body}
        ${carried.length ? `<ul class="w-log">${carried.map(([k, v]) => `<li>${esc(k)} ${esc(String(v))}</li>`).join('')}</ul>` : ''}
        <div class="actions">
          ${!cover && page > 0 ? '<button class="btn-plain" type="button" id="prev">Previous</button>' : ''}
          ${!cover && page < pages.length - 1 ? '<button class="btn-plain" type="button" id="next">Next</button>' : ''}
          <button class="btn-main" type="button" id="close">Close the file</button>
        </div>
      </div>
    </div>`;
    const prev = qs('#prev', root), next = qs('#next', root);
    if (prev) prev.onclick = () => { page -= 1; render(); };
    if (next) next.onclick = () => { page += 1; render(); };
    qs('#close', root).onclick = () => ctx.go(params.back || 'world');
  }
  render();
}
