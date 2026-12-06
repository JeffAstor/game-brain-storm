/** Mission map and route picker. Positions, links and routes come from the mission file. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { alertBand } from '../game/metrics.js';
import n01 from '../../assets/map/map-mission-m01-nodes.json' with { type: 'json' };
import n02 from '../../assets/map/map-mission-m02-nodes.json' with { type: 'json' };
import n03 from '../../assets/map/map-mission-m03-nodes.json' with { type: 'json' };
import n04 from '../../assets/map/map-mission-m04-nodes.json' with { type: 'json' };
import n05 from '../../assets/map/map-mission-m05-nodes.json' with { type: 'json' };

const PACKS = { m01: n01, m02: n02, m03: n03, m04: n04, m05: n05 };

function packFor(m) { return PACKS[String(m.id || '').slice(0, 3)] || null; }

function nodesOf(m) {
  const nodes = (packFor(m) && packFor(m).nodes) || {};
  return (m.locations || []).map((loc, i) => {
    const n = nodes[loc.id];
    const pt = n ? n.frac : [0.18 + (i % 2) * 0.5, 0.22 + Math.floor(i / 2) * 0.38];
    return { ...loc, x: pt[0] * 100, y: pt[1] * 100 };
  });
}

function linksOf(m) {
  const seen = new Set();
  const out = [];
  for (const loc of m.locations || []) {
    for (const ex of loc.exits || []) {
      if (!ex.to || ex.to === 'out' || ex.to === 'exit') continue;
      const key = [loc.id, ex.to].sort().join('|') + ':' + (ex.turns || 1);
      if (seen.has(ex.id) || seen.has(key)) continue;
      seen.add(ex.id);
      seen.add(key);
      const dest = (m.locations || []).find(l => l.id === ex.to);
      const note = ex.note && !/^[a-z0-9_]+$/.test(ex.note) ? ex.note : null;
      out.push({ id: ex.id, a: loc.id, b: ex.to, turns: ex.turns || 1, locked: ex.state === 'locked' || !!ex.locked, closes: ex.closesAfterTurn || null, label: note || (dest && dest.name) || 'the next room' });
    }
  }
  return out;
}

function routesOf(m) {
  const rows = [];
  for (const w of m.win || []) {
    for (const branch of w.of || [w]) {
      if (branch.route) rows.push({ id: branch.route, text: branch.text || branch.route, location: branch.location || branch.target || '' });
    }
  }
  return rows;
}

export function mount(root, ctx, params = {}) {
  const m = ctx.missions.find(x => x.id === params.missionId) || ctx.missions[0];
  if (!m) { ctx.go('world'); return; }
  const nodes = nodesOf(m);
  const links = linksOf(m);
  const routes = routesOf(m);
  let sel = params.sel || (m.squad && m.squad.startLocation) || (nodes[0] && nodes[0].id);
  let route = params.route || '';

  function render() {
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const lines = links.map(k => {
      const a = byId[k.a], b = byId[k.b];
      if (!a || !b) return '';
      const cls = (k.locked ? ' locked' : '') + (k.closes ? ' closes' : '') + (k.turns > 1 ? ' long' : '');
      return `<line class="mm-link${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line>`;
    }).join('');
    const dots = nodes.map(n => {
      const alert = (n.alert && n.alert.start) || 0;
      const band = alertBand(alert);
      const on = n.id === sel ? ' on' : '';
      return `<button type="button" class="mm-pin${on}" style="left:${n.x}%;top:${n.y}%" data-loc="${esc(n.id)}"><span class="mm-ring"></span><b>${esc(n.name)}</b><small>${esc(band.name)} ${alert}</small></button>`;
    }).join('');
    const here = nodes.find(n => n.id === sel) || nodes[0];
    const hereLinks = links.filter(k => k.a === sel || k.b === sel);
    const routeBtns = routes.map(r => `<button type="button" class="btn-plain${r.id === route ? ' is-on' : ''}" data-route="${esc(r.id)}">${esc(r.id)}</button>`).join('');
    const picked = routes.find(r => r.id === route);
    const pack = packFor(m);
    const bg = pack && pack.image_920 ? ` style="background-image:url('assets/map/${esc(pack.image_920)}')"` : '';
    root.innerHTML = `
    <div class="screen mm-screen">
      <header class="topbar">
        <div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b><small>${esc(m.name)}</small></div></div>
        <div class="stat ms-auto"><div><small>Mission</small><b>${(ctx.campaign && (ctx.campaign.index || 0) + 1) || 1} of ${(ctx.campaign && ctx.campaign.missions && ctx.campaign.missions.length) || 5}</b></div></div>
      </header>
      <div class="mm-body">
        <div class="mm-stage"${bg}>
          <svg class="mm-links" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
          ${dots}
        </div>
        <aside class="mm-side">
          <section class="panel">
            <div class="panel-h"><span>${esc(here ? here.name : '')}</span></div>
            <p>${esc((here && here.purpose) || '')}</p>
            <ul class="w-log">${hereLinks.map(k => `<li>${esc(k.label)} · ${k.turns} turn${k.turns === 1 ? '' : 's'}${k.locked ? ' · locked' : ''}${k.closes ? ' · closes after T' + k.closes : ''}</li>`).join('')}</ul>
          </section>
          <section class="panel">
            <div class="panel-h"><span>Routes</span></div>
            <div class="actions">${routeBtns}</div>
            ${picked ? `<p>${esc(picked.text)}</p>` : '<p class="t-muted">Pick a route. Any one of them wins.</p>'}
          </section>
          <div class="actions">
            <button class="btn-main" type="button" id="btnDeploy">Assign operatives</button>
            <button class="btn-plain" type="button" id="btnMap">Return to the map</button>
          </div>
        </aside>
      </div>
    </div>`;
    root.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => { sel = b.dataset.loc; render(); });
    root.querySelectorAll('[data-route]').forEach(b => b.onclick = () => { route = b.dataset.route; render(); });
    qs('#btnDeploy', root).onclick = () => ctx.go('squad', { missionId: m.id, fromMap: true, route });
    qs('#btnMap', root).onclick = () => ctx.go('world');
  }
  render();
}
