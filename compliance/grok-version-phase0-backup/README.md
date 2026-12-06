# Compliance — grok-version (Phase 0)

A top-down, tabletop-style bureaucratic strategy game. This folder is the **playable build**; the design lives in
`../Design/Compliance-Design-Document.md` and the earlier look-and-feel mock-ups in `../mockups/`.

Phase 0 is the smallest complete game: Title → Mission select → Briefing → Game → Result, with one test mission.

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
3. **Briefing** — objective, situation, operatives, win and lose conditions, *Begin*.
4. **Game** — the mock-up layout: header (PC, Public Order, time), board with fog of war, sidebar (phase, PC, Public Order, operatives, targets, log), bottom bar (movement points / directives / phase button), `⋮` menu (rules, grid overlay, restart, abandon).
5. **Result** — *Directive Fulfilled* or *Directive Failed*, summary, stats, *Retry*, *Return to Title*.

## How a turn works (from the design document)

Movement (4 MP, orthogonal, difficult terrain costs 2) → Directive (adjacent operatives pick one option or Pass; all lock together) → Resolution (Talker, Paper, Enforcer, Scout; risk-weighted result) → Opposition (none in Phase 0). Win/lose is checked after Resolution.

## Folder layout

```
index.html            page shell; loads Bootstrap (vendor/) and js/main.js
css/main.css          palette + mock-up styles + screen styles
js/main.js            router: title -> missionSelect -> briefing -> game -> result
js/screens/           one module per screen (title, missionSelect, briefing, game, result)
js/game/              rules and state: NO DOM code here, so it is testable
    board.js            grid helpers: adjacency, costs, line of sight
    state.js            builds the state from a mission; seeded RNG; mission log
    rules.js            movement, fog, directive menu, risk, meters, resolution, win/lose
    phases.js           the phase state machine
    seed.js             reads ?seed=
js/ui/                views: board, sidebar/bottom bar, directive modal, modals, toasts, rules text
missions/             index.json (list), options.json (shared directive options), one JSON per mission, SCHEMA.md
assets/img/           title background, map art, operative portraits, fog texture
design/               build notes for this version (notes.md)
vendor/bootstrap/     Bootstrap 5.3.3 css + js (local copy)
tests/                node test for the rules layer
run.bat               Windows launcher
```

## Adding a mission

1. Copy `missions/m00-test-notice.json`, change `id`, `name`, the map, operatives, targets and conditions.
2. Add the file name to `missions/index.json`.
3. Reload. Full field reference: **`missions/SCHEMA.md`**.

Directive options live once in `missions/options.json`; each mission chooses which ones are available (`options.available`) and can patch them (`options.overrides`).

## Assets

`assets/img/title-bg.jpg` and `assets/img/map-m00.jpg` are AI-generated for this build. Operative portraits (`*-token.jpg`) and `fog.jpg` are downscaled copies of `../assets/shared/`. See `design/notes.md`.
