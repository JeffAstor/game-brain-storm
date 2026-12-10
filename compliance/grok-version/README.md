# Compliance — grok-version (Phase 1.1)

A top-down, tabletop-style bureaucratic strategy game. This folder is the **playable build**; the design lives in
`../Design/Compliance-Design-Document.md` and the earlier look-and-feel mock-ups in `../mockups/`.

Flow: Title → Mission select → Briefing → **Operative Selection** (wages, then a PC stepper) → Game → Result.
Missions: **m00** Test Notice and **m01** Form 14-B. On the squad screen the stepper defaults to the suggested budget (max 12). Raise it if you want more Political Capital in the mission. Wages are paid from the wallet first.
Phase 1 added: choosing the squad, tooltips on every stat and term, compliance shown on each NPC, and a result pop-up for every directive.
Phase 1.1 added: the approved character art, props (furniture you can use or that blocks the way), carried documents, an opposition that acts
(organiser, patrolling guard), and a redesigned test mission with **three routes to victory** (Persuasion, Documentation, Pressure).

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
Run the balance simulation (optional): `node tools/simulate.mjs 1000` for m00 (`design/sim-m00.txt`), or `node tools/simulate.mjs 40 m01-form-14b.json` (`design/sim-m01.txt`).

## Screens

1. **Title** — logo, *New Game*, *Load Game* (disabled for now; shows a "not yet available" toast).
2. **Mission select** — one card per mission listed in `missions/index.json` (name, description, difficulty, turn limit).
3. **Briefing** — objective, situation, the routes to victory (any one will do), available operatives, win and lose conditions, *Choose Squad*.
4. **Operative Selection** — one card per operative in the mission's pool: full-body figure, role, description, which route the operative is *Key to* / *Helps*, MP, vision, and every action with plain words, risk, % chance, PC cost and what success / failure typically does (actions the mission does not offer are greyed out), plus the actions *any operative* can take. *Select* / *Remove*; *Confirm Squad* lights up when the squad is full (and any required role is in it).
5. **Game** — header (PC, Public Order, time), board with fog of war, sidebar (phase, PC, Public Order, operatives and what they carry, *Objective · any one route* with ticked steps, people and their compliance, log), bottom bar (movement points / directives / phase button), `⋮` menu (rules, grid overlay, restart, abandon). Hover anything with a dotted underline or icon for a tooltip. Each NPC shows a compliance ring and %. During Resolution a pop-up card shows each directive's result (Success / Failure stamp and the changes); it moves on by itself after 2 s, or click / Enter. Props: stand next to a door, cabinet, desk, radio or notice board to target it like a person.
6. **Result** — *Directive Fulfilled* or *Directive Failed*, summary, the route won by, stats, *Retry* (same squad), *Change Squad*, *Return to Title*.

## How a turn works (from the design document)

Movement (4 MP, orthogonal, difficult terrain costs 2) → Directive (adjacent operatives pick one option or Pass; all lock together) → Resolution (Talker, Paper, Enforcer, Scout; risk-weighted result) → Opposition (the organiser talks the clerk down and stirs the residents; the guard walks his beat and watches). Win/lose is checked after Resolution; lose again after Opposition.

## Folder layout

```
index.html            page shell; loads Bootstrap (vendor/) and js/main.js
css/main.css          palette + mock-up styles + screen styles
js/main.js            router: title -> missionSelect -> briefing -> squad -> game -> result
js/screens/           one module per screen (title, missionSelect, briefing, squad, game, result)
js/game/              rules and state: NO DOM code here, so it is testable
    board.js            grid helpers: adjacency, costs, line of sight (optional extra blockers, e.g. doors)
    state.js            builds the state from a mission (targets, props, items, flags); seeded RNG; mission log
    rules.js            movement, doors, fog, directive menu, risk (supports, guard watch), resolution,
                        props/items effects, opposition actors, win/lose (anyOf / allOf routes)
    phases.js           the phase state machine
    seed.js             reads ?seed=
    squad.js            squad selection rules (toggle, required roles, build the mission's operatives)
    optionInfo.js       what an option does, in numbers, for the selection cards
js/ui/                views: board, sidebar/bottom bar, directive modal, modals, toasts, rules text,
                      tooltips.js (all tooltips/popovers), resolutionPopup.js (result cards)
data/glossary.json    ALL tooltip text (edit wording here)
data/props.json       props registry (generated by tools/build_props.py from assets/props/source/*.json)
missions/             index.json (list), options.json (shared directive options), one JSON per mission, SCHEMA.md
assets/img/           title background, map art (map-m00-office.jpg), old portraits, fog texture
assets/tokens/        approved round tokens: op-<role>.png (operatives), npc-<kind>.png (clerk, group, organiser, guard)
assets/figures/       approved full-body figures for the selection cards (<role>.jpg)
assets/props/         prop sprites used by missions (<id>.png) + source/ (the 4 original props JSON sheets)
assets/concepts/      original full-size concept art (kept as the source for tokens/ and figures/)
design/               build notes (notes.md), simulation results (sim-m00.txt)
tools/                simulate.mjs (scripted balance simulation), build_props.py (props registry),
                      art/ (map builder + floor textures, prop cut-out script; need Python + Pillow, numpy, scipy)
vendor/bootstrap/     Bootstrap 5.3.3 css + js (local copy)
tests/                node tests for the rules layer (rules, props, routes, opposition, squad, optionInfo, records, balance)
run.bat               Windows launcher
```

## Adding a mission

1. Copy `missions/m00-test-notice.json`, change `id`, `name`, the map, the `squad` pool (or a fixed `operatives` list), targets and conditions.
2. Add the file name to `missions/index.json`.
3. Reload. Full field reference: **`missions/SCHEMA.md`**.

Directive options live once in `missions/options.json`; each mission chooses which ones are available (`options.available`) and can patch them (`options.overrides`).

## Assets

`assets/img/title-bg.jpg` and the map art are AI-generated for this build (`map-m00-office.jpg` is composed from generated floor textures by a script; the older `map-m00.jpg` is kept but unused). `fog.jpg` and the old `*-token.jpg` portraits are downscaled copies of `../assets/shared/`.

The approved concept art (`assets/concepts/`, originals kept) is wired in through web-sized copies: `assets/tokens/` (256 px, transparent round cut) and `assets/figures/` (540×960). The mission JSON points at them (`roles.<role>.portrait` / `figure`, `targets[].portrait`).

Props come from `../assets/shared/props/` (four sheets, 40 props, each with a JSON description). The used ones are cut out to transparent 192 px PNGs in `assets/props/`. The game fields (blocking, interaction kind) are not in the source JSON; they are set in `tools/build_props.py` — see `missions/SCHEMA.md` → *data/props.json*.
