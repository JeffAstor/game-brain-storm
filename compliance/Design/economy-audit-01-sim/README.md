# Economy audit 01: simulation scripts

Scratch tooling for `../economy-audit-01.md`. Not game code. Nothing here is imported by the game.

- Source build: `JeffAstor/game-brain-storm`, branch `phase-2.5`, commit `aa72609b8c98cd1bad63001737131613e4f88c84` (2026-12-06 19:16 UTC), folder `compliance/grok-version/`.
- A scratch clone is at `/workspace/economy-audit-tmp/game-brain-storm` (checked out at that commit). The scripts there live in `compliance/grok-version/tools/`.
- To rerun elsewhere, copy these `.mjs` files into `compliance/grok-version/tools/` of a checkout of that commit. They import `../js/...` from the real build.
- `simulate-econ.mjs` is a copy of `tools/simulate.mjs` with one change: `playOnce` takes an `opts` argument (`budget`, `heat`, `alertBonus`) and returns more fields. Every rule still comes from the real `js/game/*` modules.
- `econ-campaign.mjs`: wallet model. Uses the real `deployBudget` inputs (`wagesFor`, loan constants), `closeDay`, `dailyIncome`, `applyMissionResult` and `debriefWallet`. `BEFORE` is the build; the proposal is `AFTER` in `econ-final.mjs`.
- Commands (from `compliance/grok-version/`):
  - `node tools/econ-budget-table.mjs` (win rate by mission budget)
  - `node tools/econ-final.mjs tables` (fixed-seed before and after tables)
  - `node tools/econ-curve.mjs` (target curve, every mission won, 100 seeds)
  - `node tools/econ-final.mjs mc 120` (natural outcomes, 120 seeds; slow, about 2 minutes)
- The `output/` folder holds the results quoted in the audit.
