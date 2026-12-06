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
node tests/run.mjs
node tools/ladder-check.mjs
node tools/simulate.mjs --games 5 --campaign
node tools/unused-assets.mjs
node tools/play-ladder.mjs
```

`node tests/run.mjs` is the whole suite. `node tests/rules.test.mjs`, `node tests/live.test.mjs`, `node tests/narrative.test.mjs` and `node tests/redesign.test.mjs` each run on their own.

`play-ladder.mjs` needs Playwright on `NODE_PATH` and Chrome at `CHROME` (default `/usr/local/bin/google-chrome`). It writes `docs/screenshots/`. The first visit to each screen is the one that is saved.

`simulate.mjs --games N --campaign` plays the ladder through the same engine and prints a win rate for each mission.

## Mission walkthrough

New assignment opens The Quarterly Return.

1. Title. New assignment.
2. World map. Before m03, pick the two staff who work the prep days (Halloway and the new join are already selected). Only those two are on the board. Close of day spends a prep day. There is no allocation and no levy on that gap.
3. Staff Office. Before m03, before m04, and before m05. Recruits cost 2 PC. The petition is drawn here before m05 when Civic Centre Unrest is 3 or more. On the Major side (Unrest 5) the Heat is applied then. Otherwise it waits for the m05 debrief, and a successful Paper-class card waives it.
4. Mission map. The 920px painting and the node file for that mission. Pick a route, then Assign operatives.
5. Deploy. Wages first, then a budget from 5 up to what is left, and at most 12. Spending that budget to 0 is allowed. A penalty that takes PC to 0 or below loses.
6. Transition, then one location board. The switcher shows Alert and Opposition for every board that holds an operative. Travel spends that operative's turn.
7. Debrief. Success, partial, or failure, then the ledger. Return to the map, which stops at the Staff Office.
8. After m05, the chapter end: Commended, Reassigned, or Retired.

Dossier and the timer sheet are `?shot=dossier` and `?shot=timers`.

## How a session is organised

New assignment is the only campaign: one wallet for m01 through m05. Continue appears on the title when this browser already holds a save. The wallet starts at 20 and caps at 30. Unspent PC returns. Penalty PC does not. Heat and rank carry forward. The world map shows the mission as n of 5, and the day never passes its cap. Finishing the last mission writes Commended, Reassigned, or Retired.

## Missions

| Id | Name | What it is |
|---|---|---|
| `m01-form-14b` | Form 14-B | Tenement Row. Housing office, Block 7, the bread line. |
| `m02-wellness-inspection` | The Annual Wellness Inspection | Mill No. 4. Loom floor, canteen, kitchen, locker room. |
| `m03-warehouse-3` | Quarterly Reallocation of Optimism | Dockside. The Tally, Registry, Warehouse 3, the quay. Two prep days. |
| `m04-lost-property` | Lost Property | Central Station. Concourse, Lost Property, Platform 2, the stationmaster. |
| `m05-exit-interview` | Exit Interview | Civic Centre. Function room, bar, alley, Ash Row archive. |

## Layout

```
index.html              shell. Loads Bootstrap, css, js/main.js
run.bat                 Windows launcher
css/                    main.css, phase2.css, world.css
js/main.js              screen router. ?shot=<screen>&mission=<id> opens one screen
js/screens/             title, world, staff, missionMap, squad, transition, game, result, chapter, dossier, timers
js/game/                no DOM, imported by the tests
  board.js                grid, line of sight, edge walls
  state.js                mission JSON → state, seeded RNG
  rules.js                movement, directives, resolution, opposition
  phases.js               Movement → Directive → Resolution → Opposition
  mission.js              one board preparation, scripts, carry
  conditions.js           one win and loss check
  metrics.js              Heat, Levy, wages, budget, refusals (reads tuning.js)
  campaign.js             the ladder: wallet, day, districts, tally
  events.js               location deck and city deck
  loadout.js              two role cards, signature, two extras
  squad.js                who can be picked
  roster.js               joins from data/campaign.json
js/ui/                  board, sidebar, cards, NPC file, tooltips
js/data/tuning.js       the numbers: Heat bands, wages, Levy, off-role costs, events
data/                   campaign.json, campaigns.json, glossary, narrative, props
missions/               index.json, options.json, one JSON file per mission
assets/                 portraits, tokens, figures, boards, maps
tests/run.mjs           runs the whole suite. Each *.test.mjs also runs on its own
tools/simulate.mjs      bot play. --games N --campaign reports a win rate per mission
tools/ladder-check.mjs  wallet curve
tools/play-ladder.mjs   browser pass and screenshots
```

Numbers that change play live in `js/data/tuning.js`. Card titles and log lines live in `missions/options.json`. Tooltip sentences live in `data/glossary.json`.

## Adding a mission

1. Copy a mission JSON. Set `id`, the map, `squad` or `operatives`, targets, and win branches.
2. List the filename in `missions/index.json`.
3. Options come from `missions/options.json`. A mission only offers ids in `options.available`.
4. `node tests/rules.test.mjs` checks that the file loads, the layout is rectangular, and every option id exists.

Edge walls, when a mission has them, are `map.edges`: `{ c, r, side: "n"|"w", kind: "wall"|"window"|"door"|"post", state }`. The south edge of a cell is the north edge of the cell below. Missions without `edges` keep blocking cells.
