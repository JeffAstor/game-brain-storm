# Mission format

One engine reads this data. Nothing in the engine may branch on a mission id. The live missions are `missions/m01-form-14b.json` through `m05-exit-interview.json`, written from Board-game-designer's proposal (`compliance/Design/mission-data-proposal/`). The ladder roster is `data/campaign.json`.

## Mapping from the proposal

The proposal JSON is kept. Where a name differs from an earlier note, this is the live name.

| Proposal | Live field | Note |
|---|---|---|
| `economy.fee.success` | `economy.fee.success` | The engine also accepts `win`. Same number: 6. |
| `partial[]` | `partial[]` | This is `economy.partialWhen`. Checked after a win and before a loss. |
| `roster.start` | `roster.start` | The earlier note called this `startingStaff`. |
| `roster.joins` | `roster.joins` | Scheduled joins. Fee 0. The cost of an extra recruit is `tuning.rosterRules.recruitFee` (2). |
| `squad.pool: "roster"` | same | A filter on the campaign roster, not a fixed list. |
| `to: "exit"` | same as `to: "out"` | The mission exit. No return link. |
| `campaign.heatStart` | same | `{ atLeast: 8 }` on m04. |
| `squad.detentionOrdered`, `squad.sanitation` | same | Refusal triggers. Halloway in m02, Fennick in m05. |
| `startFrom` | same | A flat flag lookup. The first true branch sets the starting compliance. |

Decisions on the proposal's format questions:

1. One file per mission. Locations sit inside it.
2. Travel is per operative. It spends that operative's whole turn, and they are in transit for `exits[].turns`. The rest of the squad stays put.
3. `when` is a condition. One evaluator, `js/game/conditions.js`.
4. The roster lives in `data/campaign.json`.
5. `startFrom` is a flat flag lookup.
6. New props are in `data/props.json`. `p_forge` and `as_minuted` are in `missions/options.json`.
7. Each location keeps `alert.start`. Opposition acts on every board an operative occupies. An empty board does not act, apart from NPC schedules and `allLocations` scripts. The screen shows one board, with a switcher for the boards that hold operatives. The clock is `clock.minutesPerTurn`. Do not write `minutesPerPhase`.

Numbers that the proposal repeats (wallet 20, cap 30, fees, loan, recruit fee 2, cap 7, ranks at 3 and 5, Heat 7 / 8) live in `js/data/tuning.js`. The campaign file lists who joins and when. m00 is not on the ladder. Its dossier line is the narrative hook T2.

## Narrative

Prose is not in the mission files. `data/narrative.json` is the only copy. The engine joins it by id at load (`js/game/narrative.js`). No mission, location or roster id was renamed for the text.

| Roster id | Display code | Name |
|---|---|---|
| `SAR` (`replaces` `STD-P`) | SAR | Edith Sarne, Records, Paper |
| `TAM` (`replaces` `STD-S`) | TAM | Josef Tamm, Intel, Scout |
| `WEL` (`replaces` `STD-E`) | WEL | Konrad Weil, Security, Enforcer |

The roster id is SAR, TAM or WEL. `replaces` is the old id the narrative file still uses, so the overlay merges. The code is the same three letters. `lines.assign` is the Choose Squad line. `lines.success` and `lines.failure` are the debrief lines. `trait` on those three officers is flavour only, joined from the same file. A text hook is a condition, a line, and a fallback, evaluated by `conditions.js`. `operativeDeployed(id)` and `operativeOnRoster(id)` are the two squad predicates. If that condition is false, the hook shows no line.

Five short flag names in the hook file are the namespaced flags in `data/flag-map.json`:

| Hook key | Flag in the mission files |
|---|---|
| `crate17` | `m03.crate17` |
| `dossierRead` | `m04.dossierRead` |
| `copyToAnnex` | `m05.copyToAnnex` |

`speechGiven` and `lenzCalled` stay bare. They are mission-only. `campaign.deskOrder` is the Desk's job order. `directedFallback` and `records.deploy.directed` still mean a Directed assignment. `textConditions` `deployed:HAL` and `rosterIncludes:HAL` are display-only and map onto `operativeDeployed` and `operativeOnRoster`.

The Ash Row archive board is `assets/boards/ash-row-archive.jpg`. m05 `ash_row_archive` uses it. It is not stored under an m00 name.

One engine reads this data. Nothing in the engine may branch on a mission id. Adding a mission means adding a mission file and a row in `data/campaign.json` `order`.

There are three boards, nested:

1. **Campaign world map.** Three districts (Dockside, Tenement Row, Civic Centre). Each district has sites. Attend Site leaves the world map and opens that site's mission.
2. **Mission map.** An overview of one site: the rooms and buildings, and how you move between them.
3. **Location board.** One tile grid. NPCs, props, edge walls and doors live here. Play is the usual turn (Movement, Directive, Resolution, Opposition) on the location you are in.

Leaving a location uses an exit on that board or a link on the mission map. Finishing the mission returns to the world map. Wallet, Heat, Unrest, Control, condition, exhausted cards and consequence cards come back with the squad.

Files:

| File | What it is |
|---|---|
| `docs/mission.schema.json` | JSON Schema (draft 2020-12). A file is either a chapter or a mission. |
| `docs/examples/example-mission.json` | One complete sample mission. Not a real assignment. |
| `docs/examples/example-chapter.json` | The world-map wrapper that points at that mission. |
| `data/chapter.json` | The live chapter, once the engine loads it. Not part of this note. |
| `missions/*.json` | Live missions. Sample content until the rewrite lands. |
| `missions/options.json` | Shared card catalogue. Missions name cards by id. |

Cells are `[column, row]`, zero based. Column 0 is the west edge of the board. Row 0 is the north edge. The UI may label them A1, B2, and so on.

---

## Chapter (world map)

A chapter file is the campaign. `example-chapter.json` is the annotated shape. Fields:

| Field | Meaning |
|---|---|
| `schema` | `1`. |
| `id`, `name` | Save id and the name on the map. |
| `days` | Length of the chapter clock. |
| `startDistrict` | Where the squad starts. Must be a district id. |
| `opening` | One log line on day 1. |
| `goal` | The sentence under the clock. |
| `squad` | Hire ids from `js/data/tuning.js` `roster` (`halloway`, `kessler`, `fennick`, `solt`, `voss`). Wages are the tuning wages, not a number in the mission. |
| `districts` | `{ id, name, file, unrest, control }`. Control is `Hostile`, `Neutral`, `Cooperative`, or `Compliant`. Exactly the three districts unless the chapter data says otherwise. |
| `sites` | See below. |
| `schedule` | Dated events on the world map (a strike rumour, a circular). |
| `directed` | `{ day, site }`. On that day, Close of day stays shut until that site has been attended, and travel is limited to its district. |
| `alertRules` | `{ flag, district, amount }`. If the flag is set, the next mission in that district starts with that much extra Alert. |

### Site entry

A site is a door on the world map. It is not a location board.

| Field | Meaning |
|---|---|
| `id` | Stable id used by `after` and `directed`. |
| `name` | Name on the map and the Attend Site line. |
| `district` | District id. |
| `mission` | Mission `id`. The file is `missions/<id>.json` unless `file` is set. |
| `after` | Site ids that must already be done. Omit it and the site is open on day 1. |
| `endsChapter` | `true` on the last site. Returning from it writes Commended, Reassigned, or Retired. |
| `receivesConsequences` | `true` if consequence cards already on the save are added to this mission's location deck. |

Wages are paid from the campaign wallet when the squad attends, using the tuning table. The mission does not repeat those wages. It may add an `economy.entryCost` on top.

### World-map schedule

| Field | Meaning |
|---|---|
| `id` | Fires once. |
| `day` | The morning this becomes true (after Close of day advances the clock). |
| `unlessFlag` | Flag names. If any is already set, the event does not change meters. `elseLog` is used instead. |
| `unrest` | `{ districtId: delta }`. |
| `setFlag` | Flag set when the event is not held off. |
| `log`, `elseLog` | Calendar lines. |

---

## Mission file

Top level of `example-mission.json`:

| Field | Meaning |
|---|---|
| `schema` | `1`. |
| `id`, `name`, `classification`, `difficulty`, `description` | Identity and the one-line description. |
| `turnLimit` | Turns on the location boards before `turnsExhausted`. |
| `economy` | Entry cost and route payouts. See below. |
| `squad` or `operatives` | Who can attend. Same shape as today: a pool and a size, or a fixed list. |
| `roles` | Portrait, figure, title, and description per role id. |
| `briefing` | `location`, `objective`, `text[]`, `notes[]`, `routes[]`. |
| `clock` | `day`, `start` (`HH:MM`), `minutesPerPhase`. |
| `scales` | `pc`, `publicOrder`, `compliance`. |
| `rules` | `movementPoints`, `resolutionOrder`, `successChance`, `allowOffRole`, `resources`. |
| `loadout` | `{ extraSlots }` when the site uses the card case. Omit it for a fixed menu. |
| `alert`, `heat` | Starting Alert, and the Heat this mission assumes when it is not launched from a chapter. A chapter launch uses the save's Heat instead. |
| `missionMap` | The overview. |
| `connections` | Links that are not a shared door (a courtyard, a staircase, a short walk). |
| `locations` | The boards. |
| `npcs` | People. Each has a `location`. |
| `props`, `items` | Fittings and documents. Each prop has a `location`. |
| `flags` | Starting flags. |
| `options` | `{ available: [card ids], overrides }`. Cards live in `missions/options.json`. |
| `objectives` | The sidebar list. Each step has a `check`. |
| `win`, `lose`, `results` | End of the mission. |
| `script` | Timed and triggered events. |
| `consequences` | Cards filed onto the campaign save when a `when` clause is true at debrief. |
| `personal` | Named-operative exceptions that are still data. `{ "kesslerIvo": true }` means Old Debts can fire if that hire is sent against the npc `ivo`. The engine knows the hire's rule. The mission only names the npc. |
| `fog` | `{ enabled, initiallyExplored: "visible" or "all" }`. Per location, when you enter it. |
| `crisis` | `true` if Heat at the Inquiry band can open a countdown. The countdown length is tuning, not a mission number. |

`detentionOrdered` and `sanitation` stay as mission booleans. They are the refusal checks for Halloway and Fennick. They are data, not a mission-id test.

---

## Mission map

```json
"missionMap": {
  "image": "assets/map/example-annex-overview.png",
  "width": 1280,
  "height": 800,
  "places": [
    { "id": "hall", "name": "Waiting hall", "at": [0.28, 0.55] },
    { "id": "records", "name": "Records room", "at": [0.72, 0.42] }
  ]
}
```

`at` is a fraction of the overview image, from the top left. The image is a picture of the site, not a tactical grid. Names are drawn by the UI. `id` matches a location id.

There is no tactical play on this screen. Choosing a place you can reach, or walking through an exit, opens that location's board.

---

## Locations and connections

Each location:

| Field | Meaning |
|---|---|
| `id`, `name` | Match the mission-map place. |
| `start` | `true` on the board where the squad appears. Exactly one. |
| `map` | The tile grid. Same `size`, `legend`, `layout`, `tiles`, `landmarks` as a board today. |
| `exits` | Doors and passages off this board. |

An exit:

| Field | Meaning |
|---|---|
| `id` | Referenced by script and by the other side, if you need to. |
| `edge` or `prop` | An edge door (`{ c, r, side }`) or a prop id on this board. |
| `to` | Destination location id, or `out` / `exit` to leave the mission. |
| `toCell` | Cell that operative steps onto. |
| `cell` | The cell on this board the operative must be on. |
| `turns` | Turns that operative is in transit. The move spends their turn. |

`side` is `n`, `e`, `s`, or `w`. East is stored as the west edge of the cell to the east. South is stored as the north edge of the cell to the south. A rim (no cell beyond it) is still a legal exit.

A `connections` entry is for a link with no shared wall: a yard, a stair, a walk between buildings.

| Field | Meaning |
|---|---|
| `id`, `from`, `to` | Location ids. |
| `minutes`, `mp` | Time and movement. |
| `requires` | Optional. `{ "flag": "gateOpen" }` or `{ "propState": { "prop": "yard-gate", "state": "open" } }`. |

Travel is not a directive. It spends the cost and opens the other board. NPCs do not come with you unless a script `moves` them.

---

## Grids

`layout` is one string per row. Each character is a key in `legend`.

| Legend field | Meaning |
|---|---|
| `name` | Tooltip. |
| `style` | Floor tint. `street`, `building`, `park`, `rubble`, `warehouse`, `office`, `concourse`, `platform`, `track`, `lobby`, `records`, `stair`, `counter`. |
| `cost` | Movement points to enter. `null` is impassable. |
| `blocksSight` | The cell blocks line of sight. |

`tiles` are art, not walls. `{ image, c, r, w, h, px: [width, height] }`. A tile taller than `128 * h` is bottom-aligned and overhangs upward. That rule is global. Do not set it per mission.

`landmarks` are captions: `{ name, at: [col, row] }`.

---

## Edge walls and doors

Walls sit on cell edges, not in cells. Only a location that needs them has `map.edges`. A board with no `edges` uses impassable legend cells, as the sample offices do.

| Field | Meaning |
|---|---|
| `c`, `r` | The cell whose north or west edge this is. |
| `side` | `n` or `w` only. |
| `kind` | `wall`, `window`, `door`, or `post`. |
| `state` | Doors: `locked` (blocks movement and sight), `closed` (blocks sight; walking through opens it), `open`. |
| `piece` | Art key. `station-plain`, `station-window`, `station-door`, `station-post`, `partition-h`, `partition-hatch`, `partition-v`, `partition-v-end`, `partition-post`, `door-h`, `door-v`. |
| `name` | Log name. |

A wall or window blocks movement. A window also blocks sight. A locked door blocks both. A closed door blocks sight until someone walks through. A post is a cap on a free end. It does not block.

The south edge of `(c, r)` is the north edge of `(c, r+1)`. The east edge of `(c, r)` is the west edge of `(c+1, r)`.

---

## NPCs

| Field | Meaning |
|---|---|
| `id`, `name`, `kind`, `tag` | `kind` is `site`, `clerk`, `group`, `organiser`, `guard`, or another kind a card lists. |
| `location`, `cell` | Where they are now. |
| `portrait`, `filePortrait` | Token and dossier. Omit either and the UI uses the tag. |
| `known` | Visible through fog from the start. |
| `compliance.start` | 0–100. |
| `resolve` | `L`, `M`, or `H`. Hidden until Observe Closely or a file. |
| `condition` | `fit`, `hurt`, or `out`. |
| `tags` | Strings. Carbon Copy and auras match on these. |
| `influence` | Optional number. |
| `quietAt` | Compliance at which they stop acting. |
| `keyFor` | Prop id of a door they can unlock. |
| `behaviour` | Opposition, unchanged: `undermine`, `agitate`, `patrol`, `watch`. `patrol` cells are in their current location. |
| `schedule` | Moves that are not a one-off script. `{ turn, location, cell, unlessRemoved }`. |

A schedule row fires at the start of that turn if they are not removed. It may change location. A one-off beat (a speech, a taxi) belongs in `script`, not here.

---

## Props and items

Props:

| Field | Meaning |
|---|---|
| `id`, `prop`, `name`, `location`, `cell` | `prop` is a key in `data/props.json`. |
| `state` | Doors: `locked`, `closed`, `open`. |
| `reveals` | NPC ids put on file when this is read. |
| `blocksMove`, `blocksSight`, `interact` | Optional overrides. `interact: null` is scenery. |

Items: `{ id, name, short, in }`. `in` is a prop id. The prop must be in some location. Pickup and amend work as they do now.

---

## Cards

`options.available` is a list of ids from `missions/options.json`. `options.overrides` replaces fields on those cards for this mission only (a harsher Detain, a different `kinds` list).

The mission does not define card text. Titles, plains, and outcomes stay in the catalogue so every site uses the same card.

`loadout.extraSlots` is how many cards the player adds on top of the two role cards and the signature. The signature and the defaults come from tuning, not from the mission.

---

## Objectives, win, fail

`objectives` is what the sidebar shows. It is allowed to mention any location. It does not by itself end the mission.

```json
{ "route": "documentation", "name": "Documentation", "roles": ["paper"], "helpers": ["scout"],
  "text": "The register is stamped.",
  "steps": [{ "label": "Register stamped", "location": "records", "check": { "type": "flag", "flag": "registerStamped" } }] }
```

`win` and `lose` use the same checks. The mission ends when a win matches, or a loss matches. Win is tested first.

| `type` | Fields |
|---|---|
| `targetCompliance` | `target`, `atLeast` |
| `targetRemoved` | `target` |
| `flag` | `flag` |
| `propState` | `prop`, `state` |
| `itemCarried` | `item` |
| `anyOf` / `allOf` | `of` |
| `turnsExhausted` | lose. The turn limit ran out. |
| `pcAtMost` | `value` |
| `publicOrderAtMost` | `value` |

Give each branch of an `anyOf` a `route` and a `name` if the result screen should name it. `results.win` and `results.lose` are `{ title, text }`.

`location` on a step is a hint for the sidebar. The check itself is global: a flag does not care which room you are in.

---

## Scripted events

An event fires when its `on` matches, once, unless `unless` says not to.

```json
{
  "id": "lunch",
  "on": { "turn": 2 },
  "unless": { "removed": "clerk" },
  "log": "The lunch bell.",
  "moves": [{ "npc": "clerk", "location": "hall", "cell": [2, 2] }],
  "effects": [{ "compliance": { "targets": ["clerk"], "delta": -5 } }]
}
```

`on` may be `{ "turn": 4 }`, `{ "flag": "alarm" }`, `{ "entered": "records" }`, `{ "heatAtLeast": 10 }`, or `{ "alertAtLeast": 4 }`.

`unless.removed` skips the event if that npc is already gone.

`moves` is an NPC schedule for this beat. `effects` is a list of `{ compliance }`, `{ alert }`, `{ heat }`, `{ po }`, `{ flag }`, `{ remove }`, or `{ vision }`. Numbers are deltas. `remove` is an npc id.

A speech that must not happen if someone was detained is `unless.removed`, not a special case in code.

---

## Economy

Numbers live in `js/data/tuning.js` (`wallet.campaignStart`, `wallet.minBudget`, `wallet.fee`, `wallet.directed`, `wallet.loan`, `routePayout`). A mission may override the fee. It does not set wages.

| Field | Meaning |
|---|---|
| `economy.entryCost` | Extra PC paid at Attend Site, after wages. `0` when the only cost is wages. |
| `economy.payouts` | `{ routeId: { pc, heat } }` if this mission pays differently from `routePayout`. Heat may be negative. |
| `economy.fee` | Optional `{ win, partial, failure }`. Omitted means the tuning fee: win 6, partial 2, failure 0. |
| `economy.partialWhen` | `turnLimit` (the provisional rule): the turn limit is reached with PC left and Public Order above collapse. |
| `squad.size` | How many operatives deploy. |
| `squad.pool[].wage` or `rank` | Optional. Otherwise the wage comes from `hired` in the tuning table. |
| `refusals` | `{ hired or id or role, when, line }`. `when` is a mission flag such as `detentionOrdered`. |
| `forcedOn` | `{ day }` or `{ heatAtLeast }`. The close of that day is blocked until the mission is done. Deploy uses the same rule as any other day, including Directed assignment, so a forced day is not a dead end. |
| `heatStart` | Heat at the start of this mission when it is played alone. The campaign Heat is used when a save is in progress. |

A squad is legal when wallet − wages is at least `wallet.minBudget` (5). The stepper can go down to 1. The suggested budget does not start below 5. If no legal squad can deploy even with the loan, the screen offers a Directed assignment: wages 0, budget 5, not refunded, Heat +2, no fee, route PC halved and rounded down.

Debrief order: unspent PC (skipped when Directed), route payout on a win only, Directorate fee (skipped when Directed), then the wallet cap of 30 once. A partial pays the fee and no route payout. A failure pays 0.

The engine writes two records, both plain objects with no DOM:

| Record | Fields |
|---|---|
| Deploy | `mode` (`normal`, `loan`, `directed`), `wages`, `budget`, `loan`, `heat` |
| Debrief | `outcome` (`win`, `partial`, `failure`), `route`, `unspent`, `penalties`, `payout`, `fee`, `wallet`, `heat` |

Campaign shape is `data/campaigns.json`. Each entry lists `missions` and `carryWallet`. `default` is `ladder` (one wallet, a day between missions, no district income). `chapter` is the world map. Adding a campaign is a new key in that file, not a branch in the engine.

Wages, the Levy, Income, the refusal override, and the loan's Interest stay in `js/data/tuning.js`.

Unspent mission PC returns to the wallet, except on a Directed assignment. PC lost to penalties does not.

---

## Consequences

Filed at debrief, onto the campaign save, from the mission's own list:

```json
{ "when": { "targetRemoved": "smuggler" }, "id": "petition", "name": "Family Petition" }
```

`when` is `targetRemoved`, `flag`, or `poisoned: true`. The same id is not filed twice. A later mission with `receivesConsequences` adds those cards to its location deck.

---

## What a new mission requires

1. Write `missions/<id>.json` in this shape. One start location. Every npc and prop names a location.
2. Add the id to `missions/index.json`.
3. If it is on the world map, add a site to the chapter. Set `after` if it should wait.
4. Do not add a JavaScript file, and do not test `mission.id` in the engine.

Cards that do not exist yet are new rows in `missions/options.json`, then ids in `options.available`. That catalogue is shared. It is not a per-mission program.
