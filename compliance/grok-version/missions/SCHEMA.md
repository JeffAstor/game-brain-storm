# Mission JSON schema (schema version 1)

A mission is one `.json` file in this folder, listed in `index.json`. The game reads **everything** about a mission from it:
names, scales, map, operatives, targets, which directive options exist, and the win/lose rules. Nothing about a specific
mission is hard-coded in `js/`.

## index.json

```json
{ "schema": 1, "optionsFile": "options.json", "missions": ["m00-test-notice.json"] }
```

`missions` is the ordered list shown on the Mission select screen.

## Mission file

| Key | Type | Meaning |
|---|---|---|
| `schema` | number | Schema version (1). |
| `id` | string | Unique id (shown small on the card). |
| `name` | string | Mission name. |
| `classification` | string | Stamp shown on the briefing. |
| `difficulty` | string | Label shown on the card. Free text. |
| `description` | string | One or two dry sentences for the card. |
| `turnLimit` | number | Turns before `turnsExhausted` loses the mission. |
| `briefing` | object | `location`, `objective` (one line), `text` (array of paragraphs), optional `notes` (array), optional `routes` (see *Routes* below). |
| `clock` | object | `day`, `start` ("HH:MM"), `minutesPerPhase`. Cosmetic game time. |
| `scales` | object | See below. |
| `rules` | object | `movementPoints`, `resolutionOrder` (roles), `successChance` (`low`/`moderate`/`high` -> 0..1), `resources` (e.g. `{"lockpicks":2}`). |
| `map` | object | See below. |
| `roles` | object | Per role id (`talker`, `scout`, `paper`, `enforcer`): `label`, `title` (job title on the selection card), `portrait` (image path), `zoom` (portrait crop), `description` (one or two plain sentences), `figure` (full-body image path, or `null` to show the labelled placeholder). m00 uses `assets/tokens/op-<role>.png` (portrait, `zoom` 1) and `assets/figures/<role>.jpg`. |
| `squad` | object | **The player picks the squad** on the Operative Selection screen. See below. Use this *or* `operatives`. |
| `operatives` | array | Fixed squad, no selection screen choice: `{id, label, role, color, start:[col,row], mp, vision}`. Ids are free text: the design doc's mapping is A1 Talker, B2 Scout, C3 Paper, D4 Enforcer. |
| `targets` | array | People (and sites) on the board. See *targets* below. |
| `props` | array | Furniture and fittings placed on the board (from `data/props.json`). See *props* below. |
| `items` | array | Carriable documents, each starting inside a prop. See *items* below. |
| `flags` | object | Named mission flags with their start values, e.g. `{"registerFiled": false}`. Options set them (`setFlag`) and win conditions test them (`flag`). |
| `options` | object | `available`: option ids from `options.json`. `overrides`: `{ "optionId": { ...fields to replace } }`. |
| `fog` | object | `enabled` (bool), `initiallyExplored`: `"visible"` (only what operatives see) or `"all"`. |
| `win` | array | Win conditions (any one wins; an `anyOf` entry lists alternative routes). See below. |
| `lose` | array | Lose conditions (any one loses; win is tested first). |
| `results` | object | `win` and `lose`, each `{title, text}` for the result screen. |

### squad

```json
"squad": {
  "size": 2,
  "required": [],
  "startCells": [[5,5],[7,5]],
  "pool": [ { "id": "A1", "label": "Field Team", "role": "talker", "color": "#7d9a3c", "mp": 4, "vision": 4 }, ... ]
}
```

* `size`: how many operatives the player must pick (Confirm Squad is enabled only at exactly this many).
* `required`: role ids that must be in the squad (may be empty). When the free slots are needed for a missing role, other picks are refused with a message.
* `startCells`: one cell per slot; operatives are placed in the order they were picked (slot 1 gets the first cell).
* `pool`: the operatives on offer; same fields as `operatives` minus `start`.
* The actions on each selection card are computed from `options.json` + this mission's `options.available` / `overrides`; options of the role not in `available` are shown greyed out as *Not usable in this mission*.

### scales

```json
"pc":  { "label": "PC", "name": "Political Capital", "start": 12, "min": 0, "max": 20 },
"publicOrder": { "label": "Public Order", "start": 4, "collapseLevel": 0,
  "levels": [ {"level": 5, "name": "Secure"}, ... {"level": 0, "name": "Collapse"} ],
  "disturbance": { "atOrBelow": 2, "pcCost": 3 } },
"compliance": { "label": "Compliance", "max": 100, "goalLine": 70 }
```

* `levels` are listed from best to worst; the first one is the top of the scale.
* `disturbance`: entering that level or lower costs `pcCost` PC (design doc section 4).
* `goalLine` is optional: draws a marker on the compliance bars.

### map

```json
"size": { "cols": 10, "rows": 9 },
"image": "assets/img/map-m00.jpg",
"legend": { ".": {"name":"Street","style":"street","cost":1,"blocksSight":false}, "B": {"cost":null,"blocksSight":true,...} },
"layout": [ "BBB.BB.BBB", ... ],
"landmarks": [ { "name": "Records Office", "cells": [[4,3],[5,3]] } ]
```

* `layout` has `rows` strings of `cols` characters; every character must be in `legend`.
* `cost` is the movement cost to enter the cell (`null` = impassable). `blocksSight` blocks line of sight. `style` is a tint class: `street`, `building`, `park`, `rubble`.
* `image` is stretched to the whole board, so draw it to match the grid (one cell = `width/cols` by `height/rows`). It should contain no text.
* `landmarks` are optional name captions placed at the centre of their cells, or at `at: [col,row]` (fractional allowed, e.g. `[1.5, 0.55]`).
* Cells are `[col,row]`, zero based; the UI shows them as letter+number (col 0 = A, row 0 = 1).

### targets

```json
{ "id": "org", "kind": "organiser", "name": "Organiser", "tag": "ORG", "portrait": "assets/tokens/npc-organiser.png",
  "cell": [7,2], "known": true, "compliance": {"start": 20}, "quietAt": 50,
  "behaviour": { "undermine": {"target": "clerk", "comp": -9}, "agitate": {"group": "grp", "poChance": 0.35, "calmAt": 60} } }
```

| Field | Meaning |
|---|---|
| `kind` | `site`, `clerk`, `group`, `organiser` or `guard`. Decides which options apply (option `kinds`). |
| `known` | `true` shows the token from the start even under fog. |
| `portrait` | Optional token image shown inside the compliance ring and in the sidebar (otherwise `tag`). |
| `keyFor` | Prop id of a door this person holds the key to (Talker *Ask for the key* unlocks it). |
| `quietAt` | Compliance at which the person stops acting in the Opposition turn (also stops a guard's watch). |
| `behaviour` | Opposition actions, run each Opposition turn in this order unless the person is quiet or removed: `undermine {target, comp}` (lowers another target's compliance), `agitate {group, poChance, calmAt}` (marks the group agitated; each turn `poChance` of −1 Public Order while the group is below `calmAt`), `patrol [[c,r],...]` (moves one waypoint per turn, looping; waits if blocked), `watch {radius}` (sees operatives within `radius` squares, Manhattan, with line of sight; covert options against anything are one risk step worse for a watched operative). An observation on file (Scout, or reading a prop with `reveals`) cancels that guard's watch. |

### props

```json
{ "id": "d_arch", "prop": "door_closed", "name": "Archive back door", "cell": [2,4], "state": "locked" }
{ "id": "roster", "prop": "outdoor_notice", "name": "Public notice board", "cell": [9,5], "reveals": ["guard"] }
{ "id": "plant", "prop": "potted_plant", "cell": [7,1], "blocksMove": false, "interact": null }
```

* `prop` is a key of `data/props.json` (the registry, below). `name`, `interact`, `blocksMove`, `blocksSight` override the registry for this placement; `interact: null` makes it scenery.
* `state` (doors): `locked` (blocks movement and sight; must be unlocked), `closed` (blocks sight; opens automatically when an operative walks through), `open`.
* `reveals`: target ids put "on file" (as a Scout observation) by reading this prop (`x_read`).
* An interactable prop becomes a directive target when an operative stands next to it (sharing a side) **and** at least one available option applies to it. Its target `kind` is the prop's `interact` value (`door`, `cabinet`, `desk`, `radio`, `notice`, ...).
* Blocking props make their cell impassable (like a wall) but are drawn on the floor; place them on floor cells.

### items

```json
"items": [ { "id": "register", "name": "Register 9-C", "short": "Register", "in": "cab" } ]
```

An item starts inside the prop `in` (the prop's `holds`). `pickup` moves it to the operative; it is then **in hand** for that operative and any operative standing next to them (that is how one operative hands a document to another). `amend` marks it altered.

### Routes (briefing.routes)

Shown as hints on the briefing, as "Key to / Helps" chips on the selection cards, and as the *Objective · any one route* card in the game sidebar (each step ticks when its check is met).

```json
{ "route": "documentation", "name": "Documentation", "roles": ["paper"], "helpers": ["scout","enforcer","talker"],
  "text": "Get into the archive through its locked back door ...",
  "steps": [ { "label": "Archive back door open", "check": {"type": "propState", "prop": "d_arch", "state": "open"} }, ... ] }
```

`route` must match the `route` of a branch in the `anyOf` win condition. `check` is any win-condition object (table below).

### Win / lose conditions

| `type` | Fields | Meaning |
|---|---|---|
| `targetCompliance` (win) | `target`, `atLeast`, `text` | The target's compliance has reached the value. |
| `flag` (win) | `flag`, `text` | A mission flag is true (set by an option's `setFlag`). |
| `targetRemoved` (win) | `target`, `text` | The target has been removed (e.g. custody). |
| `propState` (win) | `prop`, `state` | A prop is in that state (e.g. a door is `open`). Mainly for route steps. |
| `itemCarried` (win) | `item` | Some operative carries the item. Mainly for route steps. |
| `anyOf` | `of: [...]`, `text` | Met when any child is met. Give each child `route` and `name` to make it a route: the result screen then reports "Route: name". |
| `allOf` | `of: [...]` | Met when every child is met. |
| `turnsExhausted` (lose) | `text` | The last turn's Resolution ended without a win. |
| `pcAtMost` (lose) | `value`, `text` | PC at or below the value. |
| `publicOrderAtMost` (lose) | `value`, `text` | Public Order level at or below the value. |

`text` is shown in the briefing and on the result screen. Conditions nest (`anyOf` of `allOf` ...). Win is checked after every Resolution; lose conditions after Resolution and again after the Opposition turn (`checkOutcome(s, {loseOnly:true})`), so a Public Order collapse caused by the organiser ends the mission at once. Add new types in `conditionMet()` in `js/game/rules.js`.

## options.json (shared directive options)

Each entry: `id`, `role` (a role id, or `"any"` for anyone), `title`, `risk` (`low|moderate|high`), `pc` (cost, paid when locked), `kinds` (target kinds it applies to: person kinds and prop `interact` kinds),
`preview` (shown in the directive menu), `plain` (one plain-words sentence for the selection card), optional `range` (Scout: usable without adjacency), `uses` (resource id consumed), `covert` (one risk step worse while a guard watches the operative), `presence`, `requires`, and the two outcomes `ok` / `bad`.

`requires` (all listed must hold; checked when the menu opens **and again at resolution** — if an earlier directive that turn made it untrue, the directive is void and its PC refunded):

| Field | Meaning |
|---|---|
| `flag` / `notFlag` | A mission flag is true / false. |
| `complianceAtLeast` | The target's compliance is at least this. |
| `state` | The target prop's state equals this (e.g. `"locked"`). |
| `holds` | The target prop holds at least one item. |
| `keyFor` | The target person holds a key (`keyFor`) to a door that is still locked. |
| `carrying` | The item id is in hand (carried by the operative or by an adjacent operative). |
| `targetRemoved` | That target id has been removed. |

Outcome fields:

| Outcome field | Effect |
|---|---|
| `text` | Log line. `{target}` is replaced by the target name. |
| `comp: [min,max]` | Target compliance change (random integer in range). |
| `paperBonus` | Extra compliance if the Paper operative is adjacent (success only). |
| `pc`, `po` | Change PC / Public Order (negative = worse). `poChance` makes `po` probabilistic; `poUp` is a chance of +1 Public Order. |
| `remove` | Removes the target token. |
| `intel` / `reveal: n` / `paperwork` | Scout observation on file / reveal an area of radius n / sets the paperwork flag. |
| `unlock` | Unlocks a door: the target door, or (for a person) the door named by their `keyFor`. The door becomes `open`. |
| `pickup` | Moves the first item the target prop holds to the operative. |
| `amend` | `true` (first item in hand) or an item id: marks that in-hand item altered. |
| `setFlag` | Sets a mission flag to true. |
| `intelOn` | Puts the prop's `reveals` targets on file (as a Scout observation). |

Success chance = `rules.successChance[risk]`, with risk improved one step when a supporting factor applies
(Paper adjacent or countersigned, Enforcer adjacent or present, Scout observation on file; an Enforcer is also supported by a Paper countersign),
and made one step worse for a `covert` option while a watching guard can see the operative. Risk never goes below low or above high.
The tuned values in `options.json` are placeholders unless the design document states them.

## data/props.json (props registry)

Generated by `python3 tools/build_props.py` from the four source sheets copied unchanged to `assets/props/source/*.json`
(originals: `compliance/assets/shared/props/`). Sprites are cut-outs of the source images at 192 px, in `assets/props/<id>.png`
(only the props used by a mission are copied; `sprite` is `null` for the others).

| Field | From the source JSON | Meaning in the game |
|---|---|---|
| `id`, `name`, `description`, `usage` | yes (copied) | Name shown in tooltips; `usage` kept for reference. |
| `source` | yes (`propSheet`, file, `image`, `region`, `size`) | Where the art came from. |
| `sprite` | no (build) | Web image path, or `null` if no cut-out is shipped. |
| `interact` | **inferred** | Directive target kind when placed (`door`, `cabinet`, `desk`, `radio`, `copier`, `counter`, `documents`, `notice`, `terminal`, `phone`, `intercom`, `storage`) or `null` for scenery. |
| `blocksMove` | **inferred** | Cell is impassable. From the usage text ("blocking", "blocks movement") unless "minor blocking or decoration", plus a hand-set table. Doors: only while `locked`. |
| `blocksSight` | **inferred** | Blocks line of sight (doors unless `open`; lockers, wardrobes, metal shelving). |
| `layer` | **inferred** | `wall` (drawn smaller, against a wall: notice board, wall clock, barred window, security camera, intercom) or `floor`. |
| `defaultState` | **inferred** | `closed` for doors, otherwise `null`. |

None of the source JSON files contains game fields; everything marked **inferred** comes from the `GAME` table in `tools/build_props.py`
(hand-set from each prop's `usage` text) or from its fallback rule. Change a value there and re-run the script.

## data/glossary.json (tooltip text)

Every tooltip and popover in the game reads from this one file, so wording can be changed without touching code.

```json
"pc": { "title": "Political Capital (PC)", "text": "Your standing with the Directorate. ...", "long": false }
```

* Key = the value of a `data-tip="..."` attribute in the HTML. `po.<levelname>` (lower case) is used for each Public Order level.
* `long: true` (or text over 150 characters) shows a click/hover **popover** instead of a tooltip.
* Live values (e.g. "65% chance of success") are added by the code underneath the text via `data-tip-extra`.
