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
| `briefing` | object | `location`, `objective` (one line), `text` (array of paragraphs), optional `notes` (array). |
| `clock` | object | `day`, `start` ("HH:MM"), `minutesPerPhase`. Cosmetic game time. |
| `scales` | object | See below. |
| `rules` | object | `movementPoints`, `resolutionOrder` (roles), `successChance` (`low`/`moderate`/`high` -> 0..1), `resources` (e.g. `{"lockpicks":2}`). |
| `map` | object | See below. |
| `roles` | object | Per role id (`talker`, `scout`, `paper`, `enforcer`): `label`, `title` (job title on the selection card), `portrait` (image path), `zoom` (portrait crop), `description` (one or two plain sentences), `figure` (full-body image path, or `null` to show the labelled placeholder). |
| `squad` | object | **The player picks the squad** on the Operative Selection screen. See below. Use this *or* `operatives`. |
| `operatives` | array | Fixed squad, no selection screen choice: `{id, label, role, color, start:[col,row], mp, vision}`. Ids are free text: the design doc's mapping is A1 Talker, B2 Scout, C3 Paper, D4 Enforcer. |
| `targets` | array | `{id, kind, name, tag, cell:[col,row], known, compliance:{start}}`. `kind` is `site`, `clerk`, `group` or `organiser` and decides which options apply. `known:true` shows the token from the start even under fog. |
| `options` | object | `available`: option ids from `options.json`. `overrides`: `{ "optionId": { ...fields to replace } }`. |
| `fog` | object | `enabled` (bool), `initiallyExplored`: `"visible"` (only what operatives see) or `"all"`. |
| `win` | array | Win conditions (any one wins). See below. |
| `lose` | array | Lose conditions (any one loses; win is tested first). |
| `results` | object | `win` and `lose`, each `{title, text}` for the result screen. |

### squad

```json
"squad": {
  "size": 2,
  "required": ["talker"],
  "startCells": [[4,5],[9,5]],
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
* `landmarks` are optional name captions placed at the centre of their cells.
* Cells are `[col,row]`, zero based; the UI shows them as letter+number (col 0 = A, row 0 = 1).

### Win / lose conditions

| `type` | Fields | Meaning |
|---|---|---|
| `targetCompliance` (win) | `target`, `atLeast`, `text` | The target's compliance has reached the value. |
| `turnsExhausted` (lose) | `text` | The last turn's Resolution ended without a win. |
| `pcAtMost` (lose) | `value`, `text` | PC at or below the value. |
| `publicOrderAtMost` (lose) | `value`, `text` | Public Order level at or below the value. |

`text` is shown in the briefing and on the result screen. Add new types in `checkOutcome()` in `js/game/rules.js`.

## options.json (shared directive options)

Each entry: `id`, `role`, `title`, `risk` (`low|moderate|high`), `pc` (cost, paid when locked), `kinds` (target kinds it applies to),
`preview` (shown in the directive menu), `plain` (one plain-words sentence for the selection card), optional `range` (Scout: usable without adjacency), `uses` (resource id consumed), `requires`
(`{flag}` or `{complianceAtLeast}`), `presence`, and the two outcomes `ok` / `bad`:

| Outcome field | Effect |
|---|---|
| `text` | Log line. `{target}` is replaced by the target name. |
| `comp: [min,max]` | Target compliance change (random integer in range). |
| `paperBonus` | Extra compliance if the Paper operative is adjacent (success only). |
| `pc`, `po` | Change PC / Public Order (negative = worse). `poChance` makes `po` probabilistic; `poUp` is a chance of +1 Public Order. |
| `remove` | Removes the target token. |
| `intel` / `reveal: n` / `paperwork` | Scout observation on file / reveal an area of radius n / sets the paperwork flag. |

Success chance = `rules.successChance[risk]`, with risk improved one step when a supporting factor applies
(Paper adjacent or countersigned, Enforcer adjacent or present, Scout observation on file).
The tuned values in `options.json` are placeholders unless the design document states them.

## data/glossary.json (tooltip text)

Every tooltip and popover in the game reads from this one file, so wording can be changed without touching code.

```json
"pc": { "title": "Political Capital (PC)", "text": "Your standing with the Directorate. ...", "long": false }
```

* Key = the value of a `data-tip="..."` attribute in the HTML. `po.<levelname>` (lower case) is used for each Public Order level.
* `long: true` (or text over 150 characters) shows a click/hover **popover** instead of a tooltip.
* Live values (e.g. "65% chance of success") are added by the code underneath the text via `data-tip-extra`.
