/**
 * Loadout screen — after the squad is chosen, when the mission asks for cards.
 * Two role defaults and the signature are locked. Exactly two extra cards. At most one off-role.
 */
import { LOGO_SVG } from '../ui/icons.js';
import { esc, qs, qsa } from '../ui/dom.js';
import { TUNING } from '../data/tuning.js';
import { fixedCards, validateLoadout } from '../game/loadout.js';
import { canSlotOffRole, suggestedBudget, slottedPc } from '../game/metrics.js';
import { cardModel } from '../ui/cardFace.js';

const POOL = ['t_stipend', 't_cite', 't_reassure', 'p_counter', 'p_dup', 'p_amend', 'p_hygiene', 'e_presence', 'e_cite', 'e_force', 'e_custody', 'e_poison', 's_observe', 's_copy', 's_pick', 's_radio'];

export function mount(root, ctx, params) {
  const m = ctx.missions.find(x => x.id === params.missionId);
  const pool = m.squad.pool;
  const picked = params.squad.map(id => pool.find(p => p.id === id));
  const extras = Object.fromEntries(picked.map(p => [p.id, []]));
  const byId = Object.fromEntries((ctx.catalog.options || []).map(o => [o.id, o]));

  root.innerHTML = `
  <div class="screen"><div class="page-bar"><div class="logo">${LOGO_SVG(28)}<div><b>COMPLIANCE</b></div></div><span class="crumb">${esc(m.name)} · Loadout</span></div>
  <div class="page page-wide">
    <h2>Loadout</h2>
    <p class="lede">Two role cards and the signature are already in the case. Choose exactly two more. At most one of them may be off-role.</p>
    <div id="loads"></div>
    <p id="loadMsg" class="squad-msg"></p>
    <div class="actions"><button class="btn-plain" id="btnBack" type="button">Back</button><button class="btn-main" id="btnGo" type="button">Confirm loadout</button></div>
  </div></div>`;

  function render() {
    qs('#loads', root).innerHTML = picked.map(p => {
      const who = TUNING.roster[p.hired];
      const fixed = fixedCards(p);
      const chosen = extras[p.id];
      const cards = [...fixed.defaults, fixed.signature, ...chosen];
      const slots = cards.map(id => {
        const opt = byId[id] || { id, title: id, role: p.role };
        const gate = canSlotOffRole({ card: { ...opt, offRole: (TUNING.offRole.cards[id] || null) }, operativeRole: p.role, offRoleCardId: null });
        const off = gate.offRole;
        const model = cardModel({ ...opt, name: opt.title || id, art: who && who.signature === id ? 'sig_' + p.hired : (id === 'e_poison' ? 'poison' : id === 'e_custody' ? 'detain' : id === 's_observe' ? 'observe' : null), signature: !!(who && who.signature === id), oncePerMission: !!(who && who.signature === id), use: opt.use, recharge: opt.recharge });
        return `<div class="slot ${fixed.defaults.includes(id) || id === fixed.signature ? 'locked' : 'filled'}"><div class="nm">${esc(opt.title || id)}${off ? '<small><span class="xr"><b>⇄</b>Off-role</span></small>' : ''}</div><div class="meta"><span class="t-dim">${esc(model.frame.split('/').pop())}</span>${chosen.includes(id) ? `<button type="button" class="btn-ghost" data-drop="${p.id}" data-card="${id}">Remove</button>` : ''}</div></div>`;
      }).join('');
      const empty = Array.from({ length: Math.max(0, TUNING.loadout.extraSlots - chosen.length) }, () => `<div class="slot empty"><div class="drop">Open slot</div></div>`).join('');
      const choices = POOL.filter(id => !chosen.includes(id) && !(fixed.defaults || []).includes(id)).map(id => {
        const opt = byId[id];
        if (!opt) return '';
        return `<button type="button" class="btn-ghost" data-add="${p.id}" data-card="${id}">${esc(opt.title)}</button>`;
      }).join('');
      return `<section class="panel" style="margin-bottom:12px"><h3>${esc(who ? who.name : p.id)} · ${esc(who ? who.title : p.role)}</h3><p class="t-muted">${esc(who ? who.traitName + ': ' + who.traitText : '')}</p><div class="lo">${slots}${empty}</div><div class="basic-wrap">${choices}</div></section>`;
    }).join('');
    qsa('[data-add]', root).forEach(b => b.addEventListener('click', () => {
      const list = extras[b.dataset.add];
      if (list.length >= TUNING.loadout.extraSlots) return;
      list.push(b.dataset.card);
      render();
    }));
    qsa('[data-drop]', root).forEach(b => b.addEventListener('click', () => {
      extras[b.dataset.drop] = extras[b.dataset.drop].filter(id => id !== b.dataset.card);
      render();
    }));
    const checks = picked.map(p => validateLoadout(p, extras[p.id]));
    const bad = checks.find(c => !c.ok);
    qs('#loadMsg', root).textContent = bad ? `Loadout incomplete (${bad.reason}).` : 'Case files are in order.';
    qs('#btnGo', root).disabled = !!bad;
  }

  qs('#btnBack', root).addEventListener('click', () => ctx.go('squad', { missionId: params.missionId, squad: params.squad }));
  qs('#btnGo', root).addEventListener('click', () => {
    const loadouts = {};
    for (const p of picked) {
      const v = validateLoadout(p, extras[p.id]);
      if (!v.ok) return;
      loadouts[p.id] = v.cards;
    }
    let next = { ...params, loadouts };
    if (!params.directed && !params.budgetTouched && ctx.campaign) {
      let pc = 0;
      for (const p of picked) {
        for (const id of loadouts[p.id] || []) {
          const opt = byId[id];
          if (opt) pc += slottedPc({ ...opt, offRole: TUNING.offRole.cards[id] || null }, p.role);
        }
      }
      const wages = params.wages || 0;
      const held = params.budget || 0;
      const wall = ctx.campaign.wallet + held;
      const sug = suggestedBudget({ wallet: wall + wages, wages, cardsPc: pc });
      const maxTake = Math.min(TUNING.wallet.missionBudgetMax, wall);
      const want = Math.max(TUNING.wallet.minBudget, Math.min(sug, maxTake));
      const delta = want - held;
      if (delta > 0 && ctx.campaign.wallet >= delta) {
        ctx.campaign.wallet -= delta;
        next = { ...next, budget: want };
      }
    }
    ctx.go('game', next);
  });
  render();
}
