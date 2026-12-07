/**
 * Play the ladder through the real screens in headless Chromium.
 *   CHROME=/usr/local/bin/google-chrome node tools/play-ladder.mjs
 * Requires the `playwright` package on NODE_PATH (not committed).
 * On the mission board it calls the tester hook, which wins through the same
 * outcome check the screen uses, then the debrief is the real result screen.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const pw = await import(process.env.PLAYWRIGHT || 'playwright');
const { chromium } = pw.chromium ? pw : pw.default;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'docs/screenshots');
const port = process.env.PORT || '8765';
const chrome = process.env.CHROME || '/usr/local/bin/google-chrome';
mkdirSync(shots, { recursive: true });

const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 500));

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', err => errors.push('pageerror ' + err.message));
page.on('console', msg => { if (msg.type() === 'error') errors.push('console ' + msg.text()); });

const taken = [];
const seen = new Set();
async function shot(name) {
  const file = name.endsWith('.png') ? name : name + '-1280x800.png';
  if (seen.has(file)) return;
  seen.add(file);
  await page.mouse.move(8, 8);
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
  await page.screenshot({ path: path.join(shots, file) });
  taken.push(file);
  console.log('shot', file);
}

await page.goto('http://127.0.0.1:' + port + '/');
await page.evaluate(() => sessionStorage.setItem('tester', '1'));
await page.waitForSelector('#btnNew');
await shot('00-title');
await page.click('#btnNew');

let chapter = false;
let staffN = 0, mapN = 0, gameN = 0, debriefN = 0;
for (let step = 0; step < 48 && !chapter; step++) {
  await page.waitForFunction(() => document.body.dataset.screen, null, { timeout: 8000 });
  const screen = await page.evaluate(() => document.body.dataset.screen);
  console.log('at', screen);
  if (screen === 'world') {
    await shot('01-world');
    const off = await page.$eval('#actAttend', el => el.disabled);
    if (off) await page.click('#actClose');
    else await page.click('#actAttend');
  } else if (screen === 'staff') {
    staffN++;
    if (staffN === 2) await shot('02-staff');
    await page.click('#btnBack');
  } else if (screen === 'missionMap') {
    mapN++;
    if (mapN === 3) await shot('03-mission-map');
    await page.click('#btnDeploy');
  } else if (screen === 'squad') {
    await shot('04-deploy');
    const picked = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.opcard')].filter(el => !/Refused/i.test(el.innerText));
      const btn = el => el.querySelector('.opc-btn');
      const clear = () => cards.forEach(el => { if (btn(el).textContent.startsWith('Remove')) btn(el).click(); });
      for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
        clear();
        btn(cards[i]).click();
        btn(cards[j]).click();
        if (!document.querySelector('#btnConfirm').disabled) return [cards[i].dataset.id, cards[j].dataset.id];
      }
      return null;
    });
    if (!picked) throw new Error('no legal pair on the squad screen');
    console.log('squad', picked.join('+'));
    await page.click('#btnConfirm');
  } else if (screen === 'transition') {
    await shot('05-transition');
    await page.click('.trans');
  } else if (screen === 'game') {
    await page.waitForSelector('#board');
    gameN++;
    const fitOf = () => page.evaluate(() => {
      const stage = document.querySelector('.stage').getBoundingClientRect();
      const board = document.querySelector('#board').getBoundingClientRect();
      const banner = document.querySelector('#scriptBanner');
      const legend = document.querySelector('.board-legend').getBoundingClientRect();
      const shown = banner && !banner.classList.contains('d-none') ? banner.getBoundingClientRect() : null;
      const overlap = shown && !(shown.right <= legend.left + 1 || legend.right <= shown.left + 1 || shown.bottom <= legend.top + 1 || legend.bottom <= shown.top + 1);
      return {
        mission: document.querySelector('#hMis').textContent,
        boardX: Math.round(board.x - stage.x),
        boardW: Math.round(board.width),
        stageW: Math.round(stage.width),
        boardRight: Math.round(board.right - stage.right),
        boardBottom: Math.round(board.bottom - stage.bottom),
        overlap: !!overlap,
      };
    });
    const fit = await fitOf();
    console.log('fit', JSON.stringify(fit));
    if (fit.boardX < -1 || fit.boardRight > 1 || fit.boardBottom > 1 || fit.overlap) throw new Error('board does not fit ' + JSON.stringify(fit));
    if (gameN >= 4) {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.waitForTimeout(100);
      const wide = await fitOf();
      console.log('fit-1920', JSON.stringify(wide));
      await page.setViewportSize({ width: 1280, height: 800 });
      if (wide.boardX < -1 || wide.boardRight > 1 || wide.boardBottom > 1 || wide.overlap) throw new Error('board does not fit at 1920 ' + JSON.stringify(wide));
    }
    if (gameN === 3) {
      await page.evaluate(() => window.__tester && window.__tester.split && window.__tester.split());
      await page.waitForTimeout(200);
      await shot('06-game');
    }
    if (gameN === 5) await shot('11-timer-hud');
    const ok = await page.evaluate(() => !!(window.__tester && window.__tester.win));
    if (!ok) throw new Error('tester hook missing on the game screen');
    await page.evaluate(() => window.__tester.win());
  } else if (screen === 'result') {
    debriefN++;
    if (debriefN === 1) await shot('07-debrief');
    const which = await page.evaluate(() => ({
      next: !!document.querySelector('#btnNext'),
      chapter: !!document.querySelector('#btnChapter'),
    }));
    console.log('debrief buttons', which);
    if (which.chapter) await page.click('#btnChapter');
    else if (which.next) await page.click('#btnNext');
    else break;
    await page.waitForFunction(s => document.body.dataset.screen !== s, screen);
  } else if (screen === 'chapter') {
    await shot('10-chapter');
    chapter = true;
  } else if (screen === 'dossier') {
    await shot('08-dossier');
    await page.click('#close');
  } else {
    console.log('stop at', screen);
    break;
  }
  await page.waitForTimeout(250);
}

await page.goto('http://127.0.0.1:' + port + '/?shot=dossier');
await page.waitForSelector('#close');
await shot('08-dossier');
await page.goto('http://127.0.0.1:' + port + '/?shot=timers');
await page.waitForSelector('.gtimer');
await shot('09-timers');

const lines = [
  '# Screenshots',
  '',
  '1280×800, taken by `node tools/play-ladder.mjs`.',
  '',
  '| File | Screen |',
  '|---|---|',
  '| `00-title-1280x800.png` | Title |',
  '| `01-world-1280x800.png` | World map at the start |',
  '| `02-staff-1280x800.png` | Staff Office before the third mission |',
  '| `03-mission-map-1280x800.png` | Mission map |',
  '| `04-deploy-1280x800.png` | Deploy |',
  '| `05-transition-1280x800.png` | Transition |',
  '| `06-game-1280x800.png` | m03 board, squad split across two locations |',
  '| `07-debrief-1280x800.png` | Debrief of a win |',
  '| `08-dossier-1280x800.png` | Dossier |',
  '| `09-timers-1280x800.png` | Timer sheet |',
  '| `10-chapter-1280x800.png` | Chapter end |',
  '| `11-timer-hud-1280x800.png` | In-mission timer on the last assignment |',
  '',
];
writeFileSync(path.join(shots, 'index.md'), lines.join('\n'));
console.log('errors', errors.length);
for (const e of errors.slice(0, 20)) console.log(e);
console.log('chapter', chapter);
await browser.close();
server.kill();
process.exit(chapter && errors.length === 0 ? 0 : 1);
