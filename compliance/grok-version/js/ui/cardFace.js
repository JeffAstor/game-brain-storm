/**
 * cardFace.js — a printed card: approved frame, art in the transparent window, name and rules set by the game.
 * m02 does not play these yet. The helper is here so the frames are not orphaned.
 */
import { el } from './dom.js';
import { TUNING } from '../data/tuning.js';
import { cardFrameFor, cardWindow } from '../game/metrics.js';

export function cardModel(card) {
  const win = cardWindow();
  const artKey = card.art;
  const art = artKey && (TUNING.cards.art[artKey] || (String(artKey).includes('/') ? artKey : null));
  return {
    frame: card.frame && TUNING.cards.frames[card.frame] ? TUNING.cards.frames[card.frame] : cardFrameFor(card),
    art: art || null,
    name: card.name || 'Card',
    rules: card.rules || card.text || '',
    flavour: card.flavour || '',
    window: win,
    frameSize: TUNING.cards.frame,
  };
}

/** DOM card at `scale` (1 = 500×700). Name plate and rules are HTML, not baked into the art. */
export function renderCard(card, scale = 0.34) {
  const m = cardModel(card);
  const w = m.frameSize.w * scale;
  const h = m.frameSize.h * scale;
  const node = el('figure', 'printed-card');
  node.style.width = w + 'px';
  node.style.height = h + 'px';
  const win = m.window;
  const ax = win.x * scale, ay = win.y * scale, aw = win.w * scale, ah = win.h * scale;
  node.innerHTML =
    (m.art ? `<img class="printed-art" alt="" src="${m.art}" style="left:${ax}px;top:${ay}px;width:${aw}px;height:${ah}px">` : '') +
    `<img class="printed-frame" alt="" src="${m.frame}">` +
    `<figcaption class="printed-copy"><b>${escape(m.name)}</b><span>${escape(m.rules)}</span>` +
    (m.flavour ? `<i>${escape(m.flavour)}</i>` : '') + `</figcaption>`;
  return node;
}

const escape = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
