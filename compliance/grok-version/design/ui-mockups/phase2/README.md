# Compliance, Phase 2 UI mock-ups (v4, string pass)

Static HTML mock-ups of the four new Phase 2 screens, in build order. Designed by UI Bot for Jeff Astor's game *Compliance* (Bootstrap 5.3, vanilla JS, 1980s bureaucratic satire).

Open `index.html` from disk. No server needed. Tooltips, popovers, accordions and the dropup are initialised in JS and work from `file://`.

**What changed in v3 (6 Dec 2026).** Jeff accepted the narrative and Board-game-designer proposals (`narrative/agreed-proposals-01.md`, all DECIDED) and the canon-note handoff (`narrative/canon-note-01-handoff.md`, 44 UI entries). This pass:
1. Public Order is a **bar** (high is good), District Unrest is **red round pips**; never the same widget.
2. Heat bands are **Quiet 0-3, Watched 4-7, Referred 8-9, Inquiry 10** (rules name Scrutinised, shown only in the tooltip). The Committee warning moved from Heat 7 to **Heat 8**.
3. Money labels: **PC**, **Remuneration** (Wage where space is tight), **Advance** (Interest is only the loan's +2 Heat), **Allocation** (daily income), **Levy** (the Watched / Referred daily PC charge).
4. Operatives: codes **HAL, KES, FEN**, **Squad A / B**; Dorian Halloway, Matthias Kessler, Livia Fennick; Paper hires **Irena Solt** then **Mira Voss**.
5. Hire screen: printed refusal lines and the override button; loadout shows the **off-role line** and its one-card cap; Carbon Copy, Smooth and Home Visit use the polished text; "Protective Custody" is now **Detain**.
6. Visible **city and location decks** (card back, count, tier mix). The world map is the painted **three-district** board (Dockside, Tenement Row, Civic Centre): the old seven-district mock is gone.
7. Event cards use the **artist's painted frames** (Minor, Major, Crisis); only title, art window, effect line and flavour are live text.
8. The m03 warehouse tray shows **loadout slots and an exhausted pile**, plus the site (location) deck, instead of draw and discard piles.

**What changed in v4 (6 Dec 2026).** Jeff approved the v3 revision and the five outstanding guesses (SOL / VOS codes; no refusals for KES, SOL or VOS; Referred effects Alert +2 and −2 PC/day, kept labelled as placeholders; an exhausted card leaves an empty outline in its slot; Protest escalates at Unrest 5). The approved wording pass (`narrative/ui-string-pass-01.md`) is applied across every phase 2 and m03 screen:

- **Attend Site** is the button (Deploy remains the rules verb). Tooltip: "Deploys the squad. Wages are paid. Uses the rest of the day."
- **File Directives →** replaces Lock Directives. The chip, when used, is Chosen, not Filed.
- **Directed assignment** replaces Forced deployment (banners, calendar, tooltips).
- **Close of day →** replaces End day (tooltip: Close of business.).
- **Sick Leave** replaces Recover.
- The warehouse phase label is **Directive**.
- The Watched (and Referred) income charge is labelled **Levy**. **Interest** is used only for the Directorate loan's +2 Heat.
- Meter label **PC** (tooltip: Political Capital). "PC wallet" is retired as a meter label.
- Alert band label is the full word **Suspicious** (range 2–3 lives in the tooltip). "Guard vision +1."
- Calendar: **Circular 41 announced.** Objectives drop the workshop word "placeholder".
- Event-card popovers that still show mock scaffolding say **Sample copy. Not for the file.**
- Developer **ART** captions are removed from the warehouse exhausted pile and site deck (the backs themselves remain labelled placeholders until the art arrives).

The v3 files are in `../_archive_v3/` (v2 in `../_archive_v2/`, v1 in `../_archive_v1/`). The earlier v2 pass: secondary detail in popovers, rounded corners, tone not borders, Jeff's five rule answers.

## Files

| File | What it shows |
|---|---|
| `index.html` | Links to the four screens with thumbnails. |
| `01-npc-info-panel.html` | **NPC info panel** docked beside a placeholder board. At a glance: portrait, name, Compliance, Resolve, Condition, Tags, Leverage, and four actions with the chance badge. Chance breakdowns, the Alert effects and the Resolve/Condition rules are in popovers. Basic actions are in a collapse. The primary bar files work with **File Directives →**. The phase label is **Directive**. Below: Unobserved and Observed side by side, Alert at 1, 3 and 5, and one accordion of notes. |
| `02-operative-loadout.html` | **Pre-mission screen.** Five hire cards (HAL, KES, FEN, SOL, VOS; hire two). Each shows code, role, Wage, the printed refusal line (HAL and FEN) and a Stats popover. An "Orders on file (preview)" switch (`?orders=standard / detain / sanitation`) fires a refusal: the card turns red, the deploy path is disabled with the printed line, and **Direct them to attend anyway. +2 PC.** appears (`?override=H` presets it). Loadout slots show name, use, risk and the **Off-role** line, with an `Off-role n / 1` cap chip. The wallet reads **wallet − Wage = left**, then a stepper (max 12). Advance button is live. |
| `03-world-map.html` | **World map.** Painted three-district board (Dockside, Tenement Row, Civic Centre), Unrest as red pips on each plate, Control pill. One Heat strip (Quiet / Watched / Referred / Inquiry). Side column: day and quota, **city deck pile** (back, count 13, 9 Minor / 4 Major), operatives (HAL, FEN, KES), selected district with Unrest pips and the **Public Order bar**. Squad A (HAL, FEN) at Dockside, Squad B (KES) at Tenement Row. Macro bar: Travel, **Attend Site**, Lie Low, a **More actions** dropup (including **Sick Leave**), and **Close of day →**. |
| `04-event-cards.html` | **Event cards.** Committee warning bar (Heat 8), two deck rows with the **visible decks** (card back, count, tier-mix chip, crisis triggers), painted Minor / Major / Crisis cards, the Petition to the Ministry escalation pair (Minor face, Major face at Unrest 5), the crisis cards (Committee of Inquiry, General Strike · Dockside) and the Surprise Inspection, Civic Centre choice dialog. More examples (Dock Strike Rumour, Heating Schedule Query, A Favour Outstanding, blank face) and the tier key are in accordions. |
| `phase2.css` | Shared stylesheet (tokens, radius variables, components, per-screen sections). |
| `screenshots/` | 1280x800 and full-page PNGs of every page, each with one open popover, plus extra states (see below). |

`../_src/` holds the Python generator (`p1.py` to `p4.py`, `index_page.py`, `m03.py`, helpers in `common.py` and `board3.py`) and the audit scripts (`shots5.py` for the v3 screenshots, `axe5.py` for contrast, `radius.py`; the older `shot*.py`, `axe*.py` are kept). The HTML is plain static markup, so edit it directly if you prefer; regenerate with `python3 p1.py` (and `p2` to `p4`, `index_page`) inside `_src`.

### Screenshots (v4, `screenshots/`, all 1280x800)

| File | State |
|---|---|
| `01-npc-info-panel-1280x800.png` | Present Directive chance popover open (hidden Resolve range). HAL, FEN, SOL on the board. |
| `01-npc-info-panel-observed-1280x800.png` | Observed panel with the breakdown and Basic actions expanded. |
| `02-operative-loadout-1280x800.png` | KES stat popover open. HAL + FEN hired: 11 − 9 = 2. |
| `02-operative-loadout-refusal-1280x800.png` | `?orders=detain`: HAL will not deploy, override button shown, Confirm disabled. |
| `02-operative-loadout-override-1280x800.png` | Override clicked: wallet gains a 2 PC line, Confirm enabled. |
| `02-operative-loadout-warning-state-1280x800.png` | KES + FEN on sanitation orders, FEN overridden: 11 − 12 = −1, "Cannot pay", Advance button. |
| `03-world-map-1280x800.png` | Heat 6 (Watched), painted three-district board, Squad A stack. |
| `03-world-map-more-actions-1280x800.png` | Dropup open. |
| `04-event-cards-1280x800.png` | Warning bar, visible city deck with the tier-mix popover open, painted card. |
| `04-event-cards-examples-expanded-1280x800.png` | "More examples" accordion expanded. |
| `m03/*` | See `m03/README.md`. |

### Dependencies and portability

- Bootstrap 5.3.3 CSS and JS come from jsDelivr. If the CDN is unreachable the page falls back to `../../grok-version/vendor/bootstrap/`. Popovers need the JS bundle.
- Popovers are created with `sanitize: false` and `container: 'body'`, and use `hover focus` triggers, so they open from the keyboard too. Disabled controls get a tooltip on a focusable wrapper.
- Portraits for the existing roles and NPCs reuse the approved art at `../../grok-version/assets/tokens/`. Keep the folder layout. Everything else is a placeholder.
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
| **Dropup** | 03 More actions | Sick Leave, Meet Contact, Gather Rumours and the specialist actions |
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
| Hire card | `.hire.is-sel / .is-off / .is-refused`, `.refuse`, `.refuse-fire`, `.btn-override` | Printed refusal line, disabled deploy, override button. |
| Loadout slot | `.slot.locked / .sig / .filled / .empty / .capped`, `.xr`, `.cap-chip` | `.xr` is the off-role line (printed only for a role card on another role). |
| Wallet | `.wallet(.is-neg)`, `.flow`, `.take`, `.stepper`, `.wl-msg.ok / .tight / .neg` | wallet − wages = left, then the PC taken (0 to 12, never above what is left). |
| District card | `.dist(.sel / .crisis)`, `.toks` | Placed by percentage over an SVG map; swap the SVG for the real art. |
| Macro bar | `.macro`, `.mb(.primary)`, Bootstrap `.dropup` | |
| Public Order / Unrest | `.pobar.lv0..lv5` (via `pobar()`), `.upips` (via `upips()`) | Bar for Public Order, red round pips for Unrest. |
| Visible deck | `.dpile` (`deckpile()`), `.back-city`, `.back-transit`, `.mixchip` | Back image, count badge, tier mix. |
| Painted event card | `.evp`, `.evp-card` (`.win`, `.fr.ev-frame-*`, `.cn`, `.rb .ef/.qt`), `.evp-meta` | Frame is an image; text sized in `cqw` so it scales with the card. |
| Event card (v2, retired) | `.evc.*` | Kept in `phase2.css` for the archive; no longer generated. |
| Decision dialog | Bootstrap `.modal.dlg` shown statically | Remove the `position: static` override to use it as a real modal. |

## Rules interpreted

Terms and numbers follow `narrative/agreed-proposals-01.md` (all DECIDED, 6 Dec 2026) first, then *Current Rules Summary - Update 1*.

1. **Alert** bands Calm 0–1 / Suspicious 2–3 / Alarmed 4–5, effects in the popover.
2. **Heat** bands Quiet 0–3 / Watched 4–7 / **Referred 8–9** / Inquiry 10 (rules name Scrutinised, tooltip only; Jeff picked Referred over In Review). The warning "The Committee is convening. Recent filings will be required." is at **Heat 8**, replacing the earlier Heat 7 warning. Referred's effect numbers (Alert +2, PC −2/day, no passive decay) are carried over from the old Scrutinised draft and marked as placeholders in the popover.
3. **Risk ladder** 95/85/65/45/25. Before Observe the chance is a range; Resolve Low/Med/High = −1/0/+1 rung; Leverage is automatic (−1 rung). Net shift capped at ±2.
4. **Slots.** 2 role defaults + 1 signature + open slots (2 for HAL, KES, SOL, VOS; 3 for FEN).
5. **Off-role cards (§3.5).** A role card on another role prints one of `Off-role: +1 risk step`, `+1 PC`, `as written`, `not authorised`. Signature and on-role cards print nothing. **At most one off-role card per operative** (the `Off-role n / 1` chip). Doc examples used: Radio Report on a non-Scout = as written; Forge Permit on a non-Paper = +1 PC; Countersign on a non-Paper = +1 risk step; Detain on a non-Enforcer = +1 PC; Administer Restorative Tonic = not authorised. Every other card's option is a placeholder and says so in its popover.
6. **Wallet.** Remuneration (Wage in tight cells) is paid first at deployment, then the player chooses how much of the rest to take (0-12). The Advance is "Advance against Future Cooperation": +2 PC, and its Heat cost is labelled **Interest** (+2 Heat). Allocation is the daily income. The Watched / Referred daily PC charge is labelled **Levy**.
7. **Placeholder wages** (agreed-proposals values): Halloway 4, Kessler 5, Fennick 5, Solt 4, Voss 4; wallet 11. HAL + FEN leaves 2; KES + FEN leaves 1; KES + FEN with a 2 PC override is −1.
8. **Operatives (§1.1).** HAL (Dorian Halloway, Liaison Officer (Special Duties), Talker, trait Smooth, signature Carbon Copy), KES (Matthias Kessler, Senior Visiting Officer, Enforcer, trait Long Standing = Visible Presence reaches 2 squares, signature Home Visit), FEN (Livia Fennick, Records Photographer, Scout, trait Sensible Shoes = +1 world MP, signature Back Channels). Dossier lines are shown in the stat popover. Paper hires: Irena Solt first (trait Spare Copy, signature As Minuted), Mira Voss second (Steady Hand, Second Original). Anton Skala is held for the Archivist and not shown.
9. **Refusals (§1.2).** Fennick: "Will not attend sanitation assignments." Halloway (fallback only): "Will not deploy where detention has been ordered." Shared line "Override, once per campaign: +2 PC." When a refusal fires the deploy path for that operative is disabled with the printed line and a second button "Direct them to attend anyway. +2 PC." appears. Standard operatives have none.
10. **Carbon Copy** (Exhaust, once per mission): "Play after a successful Talker card. A second NPC in the same room who shares a Tag receives the same effect, rolled one step better. If this roll fails, Alert +1." **Smooth:** "The first Talker card that fails each mission does not raise Alert." **Detain** is the single keyword and card name; "protective custody" appears only in flavour. **Home Visit:** polished text as in §2.1.
11. **World map.** Exactly **three districts**: Dockside, Tenement Row, Civic Centre. Ministry Heights, Central Station, Textile Quarter and Canal Estate are sites or informal names, not districts. Central Station is a Dockside site. Public Order at start = 5 − floor(Unrest / 2). Allocation +1 for a Cooperative district. Mock values: Dockside Unrest 3 Neutral, Tenement Row 2 Hostile, Civic Centre 0 Cooperative.
12. **Out** = hospital stay of 3 days.
13. **Visible decks (§3.3).** The back, the count and the tier mix are shown; never the order; a peek shows only the top card; Crisis cards stay off the pile and arrive by threshold with a warning bar. City deck 13 (9 Minor / 4 Major). Transit location deck 8 (4 Minor / 2 Major / 2 Blank). Warehouse 3 site deck 6 (3 Minor / 1 Major / 2 Blank, mock numbers).
14. **Events.** Districts are named: "Surprise Inspection, Civic Centre" (highest-Control district), "General Strike · Dockside" (curfew on adjacent districts, not on a site inside Dockside). *A Favour Outstanding* replaces *An Old Debt* (flavour "He said he would look in. He has not."; "Halloway owes a contact in Tenement Row."; Settle the favour (−3 PC) or "Halloway can't deploy on the next mission day", shown with "He is attending to a private matter"). District Protest cards use the polished text for Dock Strike Rumour, Heating Schedule Query and Petition to the Ministry, with the harsher Major riders at Unrest 5. Kessler's *Old Debts* is a different card and is not used here.
15. **Sample copy (mine, placeholder):** effects of Suspicious Package, Station Lockdown, Tea Ration Revised and the other drawn cards, Official Statement's 2 PC, wage numbers, the Meet Contact / Cultivate Contact subtitles, the escalation trigger of the Petition pair (flips at Unrest 5), per-card off-role options not listed in the doc, and card-effect lines shortened to fit the painted rules box.

## Painted frames: how to swap the art paths

The artist's frames, deck backs and blank faces are **draft paths** (`art-drafts/phase2/m04/cards/`). They will move when m04 is finalised. To swap, change only:
1. The **"ART PATHS (draft)"** block near the top of the v3 section of `phase2.css`: `.ev-frame-minor / .ev-frame-major / .ev-frame-crisis`, `.back-city`, `.back-transit`, `.face-blank-city`, `.face-blank-transit` (paths are relative to `phase2.css`).
2. `ART_DIR` and `CARD_ART` at the top of the painted-card section of `_src/p4.py` (event art window images), then run `python3 p4.py`.
The same classes are used by `03-world-map.html` and the m03 pages (city deck back). `card_frame_event_*.png` already carry the footer "DIRECTORATE OF HARMONIOUS OUTCOMES · EVENT BULLETIN" (reprinted 6 Dec 2026, 18:05 London time).

## Art placeholders for 2D Game Artist Bot (v3)

| Screen | Asset | Size (px) | Note |
|---|---|---|---|
| 01 | Board map art, 8x6 tiles | 768x576 | Placeholder board still |
| 01 | NPC portrait (Draskovic) | 76x76 | |
| 02 | Portraits and tokens for **Irena Solt** and **Mira Voss** | 720x960 and 256x256 | Placeholder rings with initials |
| 04 | Event art windows for every card except Suspicious Package, Station Lockdown, Committee of Inquiry | 440x330 | Tea Ration, Petition to the Ministry, General Strike, Surprise Inspection, Dock Strike Rumour, Heating Schedule Query, A Favour Outstanding, Defector, Clerk Takes Lunch, Queue Discipline |
| m03 | **Warehouse / site location deck back** | 500x700 | Labelled placeholder |
| m03 | **Action card back** (exhausted pile) | 500x700 | Labelled placeholder |
| m03 | Card art: Present Directive, Reassure the Queue, Offer Stipend, Call in a Favour, Radio Report | 440x330 | |
| m03 | `npc-guard-portrait.png` | 720x960 | Not shown in the default state |

Real art in use: board options A and B, the m04 frames, city and transit backs, blank city face, three event art images, operative and NPC tokens, m02 action frames.

## Remaining notes (v4)

Jeff approved, and these are no longer marked as guesses:

- Codes **SOL** and **VOS**.
- No refusal lines for KES, SOL or VOS ("No refusal on file").
- Referred effects **Alert +2** and **−2 PC/day**, still labelled as placeholders on the Heat popover (the numbers are approved to stay, the placeholder label stays).
- An exhausted card leaves an **empty outline** in its slot (the card sits in the exhausted pile until it returns).
- District Protest cards **escalate at Unrest 5**. The Location pair (Suspicious Package to Station Lockdown) keeps its turn-based flip.

Still marked as placeholder copy, not as guesses:

- Off-role options for cards the doc does not list.
- Wages, wallet, budget and warehouse objectives.
- The hire-screen orders preview (Standard / Detain ordered / Sanitation ordered) is a demonstration switch, not a mission table.
- Display names versus rules names: the UI shows the bucket display names (The Incident, Witnessed, Paper trail, Overstep) where it names buckets, while the doc's card text still uses the rules names (Overreach, Exposure). Home Visit and Petition to the Ministry therefore print Overstep and Witnessed.
