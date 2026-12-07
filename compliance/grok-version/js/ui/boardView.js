/**
 * boardView.js — draws the board (map art, clickable cells, target tokens, operative tokens, fog)
 * from the game state. It never changes the state; it only reads it.
 */
import { el, qs, qsa, esc } from './dom.js';
import { key, cellDef } from '../game/board.js';
import { entityById } from '../game/state.js';
import { isQuiet, watchersOf } from '../game/rules.js';

const GRID_MODES = ['grid-sub', 'grid-types', 'grid-off'];

const EDGE_ART = {
  'station-plain': ['assets/tiles/tile_wall_low_station_h.png', 128, 56, 43],
  'station-window': ['assets/tiles/tile_wall_low_station_window_h.png', 128, 56, 43],
  'station-door': ['assets/tiles/tile_wall_low_station_door_double_h.png', 128, 56, 43],
  'station-post': ['assets/tiles/tile_wall_low_station_post.png', 26, 56, 43],
  'partition-h': ['assets/tiles/tile_wall_low_partition_h.png', 128, 48, 39],
  'partition-hatch': ['assets/tiles/tile_wall_low_partition_hatch_h.png', 128, 48, 39],
  'partition-v': ['assets/tiles/tile_wall_low_partition_v.png', 18, 128, 0],
  'partition-v-end': ['assets/tiles/tile_wall_low_partition_v_end_s.png', 18, 128, 0],
  'partition-post': ['assets/tiles/tile_wall_low_partition_post.png', 18, 48, 39],
  'door-h': ['assets/tiles/tile_wall_low_door_h_open_south.png', 128, 176, 39],
  'door-v': ['assets/tiles/tile_wall_low_door_v_open_west.png', 139, 158, 30],
};

/** Low raised walls, centre line on the cell edge. */
function drawEdges(board, map) {
  const edges = map.edges || [];
  if (!edges.length) return;
  const cols = map.size.cols, rows = map.size.rows;
  const layer = el('div', 'edges');
  layer.id = 'edges';
  const gw = cols * 128, gh = rows * 128;
  for (const e of edges) {
    const spec = EDGE_ART[e.piece];
    if (!spec) continue;
    const [src, w, h, lift] = spec;
    const img = el('img', 'edge');
    img.src = src;
    img.alt = '';
    const vertical = e.piece.includes('-v') || e.piece === 'partition-v' || e.piece === 'partition-v-end';
    const x = e.side === 'w' ? e.c * 128 - (vertical ? w / 2 : (e.piece === 'door-v' ? 128 : 0)) : e.c * 128;
    const y = e.side === 'n' ? e.r * 128 - lift : e.r * 128 - (e.piece === 'door-v' ? 30 : 0);
    img.style.left = (x / gw * 100) + '%';
    img.style.top = (y / gh * 100) + '%';
    img.style.width = (w / gw * 100) + '%';
    img.style.height = (h / gh * 100) + '%';
    layer.appendChild(img);
  }
  const tiles = qs('#tiles', board);
  if (tiles) tiles.after(layer); else board.appendChild(layer);
}

export function createBoardView(stageEl, s, handlers, propDefs = {}) {
  const m = s.mission;
  const board = qs('#board', stageEl);
  let gridMode = 0;
  board.classList.add(GRID_MODES[0]);
  const art = qs('.map-art', board);
  const markersEl = qs('#markers', board), cellsEl = qs('#cells', board), npcEl = qs('#npcs', board), tokEl = qs('#optokens', board);
  const propsEl = qs('#props', board);
  const fogDark = qs('#fogDark', board), fogDim = qs('#fogDim', board);
  const dims = () => s.mission.map.size;
  const pos = (e, c, r) => {
    const { cols, rows } = dims();
    e.style.left = ((c + 0.5) / cols * 100) + '%';
    e.style.top = ((r + 0.5) / rows * 100) + '%';
  };
  const wipe = node => { while (node.firstChild) node.removeChild(node.firstChild); };

  /** Art, grid, walls, props and people for the location on screen. One builder, used again when the view changes. */
  function layout() {
    const map = s.mission.map;
    const { cols, rows } = map.size;
    board.style.setProperty('--cols', cols);
    board.style.setProperty('--rows', rows);
    board.classList.toggle('no-map', !map.image);
    art.style.backgroundImage = map.image ? `url("${map.image}")` : '';
    let floorsEl = qs('#floors', board);
    if (!floorsEl) { floorsEl = el('div', 'floors'); floorsEl.id = 'floors'; board.insertBefore(floorsEl, art); }
    wipe(floorsEl);
    if (!map.image) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const def = cellDef(map, c, r) || {};
      const f = el('div', 'floor'); f.dataset.s = def.style || ''; floorsEl.appendChild(f);
    }
    let tilesEl = qs('#tiles', board);
    if (!tilesEl) { tilesEl = el('div', 'tiles'); tilesEl.id = 'tiles'; propsEl.before(tilesEl); }
    wipe(tilesEl);
    for (const tile of map.tiles || []) {
      const n = el('div', 'tile');
      const cellPx = 128 * (tile.h || 1);
      const tall = !!(tile.px && tile.px[1] > cellPx);
      n.style.left = (tile.c / cols * 100) + '%';
      n.style.width = (tile.w / cols * 100) + '%';
      n.style.backgroundImage = `url("${tile.image}")`;
      if (tall) {
        const ratio = tile.px[1] / cellPx;
        n.style.top = ((tile.r + tile.h) / rows * 100) + '%';
        n.style.height = (tile.h * ratio / rows * 100) + '%';
        n.style.transform = 'translateY(-100%)';
        n.style.backgroundPosition = 'center bottom';
      } else {
        n.style.top = (tile.r / rows * 100) + '%';
        n.style.height = (tile.h / rows * 100) + '%';
      }
      tilesEl.appendChild(n);
    }
    const oldEdges = qs('#edges', board);
    if (oldEdges) oldEdges.remove();
    drawEdges(board, map);
    wipe(cellsEl);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const def = cellDef(map, c, r) || {};
      const cell = el('div', 'cell');
      cell.dataset.c = c; cell.dataset.r = r; cell.dataset.s = def.style || '';
      cell.title = `${String.fromCharCode(65 + c)}${r + 1} · ${def.name || ''}${typeof def.cost === 'number' ? ' (cost ' + def.cost + ')' : ''}`;
      cellsEl.appendChild(cell);
    }
    wipe(markersEl);
    for (let c = 0; c < cols; c++) {
      const lab = el('div', 'coord-lab', String.fromCharCode(65 + c));
      lab.style.left = ((c + 0.5) / cols * 100) + '%';
      lab.style.top = (0.45 / rows * 100) + '%';
      markersEl.appendChild(lab);
    }
    for (let r = 0; r < rows; r++) {
      const lab = el('div', 'coord-lab', String(r + 1));
      lab.style.left = (0.45 / cols * 100) + '%';
      lab.style.top = ((r + 0.5) / rows * 100) + '%';
      markersEl.appendChild(lab);
    }
    for (const lm of map.landmarks || []) {
      const cx = lm.at ? lm.at[0] + 0.5 : lm.cells.reduce((a, c) => a + c[0], 0) / lm.cells.length + 0.5;
      const cy = lm.at ? lm.at[1] + 0.5 : lm.cells.reduce((a, c) => a + c[1], 0) / lm.cells.length + 0.5;
      const cap = el('div', 'landmark', esc(lm.name.toUpperCase()));
      cap.style.left = (cx / cols * 100) + '%'; cap.style.top = (cy / rows * 100) + '%';
      markersEl.appendChild(cap);
    }
    wipe(propsEl);
    for (const id of s.propOrder) {
      const p = s.props[id];
      if (p.hidden || (p.location && s.view && p.location !== s.view)) continue;
      const def = propDefs[p.prop] || {};
      const src = p.sprite || def.sprite || '';
      const n = el('div', `prop prop-${p.prop}${def.layer === 'wall' ? ' prop-wall' : ''}${p.interact ? ' prop-int' : ''}${p.overhang ? ' prop-overhang' : ''}`,
        `${src ? `<img src="${esc(src)}" alt="">` : ''}<i class="prop-lock" aria-hidden="true"></i><i class="prop-doc" aria-hidden="true"></i>`);
      n.dataset.id = id;
      if (p.overhang) { n.style.setProperty('--ratio', '1.2578125'); n.style.left = ((p.c + 0.5) / cols * 100) + '%'; n.style.top = ((p.r + 1) / rows * 100) + '%'; }
      else pos(n, p.c, p.r);
      propsEl.appendChild(n);
    }
    wipe(npcEl);
    for (const id of s.targetOrder) {
      const t = s.targets[id];
      if (t.location && s.view && t.location !== s.view) continue;
      if (t.removed || t.left) continue;
      const face = t.portrait ? `<img src="${esc(t.portrait)}" alt="">` : t.tag;
      const n = el('div', `npc npc-${t.kind}${t.portrait ? ' has-img' : ''}`,
        `<span class="npc-ring"></span><span class="npc-core">${face}</span><b class="npc-pct"></b><i class="npc-rq">?</i><i class="ag">!</i><i class="npc-eye" aria-hidden="true"></i><span class="npc-cap">${esc(t.tag)}</span>`);
      n.dataset.id = id; n.dataset.tip = 'npc'; n.dataset.tipPlace = 'top';
      npcEl.appendChild(n);
    }
    wipe(tokEl);
    for (const id of s.opOrder) {
      const o = s.ops[id];
      if (o.location && s.view && o.location !== s.view) continue;
      if (o.transit) continue;
      const role = m.roles[o.role];
      const src = o.token || (role && role.portrait);
      const face = src ? `<img src="${esc(src)}" alt="">` : id;
      const t = el('button', 'optok' + (src ? ' has-img' : ''), `<span class="ring">${face}</span><span class="cap">${id}</span><span class="lk"></span><i class="tok-doc" aria-hidden="true"></i>`);
      t.type = 'button'; t.dataset.id = id; t.style.setProperty('--c', o.color);
      t.title = `${id} • ${o.label} (${role.label})`;
      tokEl.appendChild(t);
    }
  }

  let laid = '';
  function sync() {
    const map = s.mission.map;
    const here = id => {
      const ent = s.props[id] || s.targets[id] || s.ops[id];
      return ent && (!ent.location || ent.location === s.view) && !ent.removed && !ent.left && !ent.hidden && !ent.transit;
    };
    const sig = [s.view, map.size.cols, map.size.rows, map.image || '', (map.edges || []).length, (map.tiles || []).length,
      s.propOrder.filter(here).join(','), s.targetOrder.filter(here).join(','), s.opOrder.filter(here).join(',')].join('|');
    if (sig === laid) return;
    laid = sig;
    layout();
  }

  /* ---- events. The cell comes from the click point, not from whichever layer is hovered. */
  board.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.optok')) return;
    const hit = e.target.closest && e.target.closest('.cell');
    const { cols, rows } = dims();
    let c, r;
    if (hit && hit.dataset.c != null && hit.dataset.c !== '') {
      c = +hit.dataset.c;
      r = +hit.dataset.r;
    } else {
      const rect = cellsEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      c = Math.floor((e.clientX - rect.left) / rect.width * cols);
      r = Math.floor((e.clientY - rect.top) / rect.height * rows);
    }
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    handlers.onCell(c, r, hit || qs(`.cell[data-c="${c}"][data-r="${r}"]`, cellsEl));
  });
  tokEl.addEventListener('click', e => { const t = e.target.closest('.optok'); if (t) handlers.onToken(t.dataset.id); });

  /** Fit the board inside its frame, square cells, contained on both axes. */
  function fit() {
    sync();
    const { cols, rows } = dims();
    const box = board.parentElement;
    const pad = 8;
    const w = box.clientWidth - pad * 2;
    const h = box.clientHeight - pad * 2;
    if (w < 40 || h < 40) return;
    const ar = cols / rows;
    let bw = w, bh = w / ar;
    if (bh > h) { bh = h; bw = h * ar; }
    board.style.width = bw + 'px';
    board.style.height = bh + 'px';
    board.style.setProperty('--u', (bw / cols / 4.1667) + 'px');   // one cell = 4.1667u (as in the 24-column mock-up)
  }

  /** @param view {{selected:string|null, pos:Object}} pos = optional per-operative position override (movement animation) */
  function renderTokens(view) {
    sync();
    for (const t of qsa('.optok', tokEl)) {
      const o = s.ops[t.dataset.id], p = (view.pos && view.pos[o.id]) || o;
      const off = !!(o.transit || (s.view && o.location && o.location !== s.view));
      t.hidden = off;
      if (off) continue;
      pos(t, p.c, p.r);
      t.classList.toggle('is-sel', view.selected === o.id);
      t.classList.toggle('needs', s.phase === 'directive' && o.targets.length > 0 && !o.dir);
      t.classList.toggle('locked', !!o.dir && !o.dir.pass);
      t.classList.toggle('passed', !!o.dir && !!o.dir.pass);
      qs('.lk', t).textContent = o.dir ? (o.dir.pass ? '\u2013' : '\u2713') : '';
      t.classList.toggle('has-doc', o.carry.length > 0);
      t.title = `${o.id} • ${o.label} (${m.roles[o.role].label})${o.carry.length ? ' — carrying ' + o.carry.map(i => s.items[i].name).join(', ') : ''}`;
    }
    for (const n of qsa('.prop', propsEl)) {
      const p = s.props[n.dataset.id];
      n.classList.toggle('is-locked', p.state === 'locked');
      n.classList.toggle('is-open', p.state === 'open');
      n.classList.toggle('has-item', !!(p.holds && p.holds.length));
      const st = p.state ? `${p.name}: ${p.state}` : p.name;
      // Props sit under the (clickable) cell layer, so the tooltip lives on the prop's cell.
      const cell = qs(`.cell[data-c="${p.c}"][data-r="${p.r}"]`, cellsEl);
      if (cell && p.interact) {
        cell.dataset.tip = 'prop.' + p.interact; cell.dataset.tipPlace = 'top';
        cell.dataset.tipExtra = p.holds && p.holds.length ? `${st} · holds ${p.holds.map(i => s.items[i].name).join(', ')}` : st;
      }
    }
    const watching = new Set();
    for (const id of s.opOrder) for (const g of watchersOf(s, s.ops[id])) watching.add(g.id);
    for (const n of qsa('.npc', npcEl)) {
      const t = s.targets[n.dataset.id];
      pos(n, t.c, t.r);
      const vis = !t.removed && (t.known || s.explored[key(t.c, t.r)]);   // `known` targets are always shown
      n.classList.toggle('is-hidden', !vis);
      n.classList.toggle('is-agit', !!t.agitated && !t.removed);
      n.classList.toggle('is-quiet', isQuiet(t) && !!t.behaviour);
      n.classList.toggle('is-watch', watching.has(t.id));
      // During result pop-ups the view may show an earlier value (view.compShown) so the ring steps per card.
      const max = m.scales.compliance.max;
      const shown = view.compShown && view.compShown[t.id] !== undefined ? view.compShown[t.id] : t.compliance;
      const pct = Math.round(shown / max * 100);
      n.style.setProperty('--p', pct);
      n.classList.toggle('is-done', pct >= 100);
      n.classList.toggle('is-low', pct < 30);
      qs('.npc-pct', n).textContent = pct + '%';
      const rq = qs('.npc-rq', n);
      if (rq) {
        if (!t.resolveRevealed) { rq.textContent = '?'; rq.classList.remove('known'); }
        else { rq.textContent = (t.resolve || 'm')[0].toUpperCase(); rq.classList.add('known'); }
      }
      const notes = [s.intel[t.id] ? 'observation on file' : '', isQuiet(t) && t.behaviour ? 'quiet' : '', watching.has(t.id) ? 'can see one of your operatives' : '', t.agitated ? 'agitated' : ''].filter(Boolean);
      n.dataset.tip = t.kind === 'guard' ? 'npc.guard' : t.kind === 'organiser' ? 'npc.organiser' : t.kind === 'group' ? 'npc.group' : 'npc';
      n.dataset.tipExtra = `${t.name}: ${m.scales.compliance.label.toLowerCase()} ${pct}%${notes.length ? ' · ' + notes.join(' · ') : ''}`;
    }
  }

  /** Highlight reachable cells (movement) or valid target cells (directive). `reach` from rules.reachable(). */
  function renderCells(view, reach) {
    sync();
    const sel = view.selected ? s.ops[view.selected] : null, tg = {};
    if (s.phase === 'directive' && sel) sel.targets.forEach(t => { const x = entityById(s, t.id); tg[key(x.c, x.r)] = true; });
    for (const cell of qsa('.cell', cellsEl)) {
      const c = +cell.dataset.c, r = +cell.dataset.r, k = key(c, r), d = reach ? reach.dist[k] : undefined;
      cell.classList.toggle('reach', d !== undefined && d > 0);
      cell.classList.toggle('reach2', d !== undefined && d > 0 && (cellDef(m.map, c, r) || {}).cost === 2);
      cell.classList.toggle('is-origin', !!reach && !!sel && sel.c === c && sel.r === r);
      cell.classList.toggle('is-target', !!tg[k]);
      if (d !== undefined && d > 0) cell.setAttribute('data-cost', d); else cell.removeAttribute('data-cost');
    }
  }

  /** Fog: unexplored = near black, explored but not currently visible = dimmed. One mask pixel per cell. */
  function renderFog() {
    sync();
    const { cols, rows } = dims();
    const fog = m.fog || { enabled: true };
    const mk = () => { const cv = document.createElement('canvas'); cv.width = cols; cv.height = rows; return cv; };
    const dark = mk(), dim = mk(), dx = dark.getContext('2d'), mx = dim.getContext('2d');
    if (fog.enabled) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = key(c, r);
      if (!s.explored[k]) { dx.fillStyle = 'rgba(0,0,0,.92)'; dx.fillRect(c, r, 1, 1); }
      else if (!s.visible[k]) { mx.fillStyle = 'rgba(0,0,0,.26)'; mx.fillRect(c, r, 1, 1); }
    }
    fogDark.style.webkitMaskImage = fogDark.style.maskImage = `url(${dark.toDataURL()})`;
    fogDim.style.webkitMaskImage = fogDim.style.maskImage = `url(${dim.toDataURL()})`;
  }

  function pulse(id, ok) {
    const t = qs(`.optok[data-id="${id}"]`, tokEl); if (!t) return;
    t.classList.remove('pulse-ok', 'pulse-bad'); void t.offsetWidth; t.classList.add(ok ? 'pulse-ok' : 'pulse-bad');
  }

  /** Brief +N / -N float over a target when its compliance changes. */
  function flashTarget(id, delta) {
    const n = qs(`.npc[data-id="${id}"]`, npcEl); if (!n || !delta) return;
    n.classList.remove('flash-up', 'flash-down'); void n.offsetWidth; n.classList.add(delta > 0 ? 'flash-up' : 'flash-down');
    const f = el('span', 'npc-float ' + (delta > 0 ? 'up' : 'down'), (delta > 0 ? '+' : '\u2212') + Math.abs(delta) + '%');
    n.appendChild(f); setTimeout(() => f.remove(), 1300);
  }

  function cycleGrid() {
    board.classList.remove(GRID_MODES[gridMode]); gridMode = (gridMode + 1) % GRID_MODES.length; board.classList.add(GRID_MODES[gridMode]);
    return ['subtle grid', 'cell types', 'no grid'][gridMode];
  }

  sync();
  return { fit, renderTokens, renderCells, renderFog, pulse, flashTarget, cycleGrid, sync };
}
