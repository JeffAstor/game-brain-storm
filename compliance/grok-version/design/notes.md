# Build notes — grok-version (Phases 0–1.1)

The authoritative design is `../../Design/Compliance-Design-Document.md` (this file sits in `compliance/grok-version/design/`).
This file records how Phase 0 maps to it and which choices are placeholders.

## Design document -> code

| Design doc | Where it is implemented |
|---|---|
| 1 Core rules: grid, 4 MP, orthogonal, difficult terrain 2, adjacency, line of sight | `js/game/board.js`, `rules.reachable()` |
| 1 Phases Movement -> Directive -> Resolution -> Opposition, win/lose after Resolution | `js/game/phases.js`, `rules.checkOutcome()` |
| 2 Roles and resolution order | `mission.roles`, `mission.rules.resolutionOrder`, `options.json` `role` |
| 3 Directive menu gates (role, adjacency, items, meters, information) | `rules.optionsFor()` |
| 3 Risk levels, one-step improvement from supports | `rules.supportsFor()`, `rules.effectiveRisk()`, `mission.rules.successChance` |
| 4 PC (paid on lock), Public Order levels, Visible Disturbance cost | `rules.lockDirective()`, `rules.changePO()`, `mission.scales` |
| 7 Fog of war: seen cells remembered | `rules.computeVision()`, `ui/boardView.renderFog()` |
| 8 UI layout | ported from the interactive mock-up (`css/main.css`, `screens/game.js`) |

## Placeholders / assumptions

* Success chances (Low 85%, Moderate 65%, High 45%) are not in the design doc.
* Compliance gains, failure effects and the starting compliance (50%) of the test mission are tuned for a roughly 70% win rate with a sensible strategy (Talker stipend each turn, Scout observation on turn 1).
* Mission JSON is the source of names and scales (PC name/limits, Public Order level names, compliance max). Operative ids are free text; A1 Talker, B2 Scout, C3 Paper, D4 Enforcer is the convention.
* `known: true` targets are drawn even in fog; the doc's fog rule would otherwise hide the clerk at the start.
* Opposition is a stub that only logs "no activity".
* The mock-up's placeholder operative timers and readiness percentages were left out (the doc does not define them).

## Assets

| File | Source |
|---|---|
| `assets/img/title-bg.jpg` | Generated (dark top-down 1980s city under fog), 1600x900. |
| `assets/img/map-m00.jpg` | Generated top-down city blocks, then re-composed so the street strips fill whole grid cells (exact 128 px cells, 1280x1152). No labels; names are HTML overlays. |
| `assets/img/*-token.jpg` | Copied from `../assets/shared/`, downscaled to 256 px. |
| `assets/img/fog.jpg` | Copied from `../assets/shared/fog-overlay.jpg`, downscaled to 640 px. |
| `vendor/bootstrap/*` | Bootstrap 5.3.3 (MIT) from jsDelivr. |

## Testing

* `node tests/rules.test.mjs` — rules layer (movement costs, adjacency, option gating, PC payment, seeding, risk weights, win/lose, Public Order disturbance, fog).
* Manual/automated click-through: title -> select -> briefing -> game (move, directive, lock, resolve, three turns) -> result, plus Retry, Abandon and Load Game toast.

## Phase 1

| Change | Where |
|---|---|
| Operative Selection screen (between Briefing and Game) | `js/screens/squad.js`, rules in `js/game/squad.js`, mission `squad` block |
| Action list on selection cards (plain words, risk, %, PC, typical effects) | `js/game/optionInfo.js`, `plain` field in `options.json` |
| Tooltips / popovers for every stat and term | `js/ui/tooltips.js`, text in `data/glossary.json` (48 entries) |
| Compliance ring + % on each NPC, steps up as result cards play | `js/ui/boardView.js` (`renderTokens`, `flashTarget`), `view.compShown` in `screens/game.js` |
| Result pop-up per directive (stamp 500 ms, deltas, auto-advance) | `js/ui/resolutionPopup.js`; `rules.resolveAll()` now returns outcome records (`s.lastResolution`) |
| Concept art (approval pending, not wired in) | `assets/concepts/` |

Decisions / placeholders:

* m00 pool = all four roles (A1 Talker, B2 Scout, C3 Paper, D4 Enforcer), squad of 2, **Talker required**. Simulation (1000 seeds, simple bot) showed squads without a Talker cannot win m00: only one operative reaches the clerk per turn and non-Talker options add too little compliance. With a Talker: A1+B2 ~70%, A1+C3 ~81%, A1+D4 ~81%. Set `squad.required` to `[]` to allow any pair.
* All 16 signature options are listed per role; options that cannot be used in m00 (no lock, no organiser, etc.) are shown greyed with *Not usable in this mission*. `e_cite` is overridden to also work on the clerk, and `p_log` on the clerk, so Paper and Enforcer have something to do in m00. Lethal force (`e_lethal`) is not offered.
* Pop-up hold time is 1.8 s per card (`HOLD_MS` in `resolutionPopup.js`); click / Enter / Space / Esc skips. The stamp animation is 500 ms (starts 200 ms after the card). The Mission Log still records everything.
* Selection cards show the existing portrait over a silhouette labelled *Placeholder art · concept awaiting approval* until `roles.<role>.figure` is set.

## Testing (Phase 1)

* `node tests/rules.test.mjs` — 23 tests, adds squad toggling / required roles / buildMission, optionInfo numbers, outcome records and their order.
* Headless click-through: squad selection (full / required-role refusals, deselect), tooltips on header / Public Order rows / board legend / NPC / modal, NPC ring stepping 50 → 75 → 100 during the pop-ups, mid-stamp screenshot, win, Retry with same squad, Enforcer+Talker squad. No console errors.

## Phase 1.1

| Change | Where |
|---|---|
| Approved art wired in: operative tokens (board, sidebar, pop-up, briefing, slots), full-body figures on selection cards, NPC tokens | `assets/tokens/`, `assets/figures/`, mission `roles` / `targets[].portrait`, `boardView.js`, `sidebar.js` |
| Pop-up hold 2 s | `HOLD_MS = 2000` in `js/ui/resolutionPopup.js` |
| Actions a mission does not offer stay greyed on the selection cards | unchanged (`squad.js`) |
| Props: 4 sheets extracted in place (zips kept), registry, sprites | `tools/build_props.py` → `data/props.json`; `assets/props/` |
| Props in the rules: blocking, doors (locked / closed / open), interactable props as directive targets, carried items | `state.js` (`props`, `items`, `propBlocksMove/Sight`), `rules.js` (`targetsFor`, `optionsFor`, `resolveOne`) |
| Opposition actors: undermine, agitate, patrol, watch; `quietAt`; lose check after Opposition | `rules.js` (`runOppositionActors`, `watchersOf`), `phases.js` |
| Win routes: `anyOf` / `allOf` / `flag` / `targetRemoved` / `propState` / `itemCarried`; result shows the route | `rules.js` (`conditionMet`, `checkOutcome`), `result.js` |
| New options: ask for the key, amend register, force door, transmit order, pick lock, search, read notice | `missions/options.json` |
| Routes card in sidebar, route hints on briefing, Key to / Helps chips on selection cards | `sidebar.js` (`renderRoutes`), `briefing.js`, `squad.js`; mission `briefing.routes` |
| m00 redesign (11×8 office, 4 turns, squad of 2, no required role) | `missions/m00-test-notice.json`, `assets/img/map-m00-office.jpg` (`map-src/build_map.py` on the build box) |
| Balance simulation | `tools/simulate.mjs`, results `design/sim-m00.txt` |
| Tooltip fade disabled (Bootstrap threw when a tip was disposed mid-fade) | `js/ui/tooltips.js` |

Decisions / placeholders:

* Squad of **2**, no required role: every pair has a different set of routes (Talker → Persuasion, Paper → Documentation, Enforcer → Pressure; the Scout helps all three). With 3 every squad could take every route and the choice would matter less.
* Props JSON has no game fields: `interact`, `blocksMove`, `blocksSight`, `layer`, `defaultState` are inferred (table in `build_props.py`).
* A document is *in hand* for its carrier and any operative standing next to them; there is no explicit hand-over action.
* The guard only makes covert work riskier; he does not arrest or raise the alarm.
* Simulation numbers come from a simple scripted bot per route, not a human; real players should do somewhat better.

## Testing (Phase 1.1)

* `node tests/rules.test.mjs` — 45 tests: data and registry, art files, doors and sight, props as targets, cabinet / carry / amend, documentation and pressure wins, roster intel, guard watch, void and refund, opposition behaviours, any-of / all-of, routes card steps, glossary coverage, trace replay, balance (150 games).
* `node tools/simulate.mjs 1000` — table in `design/sim-m00.txt`.
* Headless Chrome: one full game per route, replayed through the UI from simulator traces (seeds 2 / 1 / 2), screenshots `p11-*.png`; no console errors.
