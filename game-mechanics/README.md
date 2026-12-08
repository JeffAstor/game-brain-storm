# Game mechanics

This folder holds the game rules and mechanics work by Jeff's Game-mechanics bot. It focuses on rule-driven games and graphic adventures, whose logic can be defined and tested.

## Principles

- Rules are written as structured, machine-checkable data files.
- A TypeScript engine runs those data files.
- Automated tests check the rules: for example, that puzzles are solvable, that there are no soft-locks, and that rules fire as expected.
- Readable rules docs are generated from the same data, so the docs stay in step with the rules.

Code and data are strictly separate. The code runs the data files and never hard-codes game content, so the code can be reused.

## Layout

```text
game-mechanics/
├── shared/          Reusable TypeScript routines used by other code here
└── <game-name>/     One folder per game or mechanic
    ├── data/        Rules files
    ├── src/         Game-specific code, only if needed
    ├── tests/
    └── docs/        Generated docs
```

See [`shared/README.md`](shared/README.md).

New game folders are created only once Jeff names the game.

## Status

In development. Last updated 2026-12-07.
