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
| `roles` | object | Per role id (`talker`, `scout`, `paper`, `enforcer`): `label`, `portrait` (image path), `zoom` (portrait crop). |
| `operatives` | array | `{id, label, role, color, start:[col,row], mp, vision}`. Ids are free text: the design doc's mapping is A1 Talker, B2 Scout, C3 Paper, D4 Enforcer. |
| `targets` | array | `{id, kind, name, tag, cell:[col,row], known, compliance:{start}}`. `kind` is `site`, `clerk`, `group` or `organiser` and decides which options apply. `known:true` shows the token from the start even under fog. |
| `options` | object | `available`: option ids from `options.json`. `overrides`: `{ "optionId": { ...fields to replace } }`. |
| `fog` | object | `enabled` (bool), `initiallyExplored`: `"visible"` (only what operatives see) or `"all"`. |
| `win` | array | Win conditions (any one wins). See below. |
| `lose` | array | Lose conditions (any one loses; win is tested first). |
| `results` | object | `win` and `lose`, each `{title, text}` for the result screen. |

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
`preview`, optional `range` (Scout: usable without adjacency), `uses` (resource id consumed), `requires`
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
