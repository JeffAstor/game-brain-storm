# Build notes — grok-version, Phase 0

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
