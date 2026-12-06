# Mission data validator

The handoff check is `compliance/grok-version/tools/validate-data.mjs`. It reads `docs/mission.schema.json` from the commit you name. This folder is the earlier structural checker. It still checks JSON shape, cross-references, asset files, and whether map and board nodes can be reached from the start.

The engine on `phase-2-campaign` is still choosing this format. The schema file is the only place that encodes the structural rules. When the engine owner settles the format, replace that file. The checks below the schema (ids, assets, reachability) stay in `validate_missions.py`.

This tool does not modify game files.

## Usage

From the repository root:

```bash
python3 compliance/grok-version/tools/dev/validate_missions/validate_missions.py
python3 compliance/grok-version/tools/dev/validate_missions/validate_missions.py --json
python3 compliance/grok-version/tools/dev/validate_missions/validate_missions.py --strict-redesign
python3 compliance/grok-version/tools/dev/validate_missions/validate_missions.py path/to/mission.json
```

| Flag | Meaning |
|---|---|
| `--root` | Repository root. Default: walk up from the working directory until `compliance/grok-version` exists. |
| `--game` | Game directory. Default: `<root>/compliance/grok-version`. |
| `--schema` | Alternate schema file. |
| `--json` | Write a JSON report to stdout. |
| `--strict-redesign` | Fail schema 1 mission files. The default accepts them and checks them on their own terms. |
| `--examples` | Also validate `docs/examples/*.json` when that folder exists. |
| files | Validate these JSON files instead of the default set. |

Default discovery, under the game directory:

- `missions/*.json` (missions, `index.json`, `options.json`)
- `data/campaign.json` and `data/campaigns.json` when present
- `assets/map/map-mission-*-nodes.json` when present

Phase 0 and Phase 1 backup trees are left alone.

## What it checks

Structural rules come from the schema: required fields, types, enums, and properties the schema forbids.

Beyond the schema:

- Duplicate ids (missions, locations, exits, targets, props, items, options, campaign order).
- Exits, connections, site `after` links, and chapter districts that name an id nobody defined.
- Option ids in `options.available` that are missing from `missions/options.json`.
- `prop` values missing from `data/props.json`.
- Item `in` / `held` pointers.
- Win, lose, and partial conditions that name an unknown target, prop, item, or location. A flag that is never declared or written is a warning.
- Asset paths (`assets/...` and image paths on `image`, `portrait`, `figure`, and the other asset fields). `{mission}` is replaced with the leading `mNN` of the mission id (`m01-form-14b` becomes `m01`), then the full id.
- Location graph: from `squad.startLocation` (or the single `start: true` location), following `exits[].to` and `connections`. `out` and `exit` leave the mission. An exit with no return exit is a warning.
- `mapView.nodes` must name the same ids as `locations`.
- Board graph: orthogonal steps from the start cells. `board.blocked`, legend cells with `cost: null`, and props that block movement are walls. A locked door is a gate: cells that are only reachable once it opens are a warning, cells with no path even then are an error.
- Map node files (`map-mission-*-nodes.json`): every node must be reachable from the mission start, or from `start` on the file.

## Examples

Clean report:

```text
No issues.
```

A failure names the file, the JSON path, and a short code:

```text
compliance/grok-version/missions/m01-sample.json
  ERROR $.locations[0].exits[0].to  [unknown-location] exit goes to 'attic', which is not a location
1 error(s), 0 warning(s)
```

JSON (`--json`) is one object: `ok`, `errorCount`, `warningCount`, and `issues[]` with `severity`, `file`, `path`, `code`, `message`.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | No errors. Warnings are allowed. |
| 1 | One or more errors. |
| 2 | The schema or the game directory could not be read, or a schema `$ref` is unsupported. |

## Tests

```bash
python3 -m unittest compliance/grok-version/tools/dev/validate_missions/test_validate_missions.py
```

## Open questions for the engine owner

The schema is provisional. It was derived from `compliance/Design/mission-redesign-01.md` (read on `phase-2-campaign`), from `compliance/Design/mission-data-proposal/schema.md`, from `compliance/grok-version/docs/mission-format.md`, and from `compliance/grok-version/docs/mission.schema.json` at `bf73865`. The redesign, multi-location, and chapter definitions in `schema/mission.schema.json` are that engine schema, plus four shapes the default branch still ships: legacy single-board missions, the schema 2 campaign file, `index.json`, and `options.json`.

1. Which file is the mission: schema 2 (`locations[].board`, `mapView.nodes`, `partial[]`, live `m01`–`m05` on `phase-2-campaign`), schema 1 multi-location (`missionMap`, top-level `npcs`, `docs/examples/example-mission.json`), or schema 1 single board (`map.layout`, the file on this branch)? The validator accepts all three until you delete the ones you do not want. `--strict-redesign` already rejects schema 1.
2. Is `data/campaign.json` (schema 2, `order` + `roster`) the campaign, or is it the schema 1 chapter (`districts` + `sites`), or `data/campaigns.json`? All three appear in the phase-2 tree.
3. Clock field: live schema 2 missions use `minutesPerTurn`. `mission-format.md` says not to write `minutesPerPhase`. Schema 1 still documents `minutesPerPhase`. The provisional schema allows both objects through.
4. Fees: live data uses `economy.fee.success`. The schema 1 economy object uses `economy.fee.win`. The proposal lists both and says they are the same number.
5. Partial success: live data uses a top-level `partial[]` list. Schema 1 uses `economy.partialWhen` as a string. The proposal says you can choose.
6. Leaving a mission: live exits use `to: "out"`. `mission-format.md` also allows `to: "exit"`. The validator treats both as a mission exit.
7. Squad: live data sets `squad.pool` to the string `"roster"`. Schema 1 uses an array of operatives. Both pass the schema.
8. Route-picker coordinates: live `mapView.nodes` is `{ locationId: [x, y] }`. The separate file `assets/map/map-mission-*-nodes.json` stores pixel positions, a `frac`, and a `bgd_proposed_frac`. Schema 1 uses `missionMap.places[].at`. Which one should the validator treat as the map graph?
9. `board.image` on live missions is `assets/maps/{mission}/<room>.jpg`. This tool replaces `{mission}` with the leading `mNN` (`m01`), then tries the full mission id. Confirm the token and the directory (`assets/maps/` versus `assets/map/`).
10. `board.walls` is the string `"perimeter"` on every live board. The proposal described an edge-wall string. The phase-2 loader turns `blocked` cells into walls and copies `edges` through; it does not parse `"perimeter"` into edge records. Any other `walls` string is a warning here, and is not treated as geometry.
11. Must every exit have a return exit? The proposal's `build_missions.py` required one, except `out`. `mission-format.md` says a return link is only needed when you need one. This tool warns, and does not fail the file.
12. Location count: the phase-2 schema requires 2–4 locations. Schema 1 examples can have fewer. Say if a one-room mission is legal.
13. Reachability treats a locked door as a gate. Cells behind it are a warning (`unreachable-behind-lock`). Cells with no path even after the door opens are an error. Say if a locked room should fail the build instead.
14. Edge direction follows `mission-format.md`: side `n` is the north edge of `(c, r)`, side `w` is the west edge. Movement is orthogonal only.
15. `results` on live missions is `success` / `partial` / `failure`. Schema 1 documents `win` / `lose`. Both are allowed.
16. Win-condition types in live data include `siteCompliance`, `itemAtExit`, `targetLeft`, and nested `anyOf`. Schema 1 lists a shorter set. The redesign condition object allows any `type` string. Unknown types are not rejected.
17. Flags: a condition flag that is not a key of `flags` and not written by `setFlag` or `carry.writes` is a warning. Campaign flags declared in another mission, and the aliases in `data/flag-map.json`, are not joined yet. Say if a missing flag should fail.
18. Narrative text lives in `data/narrative.json` and is joined by id. This tool does not open that file. Say if a mission id with no narrative row should fail.
19. `index.json` lists filenames. `campaign.order` lists ids. A mission file that is not in the index is a warning. A schema 2 mission that is not on the ladder is a warning when `campaign.json` is present.
20. `additionalProperties: false` on the redesign objects is copied from the phase-2 schema. A new engine field will fail here until this schema file is updated. That is intentional, so the failure shows up in one place.
21. Prop sprites with `sprite: null` in `data/props.json` are not reported. Only paths written on the mission (and map-node) JSON are checked.
22. `reveals` arrays and schedule `location` fields are not cross-checked yet. Ids inside `win` / `lose` / `partial` / `objectives` are.
