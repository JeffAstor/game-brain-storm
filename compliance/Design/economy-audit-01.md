# Compliance economy audit 01

Status: **Proposal. Nothing here is applied.** The design doc, the missions and the code are untouched. Code Monkey 1 (CM1) agrees the numbers first, then Grok Bot puts the choices to Jeff.
Author: Board-game-designer. Date: 2026-12-06 (Europe/London).
Trigger: Jeff playtested and could not afford to start one of the later missions.
Simulation scripts and raw output: `economy-audit-01-sim/` (next to this file).

## 1. Summary

**Root cause.**
- From m02 on, every deploy costs 9 or 10 PC in wages. Every squad is two of the three named hires, and no pool has a cheaper operative.
- A winning run earns back only 3–5 PC (route payout) plus +1 to +3 PC a day in the chapter. Standalone play has no daily income at all.
- So the wallet falls about 5–7 PC per mission even when you win. It starts at 18–20 PC.
- Three gaps turn that into a dead end:
  - Nothing guarantees a mission budget. A deploy can leave 0 PC, and a 0 PC mission wins 0% of the time.
  - The loan is +2 PC, once, and is only offered when wages alone cannot be paid.
  - The forced day-4 m03 blocks Close of Day, so an unaffordable forced mission cannot be skipped.

**Fix, in one line.** Reserve a minimum mission budget, pay a Directorate fee on wins (so a win roughly covers its wages), and add a wallet-independent Directed assignment fallback (the Heat-priced last resort for a broke run).

**Result in the simulation.** Plain winning runs never need the fallback. Weak runs fall onto it and are squeezed by Heat and slow recovery, but are never blocked. Section 5 has the tables.

## 2. Numbers for Code Monkey 1

Everything here is config for `js/data/tuning.js` (plus the two rules in 2.2 and 2.3 that need code). "Unchanged" means the build already matches the accepted first-pass rules.

### 2.1 Config values

| Key | Before (build) | After (proposal) | Note |
|---|---|---|---|
| Starting wallet, standalone | 20 (`wallet.standaloneStart`) | **20** | Unchanged |
| Starting wallet, chapter (m03–m05) | 18 (`campaign.js:25`) | **20** | Use one key, `wallet.campaignStart` |
| Wallet cap | 30 | 30 | Unchanged. The cap applies after every credit. |
| Mission budget max | 12 | 12 | Unchanged |
| In-mission PC max | 20 | 20 | Unchanged |
| **Minimum mission budget** (`wallet.minBudget`) | none | **5** | New. Wallet left after wages must be at least this. See 2.2. |
| Suggested budget | `max(0, min(12, wallet − wages, 6 + loadout PC))` | same formula | Unchanged. Because of `minBudget` it is now always at least 5 on a normal deploy. |
| Stepper lower bound | 0 | 1 | A player may take less than 5 on purpose. They cannot be forced below 5. |
| Wages | standard 2; HAL 4; KES 5; FEN 5; Solt 4; Voss 4; +1 a rank, hired cap 6 | **no change** | See 2.5 |
| Loan | +2 PC, +2 Heat, once per deploy | **numbers unchanged**; offered whenever `wallet − wages < minBudget` (before: only when `wallet < wages`) | See 2.2 |
| **Directorate fee** (new) on debrief | none | **win +6, partial +2, failure 0** | New. See 2.4 |
| Route payout (win only) | Persuasion +4; Documentation +3 and −1 Heat; Pressure +5 and +2 Heat | **unchanged** | Documentation's −1 Heat never applies in the build (see 3.2) |
| **Directed assignment** (new) | none | wages 0; budget **5** from the Directorate; Heat **+2**; fee 0; route payout halved (round down) | New. See 2.3 |
| Daily income | Cooperative +1, Compliant +2, Neutral 0 | **unchanged** | See 2.5 |
| Levy | Watched −1 a day; Referred (Scrutinised) −2; Inquiry −2 | **unchanged. No floor.** | Wallet still floors at 0 (`campaign.js:249`) |
| Disturbed penalty | 3 PC, once per crossing, from the mission budget | unchanged | Not refundable (U2.13) |
| Refusal override | +2 PC, once per campaign | unchanged | Never required to start. See 2.6. |

### 2.2 Deploy rule (precise)

For a mission with `squad.size = 2` and pool `P`:

```
legalSquads    = every size-2 subset of P
wages(S)       = sum of wageFor(op) for op in S
normalOK(S, loan) = wallet + (loan ? 2 : 0) - wages(S) >= 5      // 5 = wallet.minBudget

if exists S: normalOK(S, false)       -> normal deploy for those S
else if exists S: normalOK(S, true)   -> normal deploy needs the loan (+2 PC, +2 Heat), offered once
else                                  -> Directed assignment is offered (2.3)
```

- A squad that fails `normalOK` is shown with the loan button, as now. If the loan still leaves it short, the screen shows the Directed button for any legal squad.
- Normal deploy: `wallet -= wages`, then the player takes a budget `b` with `1 <= b <= min(12, wallet)` (default: suggested). `wallet -= b`. The mission starts with PC = `b`.
- The loan is repayable (the existing "Repay loan" toggle stays). Its +2 Heat goes through `applyHeatGain`.
- Forced days (m03 on day 4, and the future Inquiry mission) use this same rule. Close of Day is blocked on a forced day (`campaign.js:247`), so a forced day must always have a startable deploy.

### 2.3 Directed assignment (new, the guarantee)

Offered only when no legal squad passes `normalOK(S, true)`. Never offered when a normal deploy is possible.

| Field | Value |
|---|---|
| Squad | The player picks any legal squad. **An operative who refuses this mission cannot be picked** (HAL on m05). The override is not offered here. |
| Wages | 0 |
| Mission budget | 5 PC, supplied by the Directorate. The wallet does not change. |
| Unspent budget | **Not** returned to the wallet |
| Heat | +2 at deploy, through `applyHeatGain` (counts toward the +3 daily cap). Label for NWB to word; placeholder "Directed". |
| Fee on debrief | 0 (win, partial or failure) |
| Route payout | Halved, rounded down: Persuasion +2, Documentation +1 and −1 Heat, Pressure +2 and +2 Heat. Heat parts unchanged. |
| Frequency | Unlimited. The Heat is the limiter, because Heat 10 forces an Inquiry mission, which is itself a Directed assignment. |

Why halve the payout: without it, a player at 11 PC (Directed, no wages) would be better off than a player at 12 PC (pays 9 PC in wages). Halving shrinks that cliff. It does not remove it. Flagged as tunable.

### 2.4 Debrief order (precise)

On mission end, in this order:
1. Unspent mission PC returns to the wallet (skipped for Directed). Penalty PC stays lost.
2. Route payout PC is added (win only; halved for Directed). Its Heat is applied.
3. Directorate fee is added: `success 6` on a win, `partial 2`, `failure 0`. Skipped for Directed.
4. `wallet = min(wallet, 30)`.

In a chapter, `closeDay` (daily income and Levy) still runs before this, exactly as `result.js:21` does now.

**Outcome definitions.**
- **Win:** a win clause is met (as now).
- **Partial** (new): lost on the turn limit, with PC above 0 and Public Order above collapse. This is the default, and it is a placeholder. A mission may later define its own `partialWhen` (for example "the headline target at 50% of its win line"). Question 4 below.
- **Failure:** lost by PC 0 or Public Order collapse, or any other loss.

### 2.5 Wage, income and Levy answers

- **Wage changes: none.** All the fixes are on the income and guarantee side. Wage cuts were not simulated, because Jeff accepted these numbers as first-pass.
- **District income.** CM1 asked for the "Update 2" value. Update 2 sets no income. The values are in Update 1, U1.8 (`Compliance-Design-Document.md` L1594): Cooperative +1 and Compliant +2 PC per district per day, Neutral and Hostile 0. U2.7 (L1739) only restates the Levy. The build matches (`tuning.js:227–231`).
- **Levy.** Watched −1 and Referred −2 a day, plus Inquiry −2. Applied at Close of Day. No floor (Section 5.4).

### 2.6 Refusal rules

- Halloway refuses only where `detentionOrdered` is true. That is m05 only (`m05-exit-interview.json:9`). Fennick refuses `sanitation`, which no mission sets today.
- The override (+2 PC once per campaign) stays. It is never required: **data check for every mission and every refusal, at least `squad.size` operatives in the pool must not refuse it.** m05: KES and FEN. Add this as a test.
- Override cost is paid from the wallet before the `normalOK` check. In the build the wallet clamps at 0, so the override is free below 2 PC (`squad.js:131`). Leave it, or make the button need 2 PC. CM1's choice; the simulation does not depend on it.

### 2.7 Per-mission entry numbers

Wages for each legal pair, and the wallet needed to deploy normally (wages + 5) and with the loan (wages + 3).

| Mission | Pool (wage each) | Pair wages | Normal entry | With loan | Standalone Heat at start | Chapter Heat at start |
|---|---|---|---|---|---|---|
| m01 Form 14-B | A1, B2, C3, D4 (standard, 2 each) | 4 for any pair | 9 | 7 | 0 | n/a |
| m02 Wellness Inspection | HAL 4, KES 5, FEN 5 | HAL+KES 9; HAL+FEN 9; KES+FEN 10 | 14 / 14 / 15 | 12 / 12 / 13 | 0 | n/a |
| m03 Warehouse 3 | same | same | 14 / 14 / 15 | 12 / 12 / 13 | 3 | campaign Heat |
| m04 Lost Property | same | same | same | same | 8 (mission header) | campaign Heat |
| m05 Exit Interview | same, HAL refuses | KES+FEN 10 (HAL+x needs the override) | 15 | 13 | 4 | campaign Heat |

There is no per-mission entry fee and no per-mission minimum beyond `minBudget`. Section 5.1 shows why 5: win rates at budget 5 are within about 5–15 points of budget 12, and budget 0 wins nothing.

### 2.8 Target PC curve, plain playthrough (every mission won, suggested budget)

Median with p10–p90, 100 seeds, from the proposal (`output/curve-normal-wins.txt`). "Start" is the wallet when the squad screen opens. "End" is after income, unspent PC, route payout and fee.

**One wallet, m01 to m05 with no days between (standalone ladder).** m01 squad C3+D4 (Paper and Enforcer). m02 and m03: HAL+KES. m04: HAL+FEN. m05: KES+FEN.

| Mission | Start | Wages | Budget | Wallet after deploy | End |
|---|---|---|---|---|---|
| m01 | 20 | 4 | 6 | 10 | 25 |
| m02 | 25 | 9 | 6 | 10 | 24 (23–26) |
| m03 | 24 (23–26) | 9 | 6 | 9 | 24 (22–26) |
| m04 | 24 (22–26) | 9 | 6 | 9 | 22 (17–24) |
| m05 | 22 (17–24) | 10 | 6 | 6 | 19 (13–23) |

**Chapter on the world map (m03 on day 4, m04 on day 5, m05 on day 6).** Days 1–3: Cultivate Contact, Surveil, nothing. Squads as above.

| Mission | Start | Wages | Budget | Wallet after deploy | End |
|---|---|---|---|---|---|
| m03 (day 4) | 23 | 9 | 6 | 8 | 24 (22–25) |
| m04 (day 5) | 24 (22–25) | 9 | 6 | 9 | 25 (21–26) |
| m05 (day 6) | 25 (21–26) | 10 | 6 | 9 | 22 (17–25) |

**Acceptance checks for CM1's campaign simulation.**
1. For every mission, every legal squad, every wallet 0–30 and Heat 0–10, the deploy screen offers at least one startable option (normal, loan or Directed).
2. A normal or loan deploy always starts with budget at least 5. A Directed deploy starts with exactly 5.
3. A plain run (every mission won, suggested budget) never uses the loan or Directed. At each start the wallet is at least wages + 6 (so p10 at m05 must be at least 16 with KES+FEN).
4. The forced day-4 m03 is startable at wallet 0 and Heat 0.
5. A run that loses every mission is never blocked, and uses Directed at least once.
6. No mission leaves fewer than `squad.size` non-refusing operatives.
7. The wallet is never below 0 or above 30. Retry creates no PC (3.2).

## 3. Sources found

All build paths are in `JeffAstor/game-brain-storm`, branch `phase-2.5`, commit `aa72609` (2026-12-06 19:16 UTC), under `compliance/grok-version/`. The other branches (`phase-2.1` to `phase-2.4`) are earlier steps of the same line. The local `grok-version/` folder is the older Phase 1 build and has no campaign code. I have not seen any CM1 work that is not on GitHub. If CM1's pure-data rebuild is local or unpushed, its numbers may differ from those below.

### 3.1 Build (numbers)

| What | Where |
|---|---|
| Wallet cap 30, budget max 12, mission PC max 20, standalone start 20 | `js/data/tuning.js:91–96`; mission max 20 in each mission's `scales.pc.max` (`m01:60`, `m02:62`, `m03:54`, `m04:55`, `m05:58`) |
| Loan +2 PC, +2 Heat | `tuning.js:101` |
| Suggested budget base 6, max 12 | `tuning.js:106`; formula `metrics.js:110–114` |
| Penalties lost for good | `tuning.js:111` |
| Wages and caps | `tuning.js:114–119`; `metrics.js:95–103` |
| Income Cooperative 1, Compliant 2, Neutral 0 | `tuning.js:227–231`; `campaign.js:60–71` |
| Route payouts | `tuning.js:233–237`; `metrics.js:180–188` |
| Levy −1 Watched, −2 Referred and Inquiry | `tuning.js:40, 44, 50` |
| Disturbed 3 PC | `tuning.js:18`; each mission `scales.publicOrder.disturbance`; `rules.js:381–396` |
| Refusal override 2 PC once | `tuning.js:209`; `metrics.js:45–56`; `squad.js:127–133` |
| Halloway and Fennick refusal lines | `tuning.js:131–132, 154–156`; m05 `detentionOrdered` `m05-exit-interview.json:9` |
| Off-role costs | `tuning.js:252+`; `metrics.js:143–148` |
| Macro PC (Official Statement 2, Meet Contact 1) | `tuning.js:352–353`; `campaign.js:158–166, 176–183` |
| Chapter start wallet 18, Heat 3 | `campaign.js:25–26` |
| Forced day 4 hard-coded | `campaign.js:51–53`; `closeDay` refuses on a forced day `campaign.js:247` |
| Day end: income, Levy, wallet floor 0, cap 30 | `campaign.js:245–249` |
| Heat gains on mission end | `campaign.js:293–316` |
| Deploy and loan | `metrics.js:154–174`; `squad.js:104–153` |
| Debrief | `result.js:11–27` (`closeDay` at 21, `debriefWallet` at 24) |
| Retry | `result.js:51`; `game.js:116–125` |
| Standalone wallet persists | `main.js:25–28`; `missionSelect.js:24` (the Chapter button resets it) |
| Mission squad size 2 and pools | `squad.size` at `m01:122`, `m02:131`, `m03:114`, `m04:150`, `m05:113` |
| Mission lose on PC 0 | `pcAtMost` at `m01:213`, `m02:184`, `m03:158`, `m04:200`, `m05:170` |
| Mission Heat headers | `m01:58`, `m02:60`, `m03:52`, `m04:12` (8), `m05:11` (4) |
| Existing campaign sim has no wallet | `tools/simulate.mjs:319–343` |
| Per-mission win and PC use (12 PC start) | `design/sim-m01.txt` to `sim-m05.txt` |

### 3.2 Design docs

| What | Where |
|---|---|
| Wallet cap 30, up to 12 to the mission, loan | `design/Compliance-Design-Document.md` L1584–1587 (U1.7) |
| Daily income and route payouts | L1594–1599 (U1.8) |
| Heat bands, Levy, guard rule | L1722–1741 (U2.7) |
| Refusals and override | L1766–1775 (U2.10), override L1773 |
| A Favour Outstanding (−3 PC) | L1709–1720 (U2.6) |
| Penalties lost, suggested PC formula | L1810–1817 (U2.13) |
| Wages, off-role table | L1819–1840 (U2.14) |
| Chapter m03 setup "Starting wallet 18 PC, Heat 3", m04 "Heat starts at 8" | `grok-version/design/test-missions-proposal.md` L76, L106 |
| Earlier PC wallet proposal | `design-drafts/phase2c/append.md` L70, L121 |
| Canon wording for the money labels | `narrative/canon-note-01.md` L127 |

## 4. Where the build disagrees with the accepted rules

Matches (no action): wallet cap 30; mission budget up to 12; in-mission cap 20; wages (standard 2, HAL 4, KES 5, FEN 5, Solt and Voss 4, +1 a rank, cap 6); loan +2 PC and +2 Heat; income Cooperative +1 and Compliant +2; payout PC amounts; Watched −1 and Referred −2 a day; Disturbed 3 PC once per crossing; off-role +1 PC and risk-step table; Halloway refusal on detention; override +2 PC once.

Differences:

| # | Accepted rule | Build | Effect on PC |
|---|---|---|---|
| 1 | Documentation payout is −1 Heat | `applyHeatGain` clamps a negative gain to 0 (`metrics.js:78`), and `result.js:26` calls it with −1. The −1 never applies. | Heat stays higher, so Levy bites sooner |
| 2 | Loan Heat counts toward the +3 a day cap | `squad.js:150` sets `camp.heat` directly and never adds to `heatGainedToday`. The same is true of route-payout Heat (`result.js:26`) and mission Heat (`campaign.js:292`). | Passive decay and the cap are off by that Heat |
| 3 | Loan is the answer when wages cannot be paid | Offered only when `wallet < wages`, +2 once. It cannot cover a 9–10 PC wage gap and cannot reserve a budget. | Main cause of the dead end |
| 4 | Suggested PC includes loadout PC | The squad screen passes `cardsPc = 0` (`squad.js:107`). The loadout screen does not re-check the wallet. | Suggested is always `min(12, wallet − wages, 6)` at that stage |
| 5 | Chapter wallet | 18 in `campaign.js:25`, 20 standalone, 12 in each mission's `scales.pc.start` (dead in campaign play). CM1 reports 20. | Two sources of truth |
| 6 | Heat sources are four buckets; "failed mission as a blanket source", "district reaching Compliant" and "high Alert at mission end" were cut (U1.4) | `campaign.js:293–316` adds +1 for a failed assignment, +1 for finishing Alarmed, +1 for a district reaching Compliant | Extra Heat feeds Levy. Not changed by this proposal. Jeff's call. |
| 7 | Heat 10 forces an Inquiry mission, a Directed assignment (U1.4, `tuning.js:51`) | No Inquiry mission exists in the campaign code | A future deploy that must be startable |
| 8 | Wages are paid on deploy | They are, but **Retry** (`result.js:51`) re-runs the mission with the old budget and does not charge it. The new game then runs the debrief again (`result.js:24`), which returns unspent PC and pays the route payout again. By code reading this creates PC on every retry. I have not run it in a browser. | Inflates wallets in playtest; CM1 to confirm and gate Retry in campaign mode |
| 9 | A rank-up adds +1 wage | No operative has a `rank` field yet | None today |
| 10 | Solt (Paper hire, wage 4) is the first Paper operative | Not in any m02–m05 pool | None today |

## 5. Simulation

### 5.1 Method

- Real rules: the simulation imports the build's `js/game/*` and `tuning.js`. `playOnce` plays the mission with the scripted plain strategies of `tools/simulate.mjs`, with the mission budget, Heat and district Unrest passed in.
- Wallet flow follows the build: wages, loan, `closeDay` (income, Levy, wallet floor 0), `applyMissionResult`, `debriefWallet`. The squad screen and the stepper are modelled, not run.
- "Before" is the build. "After" is Section 2. Both use the same seeds.
- Three fixed-seed runs per mode:
  - **Normal:** every mission won, suggested budget, moderate routes.
  - **Weak:** missions lost (the first losing seed), the costlier KES+FEN pair, Pressure route, no Lie Low or Cultivate.
  - **Strong:** best-PC wins, thin budgets (4), Persuasion and Documentation, Lie Low, Halloway override paid once.
- Two modes, because both exist in the build:
  - **Ladder:** one wallet, m01 to m05, from the mission select. No days, so no income (`main.js:25–28`).
  - **Chapter:** the world map, m03 (forced day 4), m04, m05.
- Limits: the strategies are plain (a thoughtful player does better). "Partial" is approximated as a loss on the turn limit. The Inquiry mission and Heat 10 are not modelled. Win-rate-by-budget uses 200 seeds. Natural-outcome runs use 120 seeds.

**Win rate by mission budget** (best sim squads, `output/win-rate-by-budget.txt`):

| Mission, squad, route | 0 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|---|---|---|
| m01 C3+D4 Documentation | 0 | 94 | 94 | 94 | 94 | 94 | 94 | 94 | 94 |
| m02 KES+FEN Pressure | 0 | 38 | 38 | 58 | 78 | 78 | 78 | 78 | 78 |
| m02 HAL+KES Pressure | 0 | 28 | 28 | 50 | 61 | 61 | 61 | 61 | 61 |
| m03 HAL+KES Persuasion | 0 | 73 | 81 | 81 | 88 | 88 | 92 | 100 | 100 |
| m03 KES+FEN Pressure | 0 | 69 | 69 | 94 | 97 | 97 | 97 | 99 | 99 |
| m04 HAL+FEN Persuasion | 0 | 57 | 68 | 71 | 71 | 75 | 93 | 97 | 97 |
| m04 KES+FEN Pressure | 0 | 28 | 28 | 90 | 80 | 77 | 77 | 96 | 100 |
| m05 HAL+FEN Persuasion | 0 | 54 | 71 | 77 | 78 | 78 | 78 | 78 | 78 |
| m05 KES+FEN Pressure | 0 | 54 | 54 | 61 | 66 | 68 | 68 | 68 | 68 |

A budget of 0 wins nothing. Budget 5 is the point where most rows stop improving. PC spent on a win is about 2–5, so 5–6 is enough most of the time.

### 5.2 Before (the build)

Wallet in PC. "Start" = when the squad screen opens. "Budget" = mission PC after wages. "End" = after income, unspent PC, payout.

**Chapter (m03 day 4, m04 day 5, m05 day 6)**

| Run | Mission | Start | Squad (wages) | Budget | Result | End |
|---|---|---|---|---|---|---|
| Normal | m03 | 21 | HAL+KES (9) | 6 | win, Pressure | 17 |
| Normal | m04 | 17 | HAL+FEN (9) | 6 | win, Documentation | 8 |
| Normal | m05 | 8 | KES+FEN (10), **loan** | **0** | **lose at once** | 0 |
| Weak | m03 | 21 | KES+FEN (10) | 6 | lose | 6 |
| Weak | m04 | 6 | KES+FEN (10) | — | **BLOCKED** (needs 10, loan gives 8) | — |
| Strong | m03 | 21 | HAL+FEN (9) | 4 | win | 17 |
| Strong | m04 | 17 | HAL+FEN (9) | 4 | win | 14 |
| Strong | m05 | 14 | HAL+FEN (9), override −2 | 3 | win | 5 |

**Ladder (one wallet, m01 to m05)**

| Run | Mission | Start | Squad (wages) | Budget | Result | End |
|---|---|---|---|---|---|---|
| Normal | m01 | 20 | C3+D4 (4) | 6 | win | 19 |
| Normal | m02 | 19 | HAL+KES (9) | 6 | win | 12 |
| Normal | m03 | 12 | HAL+KES (9) | 3 | win | 6 |
| Normal | m04 | 6 | HAL+FEN (9) | — | **BLOCKED** (needs 9, loan gives 8) | — |
| Weak | m01 | 20 | C3+D4 (4) | 6 | lose | 16 |
| Weak | m02 | 16 | KES+FEN (10) | 6 | lose | 0 |
| Weak | m03 | 0 | KES+FEN (10) | — | **BLOCKED** | — |
| Strong | m01 | 20 | C3+D4 (4) | 4 | win | 19 |
| Strong | m02 | 19 | KES+FEN (10) | 6 | win | 13 |
| Strong | m03 | 13 | HAL+FEN (9) | 4 | win | 7 |
| Strong | m04 | 7 | HAL+FEN (9), loan | **0** | **lose at once** | 0 |
| Strong | m05 | 0 | HAL+FEN (9) | — | **BLOCKED** | — |

**Where it breaks.**
- In the ladder, even the strong run is blocked by m05, and the normal run by m04. There is no income, and each win returns only 3–5 PC against 9–10 PC of wages.
- In the chapter the first two missions fit (start 21, then 17). The wallet is 8 at m05, and the deploy either blocks or leaves a 0 PC mission.
- A weak run that loses m03 is blocked at m04 on day 5.
- Chapter m03 on day 4 is the forced day, and Close of Day is blocked on it. On the normal path the wallet is 21 there, so it does not bite in these runs. A wallet under 7 (9 PC wages, minus the +2 loan) would be a hard lock, with no way to close the day.

### 5.3 After (Section 2)

**Chapter**

| Run | Mission | Start | Squad (wages) | Mode | Budget | Result | End |
|---|---|---|---|---|---|---|---|
| Normal | m03 | 23 | HAL+KES (9) | normal | 6 | win | 25 |
| Normal | m04 | 25 | HAL+FEN (9) | normal | 6 | win | 22 |
| Normal | m05 | 22 | KES+FEN (10) | normal | 6 | win | 17 |
| Weak | m03 | 23 | KES+FEN (10) | normal | 6 | lose | 8 |
| Weak | m04 | 8 | KES+FEN | **Directed** | 5 | lose | 7 (Heat 9) |
| Weak | m05 | 7 | KES+FEN | **Directed** | 5 | win, Documentation (payout 1) | 8 (Heat 10) |
| Strong | m03 | 23 | HAL+FEN (9) | normal | 4 | win | 25 |
| Strong | m04 | 25 | HAL+FEN (9) | normal | 4 | win | 28 |
| Strong | m05 | 28 | HAL+FEN (9), override −2 | normal | 4 | win | 25 |

**Ladder**

| Run | Mission | Start | Squad (wages) | Mode | Budget | Result | End |
|---|---|---|---|---|---|---|---|
| Normal | m01 | 20 | C3+D4 (4) | normal | 6 | win | 25 |
| Normal | m02 | 25 | HAL+KES (9) | normal | 6 | win | 24 |
| Normal | m03 | 24 | HAL+KES (9) | normal | 6 | win | 24 |
| Normal | m04 | 24 | HAL+FEN (9) | normal | 6 | win | 19 |
| Normal | m05 | 19 | KES+FEN (10) | normal | 6 | win | 14 |
| Weak | m01 | 20 | C3+D4 (4) | normal | 6 | partial loss (fee 2) | 18 |
| Weak | m02 | 18 | KES+FEN (10) | normal | 6 | lose | 2 |
| Weak | m03 | 2 | KES+FEN | **Directed** | 5 | win, Pressure (payout 2) | 4 (Heat 6) |
| Weak | m04 | 4 | KES+FEN | **Directed** | 5 | partial loss | 4 (Heat 9) |
| Weak | m05 | 4 | KES+FEN | **Directed** | 5 | win, Documentation (payout 1) | 5 (Heat 9) |
| Strong | m01 to m05 | 20, 25, 25, 25, 25 | C3+D4, then KES+FEN, then HAL+FEN | normal | 4–6 | all win | 25, 25, 25, 25, 24 |

The weak runs stay playable with a thin 5 PC budget, no wages and Heat 6–10 (Referred and Inquiry). The wallet barely recovers. That is the squeeze. The strong run sits near the 30 cap, so surplus PC is wasted. If that feels too rich, try fee 5 (5.5).

### 5.4 Many seeds

Natural outcomes (no forced wins or losses), 120 seeds each, same plain strategies (`output/monte-carlo-natural-outcomes.txt`). "Blocked" = the run reached a squad screen it could not confirm. "Directed per run" is the average number of Directed deploys.

| Mode and run | Before: blocked runs | Before: deploys with budget below 4 | After: blocked runs | After: Directed per run |
|---|---|---|---|---|
| Chapter, normal | 42 of 120 | 99 | **0** | 0.43 of 3 |
| Chapter, weak | 88 of 120 | 32 | **0** | 1.07 of 3 |
| Chapter, strong | 40 of 120 | 94 | **0** | 0.32 of 3 |
| Ladder, normal | 120 of 120 | 55 | **0** | 1.19 of 5 |
| Ladder, weak | 120 of 120 | 97 | **0** | 0.78 of 5 |
| Ladder, strong | 120 of 120 | 71 | **0** | 0.83 of 5 |

The scripted "plain" player loses about a quarter of missions, so even the "normal" rows use Directed now and then. A plain player who wins everything never does (Section 2.8, 0 Directed in 100 seeds, both modes). A loss costs about 15 PC (23 to 8 in the weak chapter, 18 to 2 in the weak ladder). A win moves the wallet between +2 and −5. So one loss usually means one Directed assignment later. That is the intended squeeze.

**Sensitivity.**
- **Fee 5 instead of 6** (start 20): winning ladders needed 4 Directed deploys across 120 runs, all at m05 (p10 start 13). Fee 6 needed none (p10 17). So 6 is the smallest fee tried that keeps a plain winning run clear of the fallback. Fee 4 was tried at start 24 only (next item).
- **Start 24 with fee 4:** winning ladders also needed 4 Directed deploys across 120 runs at m05 (p10 start 13), so a higher start does not replace the fee.
- **Levy floor of 5 PC** (Levy cannot take the wallet below 5): no change to any run above. The Directed fallback already covers it, and weak runs are barely touched by Levy because the wallet is already near 0. Not adopted.
- **More than one loan a deploy:** not simulated. Directed covers the same case with a Heat price, so it is not needed.

## 6. Root cause (detail)

1. **Wage load vs income.** m02–m05 cost 9–10 PC a deploy. A win returns 3–5 PC (route payout) and the chapter adds +1 to +3 PC a day. Net about −5 to −7 PC a mission.
2. **No reserve.** A deploy can leave a 0 PC budget. A 0 PC mission cannot win (`pcAtMost 0` loses at the first resolution).
3. **Loan too small.** +2 PC once, only when wages cannot be paid.
4. **Standalone has no income.** The ladder's wallet only falls.
5. **Forced day 4.** `closeDay` refuses on the directed day, so an unaffordable forced m03 has no way out.

## 7. Proposed changes (exact numbers)

| # | Change | Before | After |
|---|---|---|---|
| 1 | Chapter starting wallet | 18 | 20 (same as standalone) |
| 2 | Minimum mission budget (wallet left after wages) | 0 | 5 |
| 3 | Loan trigger | wallet below wages | wallet minus wages below 5; numbers stay +2 PC and +2 Heat |
| 4 | Directorate fee on debrief | none | win +6, partial +2, failure 0 |
| 5 | Directed assignment fallback | none | wages 0, budget 5, Heat +2, fee 0, route payout halved, no refund, refusing operatives excluded |
| 6 | Forced days (m03 day 4, Inquiry) | wallet-gated | same deploy rule as everywhere, so never a dead end |
| 7 | Stepper lower bound | 0 | 1 |
| 8 | Levy floor | none | none (tested, no effect) |
| 9 | Wages, income, route payouts, refusal override, Disturbed penalty | as listed | unchanged |
| 10 | Data rule | none | every mission keeps at least `squad.size` non-refusing operatives |

Not proposed, but needed for the numbers to hold: fix the −1 Heat payout bug and gate or fix Retry (Section 4, rows 1 and 8).

## 8. Questions for Code Monkey 1 (data shape)

1. **Which build and which wallet?** The branch I read (`phase-2.5`, `aa72609`) has the chapter at 18 and standalone at 20. You report 20. Is the pure-data rebuild unpushed? Where is the single source for the starting wallet?
2. **One campaign or two modes?** Is m01 to m05 now one wallet with days between missions, or does the rebuild keep m01–m02 standalone and m03–m05 as the chapter? Section 2.8 gives a curve for each. I need one for the simulation.
3. **Mission record fields.** I need, per mission:
   - `squad.size` and `squad.pool[]`, with `id`, `role`, and either `hired` (key into `wages.hired`) or an explicit `wage`, plus optional `rank`;
   - refusal triggers (`detentionOrdered`, `sanitation`) and which operative refuses what;
   - `forcedOn` (for example `{ "day": 4 }`) in place of the hard-coded `camp.day === 4` at `campaign.js:52`;
   - `heatStart` for standalone play;
   - optional `economy.fee` and `economy.partialWhen` that default to tuning.
   Is `scales.pc.start: 12` still read anywhere? It is dead in campaign play.
4. **Partial.** Is a loss on the turn limit (with PC and Public Order above collapse) acceptable as the default for partial? Can a mission supply its own `partialWhen`?
5. **Deploy record.** Please save, for each deploy: `missionId`, `day`, `squad[]`, `wages`, `loan` (bool), `directed` (bool), `override` (bool), `budgetTaken`, wallet before and after, Heat before and after.
6. **Debrief record.** Please save: `outcome` (win, partial, lose), `route`, `unspent`, `penalties`, `payout`, `fee`, wallet and Heat after. The sim needs `outcome`.
7. **Debrief order.** Section 2.4 order is unspent, payout, fee, cap 30. Today the wallet cap applies only to the sum of unspent and payout (`metrics.js:182–186`). Is it simple to apply it once, last?
8. **Retry.** `result.js:51` replays with the old budget and the debrief runs again. Does that create PC? Should Retry be removed in campaign mode, or re-charge wages and budget?
9. **Heat helpers.** `applyHeatGain` clamps negative gains to 0 (`metrics.js:78`), so Documentation's −1 Heat never lands. Will there be a separate `reduceHeat`? Should loan, payout and mission Heat count toward `heatGainedToday` and the +3 cap?
10. **Directed assignment hook.** Is there one place (the squad screen) where `normalOK` can be evaluated for every legal squad and the Directed option added? Can the forced-day and the future Inquiry mission use it?
11. **Extra Heat sources.** Keep `campaign.js:293–316` (+1 failed, +1 Alarmed finish, +1 Compliant)? U1.4 cut them. They feed Levy. I have left them in the simulation as built.
12. **Test hooks.** Can the campaign simulation call the deploy rule and debrief with no DOM, so Section 2.8's acceptance checks run in `tests/`?

## 9. Open for Jeff and NWB

- Fee, loan and Directed wording on screen (placeholders: "fee", "Directed"). NWB owns the labels. The loan Heat stays "Interest" and the Watched charge stays "Levy · Watched".
- Whether the Directed Heat should be +2 or higher.
- Whether the strong run feels too rich at fee 6 (fee 5 is the fallback).
- The extra Heat sources in Section 4, row 6.

## 10. Design-doc append (ready to paste)

Append at the end of `Compliance-Design-Document.md`, after a backup copy (`Compliance-Design-Document.backup-YYYY-MM-DD-HHMM.md`). Only after Jeff chooses these numbers.

```markdown
---

## Economy pass 01 (6 Dec 2026)

**Status: Proposed (Board-game-designer), pending Jeff's choice and agreement with Code Monkey 1.** These are config values, not final. They keep the first-pass wages, income, Levy, route payouts and loan numbers, and add the missing floor under them. Source: `design/economy-audit-01.md`.

### E1.1 Why

From m02 on a deploy costs 9 or 10 PC in wages (two of the three named hires). A won mission returns about 4 PC in route payout, and a chapter day adds +1 to +3 PC. The wallet fell about 5 to 7 PC a mission, nothing reserved a mission budget, and a forced mission could not be skipped. A playtest could not start a later mission.

### E1.2 Wallet and budget (Proposed)

- Starting wallet is **20 PC** for standalone play and for the chapter.
- A normal deploy must leave at least **5 PC** for the mission budget (`minBudget`). The player may then take less than 5, down to 1.
- The Directorate loan stays **+2 PC and +2 Heat**, once per deploy. It is now offered whenever the wallet minus wages is below 5, not only when wages cannot be paid. The loan Heat is still "Interest".
- Wallet cap 30, mission budget up to 12, and mission maximum 20 are unchanged.

### E1.3 Directorate fee (Proposed)

At the debrief, after unspent PC and any route payout, the Directorate pays a fee: **win +6, partial +2, failure 0**. Partial is a loss on the turn limit with PC and Public Order above collapse (placeholder; a mission may define its own). The wallet is capped at 30 after the fee. Route payouts are unchanged (Persuasion +4, Documentation +3 and −1 Heat, Pressure +5 and +2 Heat).

### E1.4 Directed assignment (Proposed)

If no legal squad can deploy normally even with the loan, a **Directed assignment** is offered. It is never offered when a normal deploy is possible.

- The player picks any legal squad. An operative who refuses the mission cannot be picked, and the override is not offered.
- Wages are 0. The Directorate supplies a **5 PC** mission budget. The wallet does not change, and unspent budget is not returned.
- Heat **+2** at deploy, through the daily cap.
- No fee. Route payout is halved, rounded down (Persuasion +2, Documentation +1, Pressure +2). The Heat parts of the payout are unchanged.
- It can be used as often as needed. Heat is the limit: Heat 10 forces an Inquiry mission, which is itself a Directed assignment.
- The forced day-4 mission and the Inquiry mission use this same rule, so a forced day is never a dead end.

### E1.5 Refusals (Proposed)

The override (+2 PC, once per campaign) stays, and is never required to start a mission. Every mission must keep at least as many non-refusing operatives in its pool as its squad size (m05 without Halloway: Kessler and Fennick).

### E1.6 Target and checks

A plain run that wins every mission never needs the loan or a Directed assignment. Median wallet at the start of m01 to m05 is 20, 25, 24, 24, 22 (standalone) and, for m03 to m05 on days 4 to 6, 23, 24, 25 (chapter). A weak run is squeezed by Heat and a thin 5 PC budget, and is never blocked.

> **Supersedes:** the wage and loan clause of U1.7 (L1586) for when the loan is offered; the chapter wallet of 18 in `test-missions-proposal.md` L76 (becomes 20); the "suggested PC" note in U2.13 (L1817) only in that it is now at least 5 on a normal deploy. Wages (U2.14), income (U1.8) and Levy (U2.7) are unchanged.
```
