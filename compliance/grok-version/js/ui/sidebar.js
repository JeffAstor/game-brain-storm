/**
 * sidebar.js — renders the header stats, right-hand cards and bottom bar from the state.
 * Pure view code: reads state, writes innerHTML. Event wiring happens in screens/game.js.
 */
import { qs, qsa, el, esc } from './dom.js';
import { tipAttr } from './tooltips.js';
import { fmtTime } from '../game/state.js';
import { allActiveOps, conditionMet, isQuiet, winProgress, debriefHeatLines } from '../game/rules.js';
import { canLock } from '../game/phases.js';

const PHASE_NAME = { movement: 'Movement phase', directive: 'Directive phase', resolution: 'Resolution phase', opposition: 'Opposition' };
export const coord = o => String.fromCharCode(65 + o.c) + (o.r + 1);

export function renderHeader(root, s) {
  const pc = s.mission.scales.pc, po = s.mission.scales.publicOrder;
  qs('#hPC', root).textContent = `${s.pc} / ${pc.max}`;
  qs('#hPO', root).textContent = po.levels.find(l => l.level === s.po).name;
  qs('#hTime', root).textContent = fmtTime(s);
  const mis = qs('#hMis', root);
  if (mis) {
    const camp = s.campaign;
    const n = camp && camp.missions ? (camp.index || 0) + 1 : 1;
    const of = camp && camp.missions ? camp.missions.length : 5;
    mis.textContent = n + ' of ' + of;
  }
  const turn = qs('#hTurn', root);
  if (turn) turn.textContent = s.turn + ' of ' + s.mission.turnLimit;
  const inq = qs('#hInquiry', root);
  if (inq) inq.classList.toggle('d-none', !(s.flags && s.flags.crisis));
}

export function renderPhase(root, s) {
  qs('#phName', root).textContent = PHASE_NAME[s.phase];
  qs('#phTurn', root).textContent = `TURN ${s.turn} OF ${s.mission.turnLimit}`;
  qs('#phWho', root).textContent = s.phase === 'opposition' ? 'Opposition' : 'Operatives';
  const dots = qs('#turnDots', root); dots.innerHTML = '';
  for (let i = 1; i <= s.mission.turnLimit; i++) dots.appendChild(el('i', 'td' + (i < s.turn ? ' done' : '') + (i === s.turn ? ' cur' : '')));
  const order = ['movement', 'directive', 'resolution', 'opposition'], cur = order.indexOf(s.phase);
  qsa('#phSteps li', root).forEach(li => { const i = order.indexOf(li.dataset.p); li.classList.toggle('cur', i === cur); li.classList.toggle('done', i < cur); });
}

export function renderPC(root, s) {
  const sc = s.mission.scales.pc, pct = Math.round(s.pc / sc.max * 100);
  const bar = qs('#pcBar', root); bar.style.width = pct + '%'; bar.classList.toggle('low', pct < 25);
  qs('#pcVal', root).textContent = `${s.pc} / ${sc.max}`;
  qs('#pcPct', root).textContent = pct + '%';
  qs('#pcZero', root).classList.toggle('d-none', s.pc > sc.min);
}

export function renderPO(root, s) {
  const box = qs('#poList', root); box.innerHTML = '';
  for (const l of s.mission.scales.publicOrder.levels) {
    const row = el('div', 'po-row' + (l.level === s.po ? ' cur' : '') + (l.level > s.po ? ' above' : ''));
    row.dataset.tip = 'po.' + l.name.toLowerCase(); row.dataset.tipPlace = 'left';
    if (l.level === s.po) row.dataset.tipExtra = 'Current level';
    const w = l.level === s.po ? '<i class="warn">\u26A0</i>' : '';
    row.innerHTML = `<b>${l.level}</b><span class="po-line">${w}<em></em>${w}</span><span class="po-name">${esc(l.name)}</span>`;
    box.appendChild(row);
  }
}

export function renderOps(root, s, view) {
  const box = qs('#opList', root); box.innerHTML = '';
  qs('#opCount', root).textContent = `(${s.opOrder.length})`;
  for (const id of s.opOrder) {
    const o = s.ops[id], role = s.mission.roles[o.role];
    const row = el('div', 'op-row' + (view.selected === id ? ' sel' : '')); row.dataset.id = id;
    let state = '';
    if (s.phase === 'movement') state = `<span class="chip"${tipAttr('mp', `${o.mp} of ${o.maxMp} left this turn`)}>MP ${o.mp}/${o.maxMp}</span>`;
    else if (s.phase === 'directive') state = !o.targets.length ? `<span class="chip dim"${tipAttr('chip.noTarget')}>No target</span>` : o.dir ? `<span class="chip ok"${tipAttr(o.dir.pass ? 'chip.passed' : 'chip.locked')}>${o.dir.pass ? 'Passed' : 'Chosen'}</span>` : `<span class="chip warn"${tipAttr('chip.choose')}>Choose</span>`;
    else if (o.dir && !o.dir.pass) state = `<span class="chip ok"${tipAttr('chip.filed')}>Filed</span>`;
    const lock = (o.dir && !o.dir.pass && s.phase !== 'movement') ? `<span class="op-lock">${esc(o.dir.title)}</span>` : '';
    const carry = o.carry.length ? `<span class="chip doc"${tipAttr('carry')}>\u{1F4C4} ${o.carry.map(i => esc(s.items[i].short || s.items[i].name)).join(', ')}</span>` : '';
    row.style.gridTemplateColumns = '32px 1fr';
    row.innerHTML =
      `<span class="op-badge" style="--c:${o.color}"><img src="${role.portrait}" alt="" style="transform:scale(${role.zoom || 1})"></span>` +
      `<span class="op-main"><span class="op-name">${id} &bull; ${esc(o.label.toUpperCase())}</span>` +
      `<span class="op-loc"><span${tipAttr('coord')}>${coord(o)}</span> &middot; <span class="op-role"${tipAttr('role', role.description || '')}>${esc(role.label)}</span> &middot; <span${tipAttr('vision')}>vis ${o.vision}</span></span>` +
      `<span class="op-st">${state}${carry}${lock}</span></span>`;
    box.appendChild(row);
  }
}

export function renderTargets(root, s) {
  const box = qs('#locList', root); box.innerHTML = '';
  const sc = s.mission.scales.compliance;
  for (const id of s.targetOrder) {
    const t = s.targets[id], row = el('div', 'loc-row' + (s.intel[id] ? ' intel' : '') + (t.removed ? ' removed' : ''));
    row.dataset.tip = 'compliance'; row.dataset.tipExtra = `${t.name}: ${t.compliance}%`; row.dataset.tipPlace = 'left';
    row.style.gridTemplateColumns = '120px 1fr 34px';
    const goal = sc.goalLine ? `<u style="left:${sc.goalLine}%"></u>` : '';
    // Status tag: removed / quiet (stops acting) / agitated; the threshold mark shows where an NPC goes quiet.
    const tag = t.removed ? `<b class="tg"${tipAttr('npc.removed')}>removed</b>`
      : t.behaviour && isQuiet(t) ? `<b class="tg ok"${tipAttr('npc.quiet')}>quiet</b>`
      : t.agitated ? `<b class="tg bad"${tipAttr('group.agitated')}>agitated</b>` : '';
    const quiet = t.quietAt !== null && t.quietAt !== undefined ? `<u class="q" style="left:${t.quietAt}%" title="quiet at ${t.quietAt}%"></u>` : '';
    const face = t.portrait ? `<img class="loc-face" src="${esc(t.portrait)}" alt="">` : '';
    row.innerHTML = `<span class="loc-n" title="${esc(t.name)}">${face}${esc(t.name.split(',')[0])}${s.intel[id] ? ` <em${tipAttr('intel')}>\u25C9</em>` : ''}${tag}</span>` +
      `<span class="bar"><i style="width:${t.compliance}%"></i>${goal}${quiet}</span><span class="loc-v">${t.compliance}%</span>`;
    box.appendChild(row);
  }
}

/**
 * Objective card: one row per win route (mission.briefing.routes), each with its steps ticked off.
 * A step is a win-condition object (see SCHEMA.md); progress text for targetCompliance shows the value.
 */
export function renderRoutes(root, s) {
  const heat = qs('#debriefList', root);
  if (heat) heat.innerHTML = debriefHeatLines(s).map(line => `<p class="debrief-heat">${esc(line)}</p>`).join('');
  const box = qs('#routeList', root); if (!box) return;
  const routes = (s.mission.briefing && s.mission.briefing.routes) || [];
  box.innerHTML = '';
  if (!routes.length) {
    box.innerHTML = winProgress(s).map(r => {
      const steps = r.bits.map(label => `<li class="${r.met ? 'done' : ''}">${esc(label)}</li>`).join('');
      return `<div class="rt${r.met ? ' won' : ''}"><div class="rt-h"><b>${esc(r.route)}</b><small>${esc(r.text)}</small></div><ul class="rt-steps">${steps}</ul></div>`;
    }).join('');
    return;
  }
  for (const r of routes) {
    const steps = (r.steps || []).map(st => {
      const done = !!conditionMet(s, st.check);
      let val = '';
      if (st.check.type === 'targetCompliance') val = ` <span class="rt-v">${s.targets[st.check.target].compliance}/${st.check.atLeast}%</span>`;
      return `<li class="${done ? 'done' : ''}">${esc(st.label)}${val}</li>`;
    }).join('');
    const won = s.outcome && s.outcome.route === r.route;
    const row = el('div', 'rt' + (won ? ' won' : ''));
    row.dataset.tip = 'route.' + r.route; row.dataset.tipPlace = 'left';
    row.innerHTML = `<div class="rt-h"><b>${esc(r.name)}</b><small>${r.roles.map(x => esc(s.mission.roles[x].label)).join(', ')}</small></div><ul class="rt-steps">${steps}</ul>`;
    box.appendChild(row);
  }
}

export function renderLog(root, s) {
  const box = qs('#logList', root); box.innerHTML = '';
  for (const e of s.log.slice(0, 40)) box.appendChild(el('li', e.kind ? 'lg-' + e.kind : '', `<time>${e.t}</time><span>${esc(e.text)}</span>`));
}

export function renderBottom(root, s, view) {
  qs('#bbPhase', root).textContent = PHASE_NAME[s.phase];
  const mid = qs('#bbMid', root), btn = qs('#primaryBtn', root), txt = qs('#primaryTxt', root);
  let html = '';
  if (s.phase === 'movement') {
    const sel = view.selected ? s.ops[view.selected] : null, max = sel ? sel.maxMp : s.mission.rules.movementPoints;
    html = `<div class="mp-lab"${tipAttr('mp')}>Movement Points${sel ? ` <small>${sel.id} &middot; ${esc(s.mission.roles[sel.role].label)}</small>` : ''}</div>` +
      `<div class="mp-row"><span class="mp-num">${sel ? sel.mp + ' / ' + max : '\u2013 / ' + max}</span><span class="pips"${tipAttr('mp.pips')}>` +
      Array.from({ length: max }, (_, i) => `<i class="pip${sel && i < sel.mp ? ' on' : ''}"></i>`).join('') + '</span></div>';
    txt.textContent = 'End movement'; btn.title = ''; btn.disabled = view.busy;
  } else if (s.phase === 'directive') {
    const act = allActiveOps(s), done = act.filter(o => o.dir).length;
    html = `<div class="mp-lab"${tipAttr('directives.count')}>Directives</div><div class="mp-row"><span class="mp-num">${done} / ${act.length}</span><span class="pips">` +
      (act.length ? act.map(o => `<i class="pip sq${o.dir ? ' on' : ''}" title="${o.id}"></i>`).join('') : '<small class="muted">None required</small>') + '</span></div>';
    txt.textContent = 'File Directives'; btn.title = "Submit the day's directives."; btn.disabled = !canLock(s) || view.busy;
  } else if (s.phase === 'resolution') {
    html = `<div class="mp-lab"${tipAttr('phase.resolution')}>Resolution order</div>`+'<div class="mp-row"><span class="order">Talker &rsaquo; Paper &rsaquo; Enforcer &rsaquo; Scout</span></div>';
    txt.textContent = s.outcome ? 'View result' : 'Continue'; btn.title = ''; btn.disabled = view.busy;
  } else {
    const actors = s.targetOrder.map(i => s.targets[i]).filter(x => x.behaviour && !x.removed).map(x => esc(x.name));
    html = `<div class="mp-lab"${tipAttr('phase.opposition')}>Opposition</div><div class="mp-row"><span class="order">${actors.length ? actors.join(' &middot; ') + ' acting' : 'No opposition recorded.'}</span></div>`;
    txt.textContent = 'Opposition'; btn.title = ''; btn.disabled = true;
  }
  mid.innerHTML = html;
}

/** Contextual one-line hint over the board. */
export function hintFor(s, view) {
  if (s.phase === 'movement') return view.selected ? `Click a highlighted cell to move. ${view.selected} has ${s.ops[view.selected].mp} MP.` : 'Select an operative, then click a highlighted cell to move.';
  if (s.phase === 'directive') return canLock(s) ? 'All directives chosen. File Directives to resolve.' : 'Select an operative next to a target to choose a directive.';
  if (s.phase === 'resolution') return s.outcome ? 'Assignment closed. View the result.' : 'Resolution complete. Review the assignment log, then Continue.';
  const ev = s.lastOpposition || [];
  return ev.length ? 'Opposition: ' + ev.filter(e => e.kind !== 'patrol' || !/waits/.test(e.text)).map(e => e.text).join(' ') : 'Opposition is acting.';
}
