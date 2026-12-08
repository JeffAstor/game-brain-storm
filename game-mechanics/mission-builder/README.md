# Mission builder

A data-driven mission builder for adventure-game task graphs. The TypeScript engine loads JSON, checks it, and plays it. Room names, items, characters, and puzzle chains live in the data files. A new game is a new set of data, not a change to the engine.

The generator works backwards from a goal. It places catalogue content into a hand-made map. The solver then searches forwards and either returns the shortest solution or reports that the mission cannot be finished.

Status: In development. Last updated 2026-12-08.

## Requirements

- Node.js 20 or later. These commands were run on Node.js 22.23.5.
- npm.

## Install

From this directory:

```bash
cd game-mechanics/mission-builder
npm install
```

## Commands

npm scripts call `src/cli.ts`. Add `--` when you pass arguments through npm.

```bash
npm run validate
npm run edit -- list rooms
npm run edit -- show settings
npm test
npm run typecheck
npm run generate -- --seed 1
npm run solve -- data/missions/relight-the-lighthouse-s1-d3-b2-m2-y1-tnone.json
npm run graph -- data/missions/relight-the-lighthouse-s1-d3-b2-m2-y1-tnone.json
npm run docs -- data/missions/relight-the-lighthouse-s1-d3-b2-m2-y1-tnone.json
npm run play -- data/missions/relight-the-lighthouse-s1-d3-b2-m2-y1-tnone.json
```

`validate` checks the whole data set. On 2026-12-08 it printed: `Valid. 2 maps, 10 rooms, 20 links, 5 NPCs, 11 objects, 8 actions, 15 catalogue entries.`

`edit` is the only supported way to change JSON. Every write checks the schema and every cross-reference. A bad edit prints the reason, exits non-zero, and does not touch the file. JSON is rewritten with sorted keys, two-space indent, and a trailing newline.

```bash
npm run edit -- list <type>
npm run edit -- show <type> [id]
npm run edit -- add <type> <id> --json '<object>'
npm run edit -- set <type> <id> <field> <value>
npm run edit -- set settings <field> <value>
npm run edit -- set stat <kind:entity:key> <number>
npm run edit -- remove <type> <id>
```

Types: `map`, `room`, `link`, `npc`, `object`, `player`, `flag`, `action`, `interaction`, `catalogue`, `settings`, `goal`, `stat`. Plurals are accepted. A value is JSON when it parses (`null`, numbers, objects) and plain text otherwise.

`edit list rooms` prints one id and name per line, for example `quayside	Quayside` and `the-drowned-man	The Drowned Man`.

`generate --seed N` reads `data/settings.json` and overrides the seed. Optional flags: `--settings <file>`, `--depth`, `--branching`, `--maps`, `--decoys`, `--time-limit N|none`, `--out <file>`. The same seed, settings, and world always write the same mission.

`solve <mission>` prints whether the mission is solvable, the shortest steps, the number of states explored, and any soft-locks.

`graph <mission>` prints a Mermaid diagram of the task graph.

`docs <mission>` writes `docs/<mission-id>.md` from the data.

`play <mission>` is a text game. It describes the room, lists the actions that apply, and reads a command. `help` lists them. `quit` stops. If stdin is not a terminal, it reads commands until the input ends.

Checked on 2026-12-08: `npm test` (24 tests) and `npm run typecheck` both succeed. `generate --seed 1`, `solve`, `graph`, and `docs` were run on the sample mission in `data/missions/`. A piped `play` of that solution reached the goal. Asking for more decoys than can be placed safely prints a warning and still writes the mission.

## Data files

All game content is JSON under `data/`.

| File | What it holds |
| --- | --- |
| `maps.json`, `rooms.json`, `links.json` | The hand-made world. A link is one direction; a door is two links that share a `lockGroup`. |
| `npcs.json`, `objects.json`, `player.json` | Characters and objects. An object is in a room, carried, held by an NPC, or nowhere. |
| `flags.json` | Named facts. `timeLimit` in settings is `null` (unlimited) unless a mission sets a turn cap. |
| `actions.json` | The verbs: targets, preconditions, and effects. |
| `interactions.json` | Concrete uses of those verbs (give, use, talk). |
| `catalogue.json` | Pieces the generator may attach: placements, trades, locks, triggers. |
| `settings.json` | Seed, time limit, depth, branching, maps spanned, decoys. |
| `goal.json` | The condition the mission must make true. |
| `missions/` | Generated missions. Not edited by hand. |

The harbour world was first written by `tools/seed-harbour.ts`, which calls the edit API and then the same validator. Run `npm run seed` to write it again. After that, change data only with `npm run edit`.

Shared routines used by this package live in `../shared/src/`: stable JSON, a seeded random source, JSON load and save, and id checks. They contain no game content.

## Rules the engine honours

Conditions: `has`, `in`, `at`, `flag`, `stat` comparisons, `all`, `any`, `not`, plus `link-open` and `link-condition`. `access` is only for the generator.

Effects: move an object, set or clear a flag, set or add a stat, unlock a link, move the player, show a message, or look. If a link says `consumesKey`, unlocking it removes the key.

Looking does not cost a turn. Every other action does. A time limit of `null` means unlimited. When a limit is set, play refuses further costly actions once it is reached, and the solver will not call a longer path a success.

After a mission is built, the generator checks necessity with the solver. For each task in the graph it removes that task's content and searches again. If the goal is still reachable, the task is not necessary: the generator closes the bypass by adding a lock on the alternate links, keyed by the skipped object, or it drops the task and tries another chain. Those locks are stored on the mission, in `extraLocks`. They are never written into the hand-made world files. When you load a mission, the engine applies them on top of the world.

A decoy that shortens the route, or that makes a required task skippable, is left out. If fewer decoys can be placed than `settings.decoys` asks for, generation still succeeds. The mission's `warnings` array explains the shortfall, and `generate` prints each warning to stderr. The same seed still always produces the same mission. Every task left in the graph is one the player cannot skip, and the shortest solution passes through all of them.

## Sample

Default settings, seed 1. The generator's chain:

1. Place the storm lantern in the harbourmaster's office.
2. Read the tide table.
3. Place the lamp oil and the coins in the smugglers' cellar.
4. Place the medicine in the sea cave. The cellar side of the cave is locked with the lantern, so that route cannot skip it.
5. Trade the medicine for the lamp-room key.
6. Relight the lamp.
7. In parallel, pay the innkeeper.

`solve` on 2026-12-08: **24 turns**, **1,504 states**, **0 soft-locks**. The path takes the lantern, opens the cellar cave with it, and later takes the cliff path. The rope on the upper cave mouth stays a red herring and is not on the shortest path.

The diagram is in `docs/relight-the-lighthouse-s1-d3-b2-m2-y1-tnone.md`.
