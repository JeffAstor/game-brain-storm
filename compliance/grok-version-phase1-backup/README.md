# Compliance — grok-version (Phase 1)

A top-down, tabletop-style bureaucratic strategy game. This folder is the **playable build**; the design lives in
`../Design/Compliance-Design-Document.md` and the earlier look-and-feel mock-ups in `../mockups/`.

Flow: Title → Mission select → Briefing → **Operative Selection** → Game → Result, with one test mission.
Phase 1 added: choosing the squad, tooltips on every stat and term, compliance shown on each NPC, and a result pop-up for every directive.

## Run it

The game loads JSON files, so it must be served over http (opening `index.html` by double-click will not work).

* **Windows:** double-click **`run.bat`**. It starts `python -m http.server 8000` and opens <http://localhost:8000>.
* **Anywhere:** `python -m http.server 8000` in this folder, then open <http://localhost:8000>.

Requirements: Python 3 (any recent version) and a modern browser. No npm, no build step, no internet (Bootstrap 5.3.3 is vendored in `vendor/`).

Handy URL options:

| URL | Effect |
|---|---|
| `http://localhost:8000/?seed=123` | Repeatable random results (same seed + same choices = same outcome). The seed is shown in the Mission Log and on the result screen. |

Run the rules tests (optional, needs node 18+): `node tests/rules.test.mjs`

## Screens

1. **Title** — logo, *New Game*, *Load Game* (disabled for now; shows a "not yet available" toast).
2. **Mission select** — one card per mission listed in `missions/index.json` (name, description, difficulty, turn limit).
3. **Briefing** — objective, situation, available operatives, win and lose conditions, *Choose Squad*.
4. **Operative Selection** — one card per operative in the mission's pool: full-body figure (placeholder until the concept art is approved), role, description, MP, vision, and every action with plain words, risk, % chance, PC cost and what success / failure typically does. *Select* / *Remove*; *Confirm Squad* lights up when the squad is full (and any required role is in it).
5. **Game** — header (PC, Public Order, time), board with fog of war, sidebar (phase, PC, Public Order, operatives, targets, log), bottom bar (movement points / directives / phase button), `⋮` menu (rules, grid overlay, restart, abandon). Hover anything with a dotted underline or icon for a tooltip. Each NPC shows a compliance ring and %. During Resolution a pop-up card shows each directive's result (Success / Failure stamp and the changes); it moves on by itself after ~1.8 s, or click / Enter.
6. **Result** — *Directive Fulfilled* or *Directive Failed*, summary, stats, *Retry* (same squad), *Change Squad*, *Return to Title*.

## How a turn works (from the design document)

Movement (4 MP, orthogonal, difficult terrain costs 2) → Directive (adjacent operatives pick one option or Pass; all lock together) → Resolution (Talker, Paper, Enforcer, Scout; risk-weighted result) → Opposition (none in Phase 0). Win/lose is checked after Resolution.

## Folder layout

```
index.html            page shell; loads Bootstrap (vendor/) and js/main.js
css/main.css          palette + mock-up styles + screen styles
js/main.js            router: title -> missionSelect -> briefing -> squad -> game -> result
js/screens/           one module per screen (title, missionSelect, briefing, squad, game, result)
js/game/              rules and state: NO DOM code here, so it is testable
    board.js            grid helpers: adjacency, costs, line of sight
    state.js            builds the state from a mission; seeded RNG; mission log
    rules.js            movement, fog, directive menu, risk, meters, resolution, win/lose
    phases.js           the phase state machine
    seed.js             reads ?seed=
    squad.js            squad selection rules (toggle, required roles, build the mission's operatives)
    optionInfo.js       what an option does, in numbers, for the selection cards
js/ui/                views: board, sidebar/bottom bar, directive modal, modals, toasts, rules text,
                      tooltips.js (all tooltips/popovers), resolutionPopup.js (result cards)
data/glossary.json    ALL tooltip text (edit wording here)
missions/             index.json (list), options.json (shared directive options), one JSON per mission, SCHEMA.md
assets/img/           title background, map art, operative portraits, fog texture
assets/concepts/      Phase 1 concept art (new icons + full-body figures) AWAITING APPROVAL; not used by the game yet
design/               build notes for this version (notes.md)
vendor/bootstrap/     Bootstrap 5.3.3 css + js (local copy)
tests/                node tests for the rules layer (rules, squad, optionInfo, outcome records)
run.bat               Windows launcher
```

## Adding a mission

1. Copy `missions/m00-test-notice.json`, change `id`, `name`, the map, the `squad` pool (or a fixed `operatives` list), targets and conditions.
2. Add the file name to `missions/index.json`.
3. Reload. Full field reference: **`missions/SCHEMA.md`**.

Directive options live once in `missions/options.json`; each mission chooses which ones are available (`options.available`) and can patch them (`options.overrides`).

## Assets

`assets/img/title-bg.jpg` and `assets/img/map-m00.jpg` are AI-generated for this build. Operative portraits (`*-token.jpg`) and `fog.jpg` are downscaled copies of `../assets/shared/`. See `design/notes.md`.

`assets/concepts/` holds proposed replacements (4 operative tokens, 4 NPC tokens, 4 full-body characters, and contact sheets `sheet-*.png`). Nothing in the game points at them until they are approved; then set `roles.<role>.figure` / `portrait` in the mission JSON.
