/** Staff Office. Hiring lives here, between missions. Deploy does not hire. */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs } from '../ui/dom.js';
import { TUNING } from '../data/tuning.js';
import { wageFor } from '../game/metrics.js';
import { drawPetition, heatingPending, answerHeating } from '../game/campaign.js';
import campaignDef from '../../data/campaign.json' with { type: 'json' };
import { NARRATIVE } from '../game/narrative.js';

const RANKS = ['Probationary', 'Established', 'Senior'];

function nextRank(op) {
  const done = op.missionsCompleted || 0;
  if ((op.rank || 0) >= 2 || done >= TUNING.rosterRules.seniorAfter) return 'Senior';
  if ((op.rank || 0) >= 1 || done >= TUNING.rosterRules.establishedAfter) {
    return done + ' / ' + TUNING.rosterRules.seniorAfter + ' toward Senior';
  }
  return done + ' / ' + TUNING.rosterRules.establishedAfter + ' toward Established';
}

function heatingBox(camp) {
  if (!heatingPending(camp)) return '';
  const text = (TUNING.events.city.find(c => c.id === 'heating') || {}).text || 'The heating schedule is off.';
  return `<section class="panel"><h3>Heating Schedule Query</h3><p>${esc(text)}</p><div class="actions"><button class="btn-main" type="button" id="heatPay">Pay 1 PC</button><button class="btn-plain" type="button" id="heatSkip">Leave it</button></div></section>`;
}

function newOnRoster(upcoming) {
  const lines = NARRATIVE.campaign.roster.joins || [];
  const hire = NARRATIVE.campaign.roster.hireLines || {};
  const office = NARRATIVE.campaign.staffOffice || {};
  return (campaignDef.roster.joins || []).map((join, i) => {
    if (join.before !== upcoming) return '';
    const code = join.operative && !String(join.operative).includes('other') ? join.operative : '';
    const spoken = code && hire[code] && hire[code].join;
    const intro = (lines.find(row => row.before === join.before) || lines[i] || {}).line || '';
    return `<section class="panel"><h3>${esc(office.newOnRoster || 'New on the roster')}</h3><p>${esc(intro)}</p>${spoken ? `<p>${esc(spoken)}</p>` : ''}<p class="t-muted">${esc(office.assignedByDesk || '')}</p></section>`;
  }).join('');
}

export function mount(root, ctx) {
  const camp = ctx.campaign;
  const roster = camp && camp.roster;
  if (!roster) { ctx.go('world'); return; }
  const upcoming = (camp.missions || [])[camp.index || 0];
  const petition = campaignDef.between && campaignDef.between.protestCards && campaignDef.between.protestCards.petition;
  const petitionBefore = petition && petition.drawnBefore;
  if (petitionBefore && upcoming === petitionBefore) drawPetition(camp);
  const petitionName = ((ctx.missions || []).find(m => m.id === petitionBefore) || {}).name || 'the next debrief';
  let note = camp.petition ? (camp.petition.major ? 'Petition to the Ministry. Major. Heat is already on the file.' : 'Petition to the Ministry. Heat waits on the ' + petitionName + ' debrief, unless a Paper-class card succeeds.') : '';

  function render() {
    const staff = roster.staff;
    const fee = TUNING.rosterRules.recruitFee;
    const full = staff.length >= roster.cap;
    const rows = staff.map(op => {
      const pick = op.hired === 'halloway' && (op.rank || 0) >= 1 && !op.establishedPick
        ? `<div class="actions"><button type="button" data-pick="slot">+1 slot</button><button type="button" data-pick="unflappable">Unflappable</button></div>` : '';
      return `<article class="panel staff-row" data-id="${esc(op.id)}">
      <div><b>${esc(op.code || op.id)}</b> ${esc(op.name)}</div>
      <div class="t-muted">${esc(RANKS[op.rank || 0] || RANKS[0])} · ${esc(op.role)} · ${esc(op.condition || 'fit')}</div>
      <div>Wage ${wageFor(op)} · ${esc(nextRank(op))}${op.establishedPick ? ' · ' + esc(op.establishedPick) : ''}</div>
      ${pick}
    </article>`;
    }).join('');
    root.innerHTML = `
    <div class="screen">
      <header class="topbar">
        <div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b><small>STAFF OFFICE</small></div></div>
        <div class="stat ms-auto"><div><small>PC</small><b>${camp.wallet}</b></div></div>
        <div class="stat"><div><small>Heat</small><b>${camp.heat}</b></div></div>
      </header>
      <div class="page page-wide">
        <h2>Staff Office</h2>
        <p class="lede">The assignment is filed. Settle the roster here before the next site.</p>
        ${heatingBox(camp)}
        <p class="lede">Roster ${staff.length} of ${roster.cap}. A recruit costs ${fee} PC and starts at wage ${TUNING.wages.standard}. Rank rises after ${TUNING.rosterRules.establishedAfter} and ${TUNING.rosterRules.seniorAfter} successes or partials. Wage stops at ${TUNING.wages.hiredCap}. The Desk guarantees ${TUNING.rosterRules.squadSize} deployable staff.</p>
        ${newOnRoster(upcoming)}
        <div class="staff-list">${rows}</div>
        <p class="reason">${esc(note)}</p>
        <div class="actions">
          <button class="btn-main" type="button" id="btnRecruit" ${full || camp.wallet < fee ? 'disabled' : ''}>Recruit a Paper officer · ${fee} PC</button>
          <button class="btn-plain" type="button" id="btnBack">Return to the map</button>
        </div>
      </div>
    </div>`;
    qs('#btnBack', root).onclick = () => ctx.go('world');
    const pay = qs('#heatPay', root), skip = qs('#heatSkip', root);
    if (pay) pay.onclick = () => { const res = answerHeating(camp, true); note = res.ok ? '1 PC paid. The heating schedule is amended.' : 'Not enough PC.'; render(); };
    if (skip) skip.onclick = () => { answerHeating(camp, false); note = 'The query stands. Tenement Row Unrest +1.'; render(); };
    root.querySelectorAll('[data-pick]').forEach(btn => btn.onclick = () => {
      const op = roster.staff.find(s => s.hired === 'halloway');
      if (!op) return;
      op.establishedPick = btn.dataset.pick;
      if (btn.dataset.pick === 'unflappable') op.pickedTrait = { name: 'Unflappable', effect: { type: 'ignoreCondition', condition: 'hurt', which: 'first', perMission: 1 } };
      note = 'Halloway takes ' + (btn.dataset.pick === 'slot' ? 'one more slot.' : 'Unflappable.');
      render();
    });
    const hire = qs('#btnRecruit', root);
    if (hire) hire.onclick = () => {
      const res = roster.recruit('paper', camp.wallet);
      if (!res.ok) { note = res.reason === 'cap' ? 'The roster is full.' : 'Not enough PC.'; }
      else { camp.wallet = res.wallet; note = 'A probationary officer is on the books.'; }
      render();
    };
  }
  render();
}
