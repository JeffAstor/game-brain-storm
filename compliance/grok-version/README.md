# Compliance

Playable build of Jeff Astor's tabletop game. The design document is `../Design/Compliance-Design-Document.md`. Where that document disagrees with itself, **Current Rules Summary — Update 2** wins. Player-facing wording is in `../Design/ui-string-pass-01.md` and `data/glossary.json`.

No build step. Rules are plain ES modules, so Node can import them for tests.

## Art status: pending approval

The redesign art on this branch is not signed off. Open questions from the art review:

1. Nyland's token and portrait still have a thin pencil moustache, close to Halloway's. Canon does not describe his face. It can be removed, with the moustache version kept aside, or left as the approved smuggler art.
2. The bartender is now a man, Oskar Fehr. The earlier m05 draft was a woman.
3. Pohl's moustache was removed. The moustache versions are `npc-pohl-portrait_v1_moustache.png` and `npc-pohl_v1_moustache.png` in the art drafts, not in this build.
4. The 1840×1080 mission maps are soft upscales. The route picker uses the crisp 920×540 copies. A later regenerate would be needed if the large maps must be sharp at full size.

## Run

From this folder:

```
python -m http.server 8000
```

Open http://localhost:8000. On Windows, `run.bat` does the same thing and opens the browser.

The page loads JSON, so it has to be served. Opening `index.html` as a file will not work. Python 3 and a current browser are enough. Bootstrap 5.3.3 is in `vendor/`.

| URL | What it does |
|---|---|
| `http://localhost:8000/?seed=123` | Same seed and the same choices give the same rolls. The seed is on the result screen. |

## Test

```
node tests/rules.test.mjs
node tools/simulate.mjs 20 missions/m01-form-14b.json
node tools/simulate.mjs 10 m03-warehouse-3.json
node tools/simulate.mjs 1 campaign
```

`campaign` plays Warehouse 3, Lost Property, and the Exit Interview on one save and prints the chapter ending.

## How a session is organised

**Single assignments** (m01, m02) start from Select assignment. They use the standalone wallet.

**The chapter** is the card **Reallocation of Optimism**. It is one save (`js/game/campaign.js`) for three site missions:

1. Travel to Dockside and attend **Warehouse 3** (m03).
2. Attend **Central Station** (m04) once the warehouse is done. Walls and doors there sit on cell edges.
3. Travel to Civic Centre and attend the **Exit Interview** (m05).

Each Attend Site pays wages, then you choose the mission budget (max 12). Unspent PC returns. Penalty PC does not. Heat, operative condition, and exhausted cards come back onto the save. Detentions and poison file consequence cards, which are waiting at the club. Finishing m05 writes the chapter ending: Commended, Reassigned, or Retired.

Close of day pays district Allocation minus the Heat **Levy**, draws one city card, and steps the clock. Day 4 will not close until Warehouse 3 has been attended. Interest is only the Directorate loan's +2 Heat.

## Missions

| Id | Name | What it is |
|---|---|---|
| `m01-form-14b` | Form 14-B | Tenement Row. Three locations. The ladder starts here. |
| `m01-form-14b` | Form 14-B | Housing office, Tenement Row. Resolve, Leverage, Alert. |
| `m02-wellness-inspection` | The Annual Wellness Inspection | Mill canteen. Loadout, Carbon Copy, Detain, Poison. |
| `m03-warehouse-3` | Warehouse 3 | Dockside. First chapter site. |
| `m04-lost-property` | Lost Property | Central Station, 12×9, edge walls, location deck. |
| `m05-exit-interview` | Exit Interview | Staff club. Old Debts, consequence cards, chapter ending. |

## Layout

```
index.html              shell. Loads Bootstrap, css, js/main.js
run.bat                 Windows launcher
css/                    main.css, phase2.css, world.css
js/main.js              screen router
js/screens/             title, missionSelect, briefing, squad, loadout, world, game, result
js/game/                no DOM, imported by the tests
  board.js                grid, line of sight, edge walls
  state.js                mission JSON → state, seeded RNG
  rules.js                movement, directives, resolution, opposition
  phases.js               Movement → Directive → Resolution → Opposition
  metrics.js              Heat, Levy, wages, budget, refusals (reads tuning.js)
  campaign.js             the m03–m05 save
  events.js               location deck and city deck
  loadout.js              two role cards, signature, two extras
  squad.js                who can be picked
js/ui/                  board, sidebar, cards, NPC file, tooltips
js/data/tuning.js       the numbers: Heat bands, wages, Levy, off-role costs, events
data/glossary.json      tooltip text
data/props.json         prop registry
missions/               index.json, options.json, one JSON file per mission
assets/                 approved art, plus draft m04/m05 art called out in design/m04-drafts/DRAFTS.md
design/                 mission proposal, sim logs, mockups, draft notes
tests/rules.test.mjs    node test suite
tools/simulate.mjs      scripted play of one mission, or `campaign`
```

Numbers that change play live in `js/data/tuning.js`. Card titles and log lines live in `missions/options.json`. Tooltip sentences live in `data/glossary.json`.

## Adding a mission

1. Copy a mission JSON. Set `id`, the map, `squad` or `operatives`, targets, and win branches.
2. List the filename in `missions/index.json`.
3. Options come from `missions/options.json`. A mission only offers ids in `options.available`.
4. `node tests/rules.test.mjs` checks that the file loads, the layout is rectangular, and every option id exists.

Edge walls, when a mission has them, are `map.edges`: `{ c, r, side: "n"|"w", kind: "wall"|"window"|"door"|"post", state }`. The south edge of a cell is the north edge of the cell below. Missions without `edges` keep blocking cells.
