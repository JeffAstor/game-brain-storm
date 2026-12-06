/**
 * main.js — entry point and tiny screen router.
 *
 * Flow: title -> missionSelect -> briefing -> game -> result  (result can go back to title or retry the game).
 * A screen is a module exporting  mount(root, ctx, params)  and optionally returning a cleanup function.
 * ctx = { missions, catalog, seed, go(name, params) }   (missions are loaded once from missions/index.json)
 */
import * as title from './screens/title.js';
import * as missionSelect from './screens/missionSelect.js';
import * as briefing from './screens/briefing.js';
import * as game from './screens/game.js';
import * as result from './screens/result.js';
import { closeAllModals } from './ui/modal.js';

const SCREENS = { title, missionSelect, briefing, game, result };
const root = document.getElementById('app');
let cleanup = null;

const ctx = { missions: [], catalog: null, go };

/** Switch screen: run the old screen's cleanup, clear #app, mount the new one. */
export function go(name, params = {}) {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  closeAllModals();
  document.getElementById('toasts').innerHTML = '';   // toasts belong to the screen that raised them
  root.innerHTML = '';
  const screen = SCREENS[name];
  if (!screen) throw new Error('Unknown screen: ' + name);
  cleanup = screen.mount(root, ctx, params) || null;
  document.body.dataset.screen = name;    // handy for tests and styling
}

/** Fetch JSON relative to the page, with a readable error. */
async function loadJson(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
  return r.json();
}

async function boot() {
  try {
    const index = await loadJson('missions/index.json');
    ctx.catalog = await loadJson('missions/' + index.optionsFile);
    ctx.missions = await Promise.all(index.missions.map(f => loadJson('missions/' + f)));
    go('title');
  } catch (err) {
    console.error(err);
    root.innerHTML = `<div class="page"><h2>Could not start</h2><p class="lede">${String(err.message).replace(/</g, '&lt;')}<br>Serve this folder over http (run.bat or <code>python -m http.server 8000</code>); opening index.html as a file will not work.</p></div>`;
  }
}
boot();
