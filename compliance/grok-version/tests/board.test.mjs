/**
 * The location board is rebuilt from the room on screen. A second arrival
 * does not stand on the first.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBoardView } from '../js/ui/boardView.js';
import { createState } from '../js/game/state.js';
import { prepareMission } from '../js/game/mission.js';
import * as R from '../js/game/rules.js';
import * as P from '../js/game/phases.js';
import * as SQ from '../js/game/squad.js';

const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root)));

function installDom() {
  class El {
    constructor() {
      this.className = '';
      this.children = [];
      this.parentElement = null;
      this.dataset = {};
      this.id = '';
      this.style = { setProperty(k, v) { this[k] = v; } };
    }
    get classList() {
      const self = this;
      const parts = () => self.className.split(/\s+/).filter(Boolean);
      return {
        add(...cs) { const s = new Set(parts()); cs.forEach(c => s.add(c)); self.className = [...s].join(' '); },
        toggle(c, on) {
          const next = on == null ? !parts().includes(c) : !!on;
          self.className = next ? [...new Set(parts().concat(c))].join(' ') : parts().filter(x => x !== c).join(' ');
        },
        contains: c => parts().includes(c),
      };
    }
    set innerHTML(v) { this._html = v; }
    get innerHTML() { return this._html || ''; }
    appendChild(n) { n.parentElement = this; this.children.push(n); return n; }
    insertBefore(n, ref) {
      n.parentElement = this;
      const i = this.children.indexOf(ref);
      if (i < 0) this.children.push(n); else this.children.splice(i, 0, n);
      return n;
    }
    removeChild(n) { this.children = this.children.filter(c => c !== n); n.parentElement = null; return n; }
    get firstChild() { return this.children[0] || null; }
    remove() { if (this.parentElement) this.parentElement.removeChild(this); }
    before(n) { const p = this.parentElement; n.parentElement = p; p.children.splice(p.children.indexOf(this), 0, n); }
    after(n) { const p = this.parentElement; n.parentElement = p; p.children.splice(p.children.indexOf(this) + 1, 0, n); }
    addEventListener() {}
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    querySelectorAll(sel) {
      const out = [];
      const want = sel.startsWith('#') ? sel.slice(1) : sel.startsWith('.') ? sel.slice(1) : '';
      const walk = n => {
        for (const c of n.children) {
          if (sel.startsWith('#') ? c.id === want : c.className.split(/\s+/).includes(want)) out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
  }
  globalThis.document = { createElement: () => new El() };
  return El;
}

function stage() {
  const El = installDom();
  const root = new El();
  const board = new El();
  board.id = 'board';
  board.parentElement = root;
  root.children.push(board);
  for (const [id, cls] of [['', 'map-art'], ['props', 'props'], ['cells', 'cells'], ['markers', 'markers'], ['npcs', 'npcs'], ['optokens', 'optokens']]) {
    const n = new El();
    if (id) n.id = id;
    n.className = cls;
    board.appendChild(n);
  }
  const fog = new El();
  for (const id of ['fogDim', 'fogDark']) { const n = new El(); n.id = id; fog.appendChild(n); }
  board.appendChild(fog);
  root.appendChild = n => { n.parentElement = root; root.children.push(n); return n; };
  return root;
}

export function runBoardTests(t) {
  t('switching to the store repaints its art, people and cash drawer', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const catalog = read('missions/options.json');
    const props = read('data/props.json').props;
    const s = createState(SQ.buildMission(prepared, ['TAM', 'WEL']), catalog, 1, props);
    P.startMission(s);
    const root = stage();
    const board = createBoardView(root, s, { onCell() {}, onToken() {} }, props);
    const art = () => root.querySelector('.map-art').style.backgroundImage;
    const ids = sel => root.querySelectorAll(sel).map(n => n.dataset.id);
    assert.match(art(), /housing_office\.jpg/);
    assert.ok(ids('.npc').includes('ho_guard'));
    R.switchView(s, 'bread_line');
    board.sync();
    assert.match(art(), /bread_line\.jpg/);
    assert.equal(root.querySelector('#board').style['--cols'], 7);
    assert.deepEqual(ids('.npc').sort(), ['kral', 'queue']);
    assert.ok(ids('.prop').includes('cash_drawer'));
    assert.equal(ids('.npc').includes('ho_guard'), false);
    delete globalThis.document;
  });

  t('two operatives arriving together do not share a cell', () => {
    const prepared = prepareMission(read('missions/m01-form-14b.json'));
    const catalog = read('missions/options.json');
    const props = read('data/props.json').props;
    const s = createState(SQ.buildMission(prepared, ['TAM', 'WEL']), catalog, 1, props);
    P.startMission(s);
    assert.equal(R.travelOperative(s, 'TAM', 'ho_to_bread'), true);
    assert.equal(R.travelOperative(s, 'WEL', 'ho_to_bread'), true);
    P.endMovement(s);
    P.lockAndResolve(s);
    P.nextTurn(s);
    assert.equal(s.ops.TAM.location, 'bread_line');
    assert.equal(s.ops.WEL.location, 'bread_line');
    assert.ok(s.ops.TAM.c !== s.ops.WEL.c || s.ops.TAM.r !== s.ops.WEL.r);
    R.switchView(s, 'bread_line');
  });
}
