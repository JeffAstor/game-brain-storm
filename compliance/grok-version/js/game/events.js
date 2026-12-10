/**
 * events.js — location deck (drawn in Opposition, applied next turn) and the city deck.
 * A location event never removes the last open win route. Effects are meter and vision only.
 */
import { logLine, nextRandom } from './state.js';
import { changeAlert, changePC } from './rules.js';

export function drawLocationEvent(s) {
  const deck = s.mission.locationDeck;
  if (!deck || !deck.length || s.outcome) return null;
  if ((s.liveEvents || 0) >= 2) return null;
  let pool = deck.filter(c => !(c.crisis && s.flags && s.flags.crisisDrawn));
  if (s.flags && s.flags.lockdownNext) {
    const major = deck.find(c => c.id === 'lockdown');
    if (major) pool = [major];
  }
  const card = pool[Math.floor(nextRandom(s) * pool.length)];
  s.pendingEvent = card;
  logLine(s, `Location deck: ${card.name}. ${card.text}`);
  return card;
}

export function applyPendingEvent(s) {
  const card = s.pendingEvent;
  if (!card) return null;
  s.pendingEvent = null;
  if (card.effect === 'alert') changeAlert(s, card.amount || 1, card.name);
  if (card.effect === 'pc') changePC(s, -(card.amount || 1), card.name, 'penalty');
  if (card.effect === 'vision') {
    for (const id of s.opOrder) s.ops[id].vision = Math.max(2, s.ops[id].vision - 1);
    logLine(s, 'The concourse is crowded. Vision −1.', 'bad');
  }
  if (card.escalation && !(s.flags && s.flags.packageHandled)) s.flags.lockdownNext = true;
  if (card.crisis) s.flags.crisisDrawn = true;
  s.liveEvents = (s.liveEvents || 0) + 1;
  return card;
}

/** True when every non-blank card leaves at least one win branch intact. Used by the tests. */
export function eventsSpareTheLastRoute(deck) {
  return (deck || []).every(c => c.effect === 'alert' || c.effect === 'pc' || c.effect === 'vision' || c.effect === 'none' || !c.effect);
}

export function shuffleCity(heat, unrest) {
  const cards = [
    { id: 'tea', name: 'Tea Ration Revised', good: true, text: 'Warmth is a state of mind. +1 PC.', pc: 1 },
    { id: 'blank', name: 'Nothing happens', good: true, text: 'Tea is served.' },
    { id: 'queue', name: 'Queue Discipline Improves', good: true, text: 'Residents now wait in silence.', unrestDown: 'civic' },
    { id: 'rumour', name: 'Dock Strike Rumour', text: 'A stoppage is being prepared for.', unrest: 'dockside' },
    { id: 'heating', name: 'Heating Schedule Query', text: 'The schedule is off. Pay 1 PC or Tenement Row Unrest rises.', pc: -1 },
    { id: 'petition', name: 'Petition to the Ministry', text: 'The signatures are very neat. Heat +1.', heat: 1 },
  ];
  if (heat >= 8) cards.push({ id: 'inquiry', name: 'Committee of Inquiry', crisis: true, text: 'The Committee thanks you for your continued cooperation.', heat: 1 });
  if (unrest >= 5) cards.push({ id: 'strike', name: 'Unscheduled Rest Period, Dockside', crisis: true, text: 'The cranes are still.', heat: 1 });
  return cards;
}

export function drawCityCard(camp, prefer) {
  const unrest = Math.max(...Object.values(camp.districts).map(d => d.unrest));
  let cards = shuffleCity(camp.heat, unrest);
  if (camp.flags.crisisDrawn) cards = cards.filter(c => !c.crisis);
  const card = cards.find(c => c.id === prefer) || cards[camp.day % cards.length];
  if (card.crisis) camp.flags.crisisDrawn = true;
  if (card.pc) camp.wallet = Math.max(0, camp.wallet + card.pc);
  if (card.heat) camp.heat = Math.min(10, camp.heat + card.heat);
  if (card.unrest && camp.districts[card.unrest]) camp.districts[card.unrest].unrest = Math.min(5, camp.districts[card.unrest].unrest + 1);
  if (card.unrestDown && camp.districts[card.unrestDown]) camp.districts[card.unrestDown].unrest = Math.max(0, camp.districts[card.unrestDown].unrest - 1);
  camp.cityTop = cards[(cards.indexOf(card) + 1) % cards.length];
  return card;
}

export function peekCity(camp) {
  if (camp.cityTop) return camp.cityTop;
  const cards = shuffleCity(camp.heat, 0);
  camp.cityTop = cards[0];
  return camp.cityTop;
}
