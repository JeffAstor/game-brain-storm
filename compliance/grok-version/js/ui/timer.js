/** One countdown. Crisis, a taxi, anything else: the same markup, fed by data. */
import { esc } from './dom.js';

export function timerHtml(row) {
  const left = Math.max(0, row.remaining | 0);
  const total = Math.max(left, row.total | 0);
  const pips = [];
  for (let i = 0; i < total; i++) pips.push(`<i class="${i < total - left ? 'done' : ''}${i === total - left ? ' now' : ''}"></i>`);
  return `<div class="gtimer" data-timer="${esc(row.id)}"><b>${esc(row.label)}</b><span>${left} turn${left === 1 ? '' : 's'}</span><small>${esc(row.note || '')}</small><div class="gtimer-pips">${pips.join('')}</div></div>`;
}

/** Timers the mission data declares, plus the crisis countdown while it is running. */
export function timersFor(mission, state) {
  const turn = state.turn | 0;
  const out = [];
  const crisis = mission.crisis;
  if (crisis && state.flags && state.flags.crisis) {
    const total = crisis.turns || 2;
    out.push({
      id: 'crisis', label: 'Inquiry', remaining: state.flags.crisisLeft | 0, total,
      note: 'Expires as a lost Inquiry.',
    });
  }
  for (const row of mission.timers || []) {
    if (turn < row.from || turn > row.to) continue;
    out.push({
      id: row.id, label: row.label, remaining: row.to - turn + 1, total: row.to - row.from + 1, note: row.note || '',
    });
  }
  return out;
}
