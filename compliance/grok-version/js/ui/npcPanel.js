/**
 * npcPanel.js — the Phase 2 NPC file (mock-up 01) and the site Alert strip.
 * Secondary numbers live in popovers. Tokens and icons stay round.
 */
import { esc } from './dom.js';
import { entityById } from '../game/state.js';
import { assessRisk, menuOptions, basicOptions, handOver } from '../game/rules.js';
import { effectsOf } from '../game/optionInfo.js';
import { alertBand, heatEffects } from '../game/metrics.js';
import { TUNING } from '../data/tuning.js';
import { NARRATIVE } from '../game/narrative.js';

let pops = [];
export function clearPanelPops() {
  for (const p of pops) { try { p.dispose(); } catch (e) { /* already gone */ } }
  pops = [];
  document.querySelectorAll('body > .popover').forEach(n => n.remove());
}

function pop(el, title, html, placement) {
  if (!el || title == null) return;
  if (!el || !window.bootstrap) return;
  const p = new window.bootstrap.Popover(el, {
    trigger: 'hover focus', html: true, sanitize: false, container: 'body',
    title, content: html, placement: placement || 'left', customClass: 'cx-pop',
  });
  pops.push(p);
}

const RES_LABEL = { low: 'Low', medium: 'Med', high: 'High' };

function ladderHtml(lo, hi, resultId) {
  const cells = TUNING.risk.ladder.map(r => {
    const inRange = r.chance + 1e-9 >= lo - 1e-9 && r.chance - 1e-9 <= hi + 1e-9;
    const res = r.id === resultId && Math.abs(lo - hi) < 1e-9;
    const cls = res ? `res ${r.id === 'veryLow' ? 'vl' : r.id === 'veryHigh' ? 'vh' : r.id[0]}` : (inRange ? 'range' : '');
    return `<b class="${cls}"><small>${r.short}</small>${Math.round(r.chance * 100)}</b>`;
  }).join('');
  return `<div class="ladder">${cells}</div>`;
}

export function breakdown(s, op, opt, ent) {
  const a = assessRisk(s, op, opt, ent, { crossRole: !!opt.crossRole });
  const bits = [`Base <em>${opt.risk}</em>`];
  const steps = (NARRATIVE.ui && NARRATIVE.ui.riskSteps) || {};
  if (a.hidden) bits.push(`<em class="unk">Resolve unknown (−1 to +1)</em>`);
  else if (a.resolveStep > 0 && ent && ent.resolve === 'high') bits.push(`<em class="worse">${esc(steps.highResolve || 'High Resolve')}</em>`);
  else if (a.resolveStep) bits.push(`<em class="${a.resolveStep > 0 ? 'worse' : 'better'}">Resolve ${a.resolveStep > 0 ? '+' : '−'}${Math.abs(a.resolveStep)}</em>`);
  if (a.leverage) bits.push(`<em class="better">${esc(steps.leverage || 'Leverage')}</em> (applies automatically)`);
  if (s.intel && ent && s.intel[ent.id]) bits.push(`<em class="better">${esc(steps.observationOnFile || 'Observation on file')}</em>`);
  if (a.supports.length) bits.push(`<em class="better">${esc(a.supports[0])}</em>`);
  if (opt.crossRole && opt.offRole) {
    const spec = opt.offRole;
    const extra = spec.pc ? `+${spec.pc} PC` : (spec.riskSteps ? `+${spec.riskSteps} risk step` : 'free');
    bits.push(`<em class="worse">Off-role ${extra}</em>`);
  }
  const line = `<p class="steps-line">${bits.join(' · ')}</p>`;
  const fail = effectsOf(opt.bad, s.mission);
  const failLine = fail.length ? `<p class="steps-line">If it fails: ${esc(fail.join('; '))}</p>` : '';
  return { a, html: line + failLine + ladderHtml(a.min, a.max, a.hidden ? null : a.rung) + `<p class="sub">${a.hidden ? 'Observe Closely reveals Resolve and narrows this to one chance.' : 'This is the chance that will be rolled.'}</p>` };
}

function alertHtml(level) {
  const line = {
    calm: 'The site is not watching closely.',
    suspicious: 'Guard vision +1. Covert actions +1 risk step.',
    alarmed: 'The site is fully alert.',
  };
  const rows = TUNING.alert.bands.map(b => `<dt>${b.name} ${b.min}–${b.max}</dt><dd>${line[b.id]}</dd>`).join('');
  return `<dl class="pv-rows">${rows}</dl><p class="sub">Now ${level}. Alert falls by 1 after a full turn with nobody seen.</p>`;
}

export function renderAlert(root, s) {
  const box = root.querySelector('#alertCard');
  if (!box) return;
  const level = s.alert || 0;
  const band = alertBand(level);
  const icon = TUNING.alert.icons[band.id];
  const cells = [];
  for (let i = 0; i <= TUNING.alert.max; i++) {
    const b = alertBand(i);
    const on = i <= level ? ' on' : '';
    const cur = i === level ? ' cur' : '';
    cells.push(`<i class="b-${b.id === 'calm' ? 'calm' : b.id === 'suspicious' ? 'susp' : 'alarm'}${on}${cur}">${i}</i>`);
  }
  const stamp = band.id === 'calm' ? 'ok' : band.id === 'alarmed' ? 'bad' : '';
  const here = s.view;
  const foes = s.targetOrder.filter(id => {
    const t = s.targets[id];
    return t && t.behaviour && !t.removed && (!here || t.location === here);
  }).length;
  const place = (s.mission.playLocations || []).find(l => l.id === here);
  box.innerHTML = `<div class="top"><img class="alert-ico" src="${icon}" alt=""><span class="eyebrow">Alert · ${esc((place && place.name) || 'Site')}</span><b class="ms-auto num">${level} / ${TUNING.alert.max}</b><span class="stamp ${stamp}" id="alertStamp">${band.name}</span></div><div class="seg" role="img" aria-label="Alert ${level} of ${TUNING.alert.max}">${cells.join('')}</div><div class="bands"><span class="calm${band.id === 'calm' ? ' cur-band' : ''}">Calm</span><span class="susp${band.id === 'suspicious' ? ' cur-band' : ''}">Suspicious</span><span class="alarm${band.id === 'alarmed' ? ' cur-band' : ''}">Alarmed</span></div><p class="sub">Opposition ${foes}</p>`;
  pop(box.querySelector('#alertStamp'), 'Site alert', alertHtml(level), 'left');
  const heat = root.querySelector('#heatCard');
  if (heat) {
    const fx = heatEffects(s.heat || 0);
    heat.classList.toggle('d-none', !fx.warning);
    const levy = fx.levy ? ` · ${esc(fx.levyLabel)} ${fx.levy} PC` : '';
    heat.innerHTML = fx.warning ? `<b>${esc(fx.warning)}</b><span data-tip="heat">Heat ${s.heat} · ${esc(fx.display)}${levy}</span>` : '';
  }
  const dist = root.querySelector('#districtCard');
  if (dist) {
    const d = s.mission.district;
    if (!d || typeof d !== 'object') { dist.classList.add('d-none'); return; }
    dist.classList.remove('d-none');
    dist.innerHTML = `<button type="button" class="dist-btn" id="distBtn"><b>${esc(d.name)}</b><span>Unrest ${d.unrest}</span></button>`;
    pop(dist.querySelector('#distBtn'), d.name, `<dl class="pv-rows"><dt>Control</dt><dd>${esc(d.control || '—')}</dd><dt>Unrest</dt><dd>${d.unrest}</dd><dt>Public Order at start</dt><dd>${s.po}</dd></dl><p class="sub">Control stays in this note. It is not a second meter on the board.</p>`, 'left');
  }
}

export function renderNpcPanel(root, s, ui, handlers) {
  clearPanelPops();
  renderAlert(root, s);
  const dock = root.querySelector('#npcDock');
  if (!dock) return;
  const op = ui.selected ? s.ops[ui.selected] : null;
  if (s.phase !== 'directive' || !op || op.dir) { dock.innerHTML = ''; return; }
  if (!op.targets.length) { dock.innerHTML = '<section class="panel nsum"><p class="np-empty">No one in reach. Move closer, or Pass from the bar once everyone has chosen.</p></section>'; return; }
  const ti = Math.min(ui.ti || 0, op.targets.length - 1);
  const tg = op.targets[ti];
  const ent = entityById(s, tg.id);
  const isNpc = !!(s.targets[tg.id]);
  const observed = isNpc && (ent.resolveRevealed || ent.tagsRevealed);
  const face = isNpc && (ent.filePortrait || ent.portrait);
  const tabs = `<div class="np-tabs">${op.targets.map((t, i) => `<button type="button" class="np-tab${i === ti ? ' is-on' : ''}" data-ti="${i}">${esc(entityById(s, t.id).name)}</button>`).join('')}</div>`;
  const resolveBlock = !isNpc ? '' : ent.resolveRevealed
    ? `<span class="steps3 res" aria-label="Resolve ${ent.resolve}"><span class="${ent.resolve === 'low' ? 'on' : ''}">Low</span><span class="${ent.resolve === 'medium' ? 'on' : ''}">Med</span><span class="${ent.resolve === 'high' ? 'on' : ''}">High</span></span>`
    : `<span class="steps3 res unknown" aria-label="Resolve unknown"><span>?</span><span>?</span><span>?</span></span>`;
  const cond = (isNpc && ent.condition) || 'fit';
  const tags = !isNpc ? '' : (ent.tagsRevealed || ent.resolveRevealed)
    ? (ent.tags || []).map(t => `<span class="chip${/party|security/i.test(t) ? ' warn' : ''}">${esc(t)}</span>`).join(' ') + (ent.influence ? ` <span class="chip">Influence ${ent.influence}</span>` : '')
    : '<span class="chip redact">tag</span> <span class="chip redact">tag</span>';
  const lev = !isNpc ? '' : ent.leverage > 0
    ? `<span class="lev" aria-label="Leverage"><i class="on"></i></span> <span class="ms-1">${esc(ent.leverageName || 'Leverage')}</span>`
    : `<span class="lev" aria-label="No leverage"><i></i></span> <span class="t-dim ms-1">none found</span>`;
  const actions = isNpc || tg.prop ? menuOptions(s, op, tg) : [];
  const own = actions.filter(o => !o.crossRole);
  const cross = actions.filter(o => o.crossRole);
  const rowHtml = list => list.map(o => {
    const br = breakdown(s, op, o, ent);
    const cls = br.a.hidden ? 'risk range' : `risk ${br.a.rung === 'veryLow' ? 'vl' : br.a.rung === 'veryHigh' ? 'vh' : br.a.rung[0]}`;
    const xr = o.crossRole && o.role !== op.role ? `<small><span class="xr"><b>⇄</b>Off-role${o.offRole && o.offRole.pc ? ' +' + o.offRole.pc + ' PC' : o.offRole && o.offRole.riskSteps ? ' +' + o.offRole.riskSteps + ' step' : ''}</span></small>` : '';
    return `<li class="arow" tabindex="0" data-opt="${o.id}"><div class="nm">${esc(o.title)}${xr}<div class="meta">${o.pc ? `<span class="chip warn">${o.pc} PC</span>` : ''}</div></div><span class="${cls}">${br.a.label}</span></li>`;
  }).join('');
  const rows = rowHtml(own);
  const basics = basicOptions(s, op, tg);
  dock.innerHTML = `${tabs}<section class="panel nsum" aria-label="NPC file">
    <div class="np-head">${face ? `<img class="np-portrait" src="${esc(face)}" alt="">` : ''}
      <div class="who"><div class="d-flex justify-content-between"><span class="fileno">${esc((isNpc && ent.fileNo) || tg.kind)}</span><span class="stamp ${observed ? 'ok' : ''}">${isNpc ? (observed ? 'Observed' : 'Unobserved') : 'Prop'}</span></div>
        <h3>${esc(ent.name)}</h3><div class="sub">${tg.adjacent ? 'Adjacent' : 'In sight'} · ${esc(op.id)}</div></div></div>
    <div class="np-body">
      ${isNpc ? `<div class="fld"><label><span class="has-tip" id="compTip">Compliance</span></label><div class="d-flex align-items-center gap-2"><span class="big">${ent.compliance}%</span><div class="flex-grow-1"><div class="progress bar-marks thick"><div class="progress-bar ${ent.compliance < 30 ? 'low' : ''}" style="width:${ent.compliance}%"></div><u style="left:${TUNING.talkCap}%"></u><u style="left:${(s.mission.scales.compliance.goalLine || 70)}%"></u></div></div></div></div>
      <div class="np-pair"><div class="fld"><label><span class="has-tip" id="resTip">Resolve</span></label>${resolveBlock}</div><div class="fld"><label><span class="has-tip" id="condTip">Condition</span></label><span class="steps3 cond"><span class="on ${cond}">${cond}</span></span></div></div>
      <div class="np-pair"><div class="fld"><label>Tags</label>${tags || '<span class="t-dim">—</span>'}</div><div class="fld"><label><span class="has-tip" id="levTip">Leverage</span></label>${lev}</div></div>` : `<p class="t-muted">${esc(ent.state || 'Here')}</p>`}
    </div>
    <h6 class="np-sub"><span>Actions · ${esc(op.id)}</span><span class="r">Hover a row</span></h6>
    <ul class="acts" id="ownActs">${rows || '<li class="np-empty">Nothing on this target.</li>'}</ul>
    ${cross.length ? `<div class="basic-wrap"><button class="btn-link-s" type="button" data-bs-toggle="collapse" data-bs-target="#offRoleActs">Off-role (${cross.length}, one per mission) ▾</button><div class="collapse" id="offRoleActs"><ul class="acts">${rowHtml(cross)}</ul></div></div>` : ''}
    <div class="basic-wrap"><button class="btn-link-s" type="button" data-bs-toggle="collapse" data-bs-target="#basicActs">Basic actions ▾</button>
      <div class="collapse" id="basicActs"><div class="pt-1" id="basicBtns"></div></div></div>
  </section>`;
  dock.querySelectorAll('.arow').forEach(row => {
    const o = actions.find(x => x.id === row.dataset.opt);
    if (!o) return;
    pop(row, o.title, breakdown(s, op, o, ent).html, 'left');
    row.addEventListener('click', () => handlers.onAction(o.id, tg.id));
  });
  dock.querySelectorAll('[data-ti]').forEach(b => b.addEventListener('click', () => handlers.onTarget(+b.dataset.ti)));
  const basicBox = dock.querySelector('#basicBtns');
  for (const o of basics) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-ghost'; b.textContent = o.title;
    b.addEventListener('click', () => handlers.onAction(o.id, tg.id));
    basicBox.appendChild(b);
  }
  const wait = document.createElement('button');
  wait.type = 'button'; wait.className = 'btn btn-ghost'; wait.textContent = 'Wait';
  wait.addEventListener('click', () => handlers.onAction('pass', tg.id));
  basicBox.appendChild(wait);
  if (op.carry.length) {
    for (const id of s.opOrder) {
      if (id === op.id) continue;
      const other = s.ops[id];
      if (Math.abs(other.c - op.c) + Math.abs(other.r - op.r) !== 1) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-ghost'; b.textContent = 'Hand over';
      b.addEventListener('click', () => { handOver(s, op.id, id); handlers.onRefresh(); });
      basicBox.appendChild(b);
      break;
    }
  }
  if (s.phase === 'directive' && op.targets.length) dock.scrollIntoView({ block: 'nearest' });
  pop(dock.querySelector('#resTip'), 'Resolve', 'Hidden until Observe Closely or a personnel file. Until then the chance is a range.', 'top');
  pop(dock.querySelector('#condTip'), 'Condition', '<p>Fit, Hurt, Out. A Hurt person cannot sign.</p>', 'top');
  pop(dock.querySelector('#levTip'), 'Leverage', 'Found by Scout or Paper. It applies automatically as −1 risk and a compliance bonus, and shows up as a line in the breakdown. There is no spend button.', 'top');
  const comp = dock.querySelector('#compTip');
  if (comp && window.bootstrap) {
    const t = new window.bootstrap.Tooltip(comp, { title: `Talk cannot push Compliance above ${TUNING.talkCap}%. Site goal is marked too.`, container: 'body' });
    pops.push(t);
  }
}
