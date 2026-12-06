# Compliance, Phase 2 UI mock-ups (v2, decluttered and rounded)

Static HTML mock-ups of the four new Phase 2 screens, in build order. Designed by UI Bot for Jeff Astor's game *Compliance* (Bootstrap 5.3, vanilla JS, 1980s bureaucratic satire).

Open `index.html` from disk. No server needed. Tooltips, popovers, accordions and the dropup are initialised in JS and work from `file://`.

**What changed in v2.** Jeff's review: "okay but busy" and "I really don't like the square look." This pass (1) moves secondary detail into hover/focus popovers, tooltips, collapses and accordions, (2) gives every surface a moderate corner radius, (3) separates areas by tone instead of hard borders, and (4) applies Jeff's five rule answers. The v1 files are kept in `../_archive_v1/`.

## Files

| File | What it shows |
|---|---|
| `index.html` | Links to the four screens with thumbnails. |
| `01-npc-info-panel.html` | **NPC info panel** docked beside a placeholder board. At a glance: portrait, name, Compliance, Resolve, Condition, Tags, Leverage, and four actions with the chance badge. Chance breakdowns, the Alert effects and the Resolve/Condition rules are in popovers. Basic actions are in a collapse. Below: Unobserved and Observed side by side, Alert at 1, 3 and 5, and one accordion of notes. |
| `02-operative-loadout.html` | **Pre-mission screen.** Three hire cards (name, role, wage; the stat block is a popover). Loadout slots show name, use type and chance only, with a cross-role marker where it applies. The wallet reads **wallet − wages = left**, then a **stepper** for the PC taken into the mission (max 12). Card pool tiles show name, role, use and chance. Hire / Dismiss, the stepper and the loan button are live. A short accordion shows the wallet states. |
| `03-world-map.html` | **World map.** One slim Heat strip (band effects in a popover). The map has seven district cards showing name and Unrest only; Control, income, Public Order and travel are in each card's popover. A single side column (day and quota, operatives, selected district). Macro bar: Travel, Deploy, Lie Low and a **More actions** dropup. |
| `04-event-cards.html` | **Event cards.** One warning bar, two deck rows (visible tier-mix chip, crisis triggers), trimmed cards (tier, title, one effect line, warning, choices; details in an (i) popover), the City escalation pair, the two crisis cards and the choice dialog. More examples and the tier key are in accordions. |
| `phase2.css` | Shared stylesheet (tokens, radius variables, components, per-screen sections). |
| `screenshots/` | 1280x800 and full-page PNGs of every page, each with one open popover, plus extra states (see below). |

`../_src/` holds the Python generator (`p1.py` to `p4.py`, `index_page.py`, helpers in `common.py`) and the audit scripts (`shot.py`, `shot3.py`, `axe.py`, `axe_open.py`, `radius.py`). The HTML is plain static markup, so edit it directly if you prefer; regenerate with `python3 p1.py` (and `p2` to `p4`, `index_page`) inside `_src`.

### Screenshots

| File | State |
|---|---|
| `01-npc-info-panel-1280x800.png` | Present Directive chance popover open (hidden Resolve range). |
| `01-npc-info-panel-observed-1280x800.png` | Observed panel with the Leverage and Resolve lines in the breakdown and Basic actions expanded. |
| `02-operative-loadout-1280x800.png` | Kessler's stat popover open. Wallet 11 − 8 = 3, stepper at 2. |
| `02-operative-loadout-warning-state-1280x800.png` | Kessler + Fennick: 11 − 12 = −1, "Cannot pay", loan button. |
| `03-world-map-1280x800.png` | Heat band-effects popover open. |
| `03-world-map-more-actions-1280x800.png` | Dropup open. |
| `04-event-cards-1280x800.png` | City deck tier-mix popover open. |
| `04-event-cards-examples-expanded-1280x800.png` | "More examples" accordion expanded. |
| `*-full.png` | Full page, one per screen. |

### Dependencies and portability

- Bootstrap 5.3.3 CSS and JS come from jsDelivr. If the CDN is unreachable the page falls back to `../../../vendor/bootstrap/`. Popovers need the JS bundle.
- Popovers are created with `sanitize: false` and `container: 'body'`, and use `hover focus` triggers, so they open from the keyboard too. Disabled controls get a tooltip on a focusable wrapper.
- Portraits for the existing roles and NPCs reuse the approved art at `../../../assets/tokens/`. Keep the folder layout. Everything else is a placeholder.
- Text is the existing build's stack, `"Segoe UI", system-ui` with `"Courier New"` for stamps and case-file numbers. No web fonts.

## Style basis

**Mono, dark variant** (UI Style Library v1.0): neutral and type-led, flat fills, dense. The existing build's palette is kept. One style per surface, so nothing is blended in from another style.

### Radius decision

Jeff does not want the square look, so v1's square-corner rule is dropped. Corners are rounded, defined once as CSS variables in `phase2.css`:

| Variable | Value | Used for |
|---|---|---|
| `--radius-xs` | 3px | Pip cells inside meters |
| `--radius-sm` | 6px | Small badges, chips, stamps, role chips, small tags |
| `--radius-md` | 8px | Buttons, inputs, progress bars, rows, tooltips and popovers' inner blocks, hire and pool tiles |
| `--radius-lg` | 10px | Large panels, hire cards, loadout panels, wallet, event cards, popovers, dropdowns, modals |
| `--radius-round` | 50% | **Tokens and icons only:** operative and NPC tokens, Leverage coins, reach and alert dots, the (i) button |

Bootstrap's `--bs-border-radius*` variables are mapped to the same values, so any Bootstrap component picks them up. `_src/radius.py` checks this in the browser: panel 10px, button 8px, chip 6px, no component left at 0, and every `.tok` is a full circle.

### Less boxy

Panels no longer use hard outlines. Depth comes from tone: page `#1a1d21`, panel `--surface-1 #24282e`, inner area or hover `--surface-2 #2c3138`, sunk area `--surface-sunk #181b1f`. A faint 1px `--hair` edge (7% white) is used only where a panel sits on a similar tone. Ghost buttons are filled, not outlined. Card tiers use a top rule (grey Minor, amber Major, olive good) instead of a full border.

### Other deviations from Mono, dark

| Area | Mono, dark | These mock-ups (and why) |
|---|---|---|
| Palette | zinc greys | The build's palette: `--bg #1a1d21`, `--panel #24282e`, `--text #e8e6e3`, `--olive-hi #8da35a`, `--amber #b08d57`, `--brick #8f4a4a`, `--cream #d9d3c5`. Semantic colours mean status only. |
| Type | Space Grotesk + Inter | Segoe UI stack + Courier New, as in the build. |
| Primary button | near-white | Cream `#d9d3c5`, as the build's `.primary`. |
| Muted text | `#A1A1AA` | `#a8acb1`; `--dim` raised from the build's `#6c7177` to `#9aa0a6` so text reaches 4.5:1. |
| Text size | n/a | Minimum 10px. |
| Role colours | n/a | The build's role colours for rings and tokens. Chips with dark text use lighter `--rf-*` fills for Enforcer and Scout to pass 4.5:1. |
| Tokens and icons | n/a | Round, as in the existing build. Icons are redrawn with circles and rounded line caps. |

Contrast was checked with axe-core `color-contrast` in headless Chrome: 0 violations on all pages, both at rest and with every popover, tooltip, collapse and the dropup forced open (`axe.py`, `axe_open.py`). Status is never colour alone: every band, tier and use type has a word, and use types differ by shape.

## Decluttering patterns used

| Pattern | Where | What moved into it |
|---|---|---|
| Hover/focus **popover** on a row | 01 action rows, 02 loadout slots and pool tiles, 03 district cards and operative rows, 04 (i) on every card | Chance breakdown, card rules text, district detail, card file/scope/tags/counter |
| **Popover** on a label or stat | 01 Resolve, Condition, Leverage, Alert stamp; 02 Wages; 03 Heat strip, wallet income; 04 deck tier mix and crisis triggers | Rules for that value, wage lines, the tier mix, Heat bands |
| **(i) button** | 02, 03, 04 | Help for a block without a natural hover target |
| **Tooltip** | 01 disabled action, Compliance, 03 Checkpoint, 04 trigger chips | One-line reasons |
| **Collapse** | 01 Basic actions | The five basic actions |
| **Accordion** | 01 notes, 02 wallet states, 04 more examples and tier key | State examples and rarely needed card examples |
| **Dropup** | 03 More actions | Recover, Meet Contact, Gather Rumours and the specialist actions |
| **Summary chip** | 04 "9 Minor / 4 Major", 03 "13 cards · mix" | The deck breakdown |
| Fewer visible fields | 01 (no bulky stat rows), 03 (district card = name + Unrest) | Control, income, flags, file numbers |

At a glance on each screen: names, the key number and the state. One focal area each: the NPC panel (01), the loadout and wallet (02), the map (03), the deck rows (04).

## Component and class notes for the builder

Bootstrap does the layout and base components. `phase2.css` overrides them and adds the game components below.

| Component | Classes | Notes |
|---|---|---|
| Panel | `.panel`, `.panel-h` | Tone-separated, hairline edge. |
| Stamp, chip | `.stamp` (+ `.ok .bad .mute .solid-*`), `.chip` (+ `.ok .warn .bad .redact`) | `.fileno` is the case-file number in Courier. |
| Use type | `.use.reusable / .exhaust / .single` | |
| Risk | `.risk.vl .l .m .h .vh`, `.risk.range`, `.ladder` | Ladder = five cells 95/85/65/45/25, shown in the popover. |
| Popover | `data-bs-toggle="popover" data-bs-html="true" data-bs-content="…"`, `.pv-rows`, `.pv-i` | Initialised in the foot script of every page. |
| Segmented meters | `.seg` (+ `.b-*` bands), `.bands`, `.pips5.u0..u5` | Alert 0-5, Heat 0-10, Unrest 0-5. |
| Three-step tracks | `.steps3.cond`, `.steps3.res` (`.unknown` shows `? ? ?`) | |
| Leverage | `.lev i.on` | Round coin. Informational only. |
| Token | `.tok.r-talker / .r-paper / .r-enforcer / .r-scout` | Round, role-colour ring. |
| Hire card | `.hire.is-sel / .is-off` | |
| Loadout slot | `.slot.locked / .sig / .filled / .empty`, `.xr` | `.xr` is the cross-role marker. |
| Wallet | `.wallet(.is-neg)`, `.flow`, `.take`, `.stepper`, `.wl-msg.ok / .tight / .neg` | wallet − wages = left, then the PC taken (0 to 12, never above what is left). |
| District card | `.dist(.sel / .crisis)`, `.toks` | Placed by percentage over an SVG map; swap the SVG for the real art. |
| Macro bar | `.macro`, `.mb(.primary)`, Bootstrap `.dropup` | |
| Event card | `.evc.minor / .major / .crisis / .good / .blank`, `.evc-warn`, `.evc-opt` | Same markup for both faces of an escalation card. |
| Decision dialog | Bootstrap `.modal.dlg` shown statically | Remove the `position: static` override to use it as a real modal. |

## Rules interpreted

Terms and numbers follow *Current Rules Summary - Update 1 (6 Dec 2026)* (U1.x) first, then the earlier summary.

1. **Alert** bands Calm 0-1 / Suspicious 2-3 / Alarmed 4-5 (U1.5), effects in the popover.
2. **Heat** bands Quiet 0-3 / Watched 4-6 / Scrutinised 7-9 / Inquiry 10 (U1.4). **Jeff's answer applied:** reaching 7 shows only the warning "The Committee is convening". The Inquiry crisis fires at Heat 10. The Scrutinised band effects are still the U1.4 ones (Alert +2, PC −2/day, no passive decay); say if those should wait until Heat 8 or later.
3. **Risk ladder** 95/85/65/45/25 (U1.6). **Jeff's answer applied:** before Observe the chance is a range (for example 95-65%). Resolve Low/Med/High = −1/0/+1 rung. **Leverage is automatic** (−1 rung): there is no spend button, and it appears only as a modifier line in the chance breakdown. Net shift is capped at ±2.
4. **Slots.** "2-3 slots" is read as extra open slots on top of 2 defaults and 1 signature.
5. **Role defaults** are the Proposed pairs from CRS.4.
6. **Cross-role cards. Jeff's answer applied:** allowed at extra cost or risk. A small `⇄ Cross-role` marker with "+1 PC" or "+1 risk step" and the label **rule TBC** appears on a slot, and the pool explains it in a popover. The exact cost is not decided.
7. **Wallet. Jeff's answer applied:** wages are paid from the wallet first, at deployment; the player then chooses how much of what is left to take along (0 to 12, capped by the remainder). Shown as wallet − wages = left, then the stepper. Directorate loan = +2 PC and +2 Heat (U1.7).
8. **Placeholder wages** (sample text, not design numbers): Halloway 3, Kessler 7, Fennick 5 PC with a wallet of 11. Chosen so that Halloway + Fennick leaves 3 (the stepper has room), Halloway + Kessler leaves 1, and Kessler + Fennick is −1 (warning state).
9. **Heat tax.** U1.4 "daily PC −1" and U1.8 "Heat tax Watched −1" are treated as the same −1, shown once in the income popover.
10. **World map.** Seven districts (three from M03 plus four invented), income +1 Cooperative / +2 Compliant (U1.8), one macro action per operative per day, Deploy uses the rest of the day. Public Order at start = 5 − floor(Unrest / 2) (U1.3), in the district popover.
11. **Out** = hospital stay of 3 days (CRS.9).
12. **Events.** Tier mix is shown for the whole deck (9 Minor / 4 Major). Location deck counts blanks separately (4 / 2 / 2). Escalation deadlines are Proposed (2 world days, 2 turns). Crisis cards are never drawn.
13. **Sample copy (mine, not in the design doc):** the effects of *Suspicious Package* and *Station Lockdown*, Official Statement's 2 PC, the 3 PC in *An Old Debt*, wage numbers, and the Meet Contact / Cultivate Contact subtitles. All sample wage and card copy is placeholder text.

## Art placeholders for 2D Game Artist Bot

| Screen | Asset | Size (px) |
|---|---|---|
| 01 | Board map art, 8x6 tiles | 768x576 |
| 01 | NPC portrait (Draskovic, in file) | 76x76 |
| 02 | Operative card portrait | 72x72 |
| 03 | City map board, 7 district tiles | 920x540, tiles about 300x180 |
| 04 | Event card illustration (Minor/Major) | 234x56 to 234x76 |
| 04 | Crisis illustration | 328x96 |
| 04 | Deck card backs, City and Transit | 88x120 |

Approved portraits from the existing build are reused and are not placeholders.

## Open questions for Jeff

Resolved by Jeff and applied: Heat 7 (warning only, Inquiry at 10), wages before mission budget with a chosen amount up to 12, cross-role cards allowed at a cost, hidden Resolve as a range with automatic Leverage, tokens and icons round. New or remaining:

1. **Cross-role cost:** is it "+1 PC" or "+1 risk step", or does the rule depend on the card (for example Covert cards cost risk, others cost PC)? Both are drawn as "rule TBC".
2. **PC to take along:** should the stepper default to 0, a suggested amount, or the maximum? It is drawn defaulting to 2 for the demo.
3. **Scrutinised effects:** with Heat 7 now a warning only, should the Alert +2 / PC −2/day effects start at 7 (as drawn) or at a later point?
4. **Wage numbers:** placeholders only. Please supply real wages, or ask for a range.
5. **Hidden detail:** the district Control and income, and the card file numbers, now live in popovers. Is that acceptable, or should Control stay visible on the map?
