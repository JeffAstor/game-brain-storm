# Compliance: Mission redesign 01 (m01–m05)

**Author:** Board-game-designer. **Date:** 6 Dec 2026 (Europe/London).
**Status:** PROPOSAL for Jeff to review. Nothing here has been applied. The design doc, the mission data and the code are untouched.
**Builds on:**
- `narrative/mission-arc-for-bgd-01.md` (NWB): the arc, the names and the twists.
- `design/economy-audit-01.md`: every economy number.
- The current build `JeffAstor/game-brain-storm`, branch `phase-2.5`, commit `aa72609`, read from the local copy at `/workspace/economy-audit-tmp/...`.

**Example data:** `design/mission-data-proposal/m01.json` … `m05.json` and `schema.md`. A generator with built-in checks is kept at `/workspace/mission-redesign-work/build_missions.py`.

**Hard rule kept: no new mechanics.**
- Every action, check and effect below is already in the rules: the Update 1 and Update 2 numbers, the cards, the shared verbs, Leverage, Observe, Tags, Alert, Heat, Public Order, the location deck, consequence and personal cards, refusals and endings.
- What is new is **structure**: a mission is now several boards joined by doors. Section 1.2 lists exactly what that structure needs. Anything the data format must add is listed under *Format needs for Code Monkey 1* (Section 9).

---

## 0. Why the old missions were boring, in one paragraph

Each old mission is one room in which three win routes sit side by side and never meet:
- You pick the route at the briefing, walk to its NPC and roll until it lands.
- Nothing you learn changes the odds anywhere else.
- Nothing forces two things to happen at once.
- Most props are decoration, and most NPCs are a stat line.

The redesign keeps the three routes but **spreads them across 2–4 locations**. That forces the player to:
- **split the squad** (two operatives, three or four places);
- **choose an order** (information in one place changes the odds in another);
- **race a clock** (an NPC moves, a door closes or a speech starts on a known turn);
- **commit before the twist** (each mission's twist lands mid-mission, after some choices are already made).

---

## 1. Shared rules for multi-site missions (structure only)

### 1.1 What a mission is now
- **A mission map** (the route picker) shows 2–4 **locations**. Each location is a site inside one district (Tenement Row, Dockside or Civic Centre).
- **Each location is its own small board** (6×4 to 10×8), with its own NPCs, props and **its own Alert (0–5)**. Design 2.2 already says "one Alert meter per location"; this is the first time it matters. Warehouse 3 is the 8×7 painting.
- **One per mission:** Public Order (from district Unrest), the PC budget, the turn limit and the win, partial and lose conditions. Heat stays on the campaign.

### 1.2 Moving between locations
- Each location lists its **links** (connections). Each link has a door cell on this board and an arrival cell on the other.
- **Travel = the world-map Travel rule ("travel costs time", Design 2.9), at site scale.**
  - From anywhere on the board, an operative spends **their whole turn** (Move and Directive) to take a link.
  - They arrive on the arrival cell at the start of the next turn. A 2-turn link means they arrive one turn later.
  - So a 1-turn link costs exactly one operative-turn. Board distance never decides whether a plan is possible.
- **Links can be:**
  - **locked**, opened with the usual door cards: *Ask for the Key* (from anywhere), *Pick the Lock*, *Force the Door* or *Back Channels* (these three while adjacent to the door cell);
  - **closed to arrivals after a turn**, like opening hours (Design 2.9: "some locations have opening hours"). Anyone already inside may finish and leave;
  - **two turns long** (m05's walk to Ash Row);
  - **watched**, so arriving in a guard's view is a covert action seen: +1 Alert (the existing `covertSeen` source).
- **Items travel with whoever carries them.** Hand over works only on the same board.
- **Alert does not travel on its own.** It moves only through a scripted link, such as the tannoy, a telephone or a Gossip NPC, and each mission lists those. That keeps every Alert change readable.

### 1.3 Information carries across the mission
- *Observe Closely*, reading a prop that `reveals`, and Surveil Site all put NPCs **on file for the whole mission**, wherever they stand. Resolve "stays known" (Design 2.4).
- **Leverage** items (the credit book, Requisition 7, the inbound log) work against their named NPC in any location.
- **Recorded** (Solt's *As Minuted*) lasts for the rest of the mission, in every location.

### 1.4 The squad comes from your own staff
- **Squad size stays 2** in every mission. Two operatives across three or four places is the tension; a third would dissolve it.
- **Every squad is picked from the player's own roster.** There are no per-mission pools.
- **The roster:**
  - It starts with four people: Halloway and three standard officers.
  - It grows at set points: Kessler before m02; Solt or Fennick (player's pick) before m03; the other before m04.
  - Section 5 has the details.
- **The standard officers stay useful all chapter.** They are cheap (wage 2), never refuse, rank up like anyone else, and are always the floor under the "at least two non-refusers" rule.

### 1.5 Outcomes (all missions)
- **Success:** any win route completes.
- **Partial:** each mission's own `partial` condition is true at the turn limit. This answers the audit's question 4 with a per-mission `partialWhen`.
- **Failure:** anything else. Per the audit, PC 0 and Public Order collapse are always failures.

### 1.6 Economy (every mission; from `economy-audit-01.md` §2, unchanged)

| Item | Value |
|---|---|
| Chapter starting wallet | 20 |
| Wages | Unchanged: standard 2; HAL 4; KES 5; FEN 5; Solt 4 (+1 a rank, hired cap 6) |
| Joining fee | 0 for the scheduled joins (the Desk assigns them; their cost is their wage). An extra standard recruit costs 2 PC at any Staff Office. |
| Minimum budget after wages | 5 |
| Loan (Advance) | +2 PC, +2 Heat (Interest). Offered when wallet − wages < 5. |
| Directed assignment fallback | Wages 0. The Directorate supplies 5 PC. Heat +2. No fee. Route payout halved. Unspent PC is not returned. |
| Directorate fee on debrief | Success +6, partial +2, failure 0 |
| Route payout (success only) | Unchanged: Persuasion +4; Documentation +3 and −1 Heat; Pressure +5 and +2 Heat |
| Failure Heat | +1 (as the build does now) |
| Daily income and Levy | Unchanged |
| Refusal override | +2 PC, once per campaign. Never needed to start a mission. |

There is **no per-mission entry fee**. The only per-mission numbers are the outcome conditions (`economy.partialWhen`).

**Target curve.** The audit's ladder target is the reference: wallet at the start of m01 20, m02 25, m03 24, m04 24, m05 22.

**Roster check** (`/workspace/mission-redesign-work/econ_sim3.py`). This is a deterministic ladder with this roster and the two m03 prep days. It assumes a plain player spends **3 PC** of budget per mission, which is more than the audit's plain strategies used, so it is pessimistic. Wallet at the start of each mission:

| Run | m01 | m02 | m03 | m04 | m05 | Notes |
|---|---|---|---|---|---|---|
| Plain, all wins | 20 | 20 | 20 | 19 | 13 | Never needs the loan |
| Plain, spends 4 PC a mission | 20 | 19 | 18 | 16 | 9 | Settling the Favour (−3 PC) puts Halloway + Solt on the loan for m05. Leaving Halloway home, or taking a standard officer, avoids it. This is the intended squeeze. |
| Mediocre (partial, win, fail, partial, win) | 20 | 12 | 13 | — | — | Uses the loan or a Directed assignment from m03; Heat 10 by m05. Never blocked. |
| Losing everything | — | — | — | — | — | Directed from m02 on. Never blocked. |

**For CM1's simulation:** the audit's acceptance checks 1–7 apply unchanged. Section 10 adds the roster checks.

---

## 2. Map tables (for NWB and Code Monkey 1)

**Ids are final for this proposal.** The values come from the JSON in `mission-data-proposal/`; the full per-mission design is in Section 3.

**How to read the tables:**
- NPC stats read **Compliance % / Resolve / Tags**.
- Connections show turns in transit.
- Outcome branches are in each mission's box under the table.

#### m01 map table: Form 14-B

| Location id | Site | Purpose / checks | NPCs (Compliance / Resolve / Tags) | Alert start | Props → use | Connections |
|---|---|---|---|---|---|---|
| `housing_office` | Municipal Housing Office | Documentation: Register 9-C and Draskovic's countersignature. The counter flap is the gate. | `ostrova` Clerk Ostrova: 40% / L / Housing, Gossip<br>`draskovic` Supervisor Draskovic: 20% / H / Party<br>`ho_guard` Office Guard: 60% / M / Security (guard) | 1 | **Counter flap**: Locked. Opens with Ostrova's key (Ask for the Key at 50%+), Pick the Lock, Force the Door (+1 Alert, PO risk) or Back Channels.<br>**Records cabinet**: Holds Register 9-C. Search (covert; guard watch makes it a step worse).<br>**Draskovic's desk**: Countersign Register 9-C here while Draskovic is at it. Paper card.<br>**Staff rota**: Read the Roster: puts the guard on file, cancelling his watch for the mission.<br>Item **Register 9-C**: Documentation route: carried to Draskovic's desk and countersigned. | → `block7_stairwell` (1 turn)<br>→ `bread_line` (1 turn) |
| `block7_stairwell` | Block 7, Stairwell C | Persuasion: the tenants' declaration. Vey's meeting convenes here on turn 6. | `vey` Hanna Vey: 10% / M / Tenants, Influence 2<br>`landing3` Tenants, Landing 3: 30% / M / Tenants<br>`landing5` Tenants, Landing 5: 25% / L / Tenants, Gossip | 0 | **Heating notice**: Read: puts Vey and both landings on file (Resolve known) and shows the turn-6 meeting. | → `housing_office` (1 turn)<br>→ `bread_line` (1 turn) |
| `bread_line` | Co-operative Store No. 9 | Pressure: the store's credit book is Leverage on Draskovic, who queues here at lunch (turns 4–5). Gossip travels from here. | `kral` [NWB] Store manageress: 50% / L / Co-op<br>`queue` The Bread Line: 35% / L / Tenants, Gossip | 0 | **Queue rope**: Blocks movement: the only way to the cash desk is past the queue (the Bread Line sees it). Reassure the Queue here raises Public Order.<br>**Cash drawer**: Locked. Holds the credit book. Kral's key at 50%+, or Pick the Lock (covert; the Bread Line is Gossip, so a failure spreads).<br>Item **Co-op credit book**: Leverage on Draskovic (−1 risk step, ignores Resolve). Needed for Order the Declaration. | → `housing_office` (1 turn)<br>→ `block7_stairwell` (1 turn) |

**Objective and outcome branches (8 turns; start: `housing_office`):**
- **Success, Persuasion:** Block 7 has declared.
- **Success, Documentation:** Register 9-C is countersigned.
- **Success, Pressure:** Draskovic has ordered the declaration.
- **Partial:** Half the block has declared.
- **Failure:** anything else at the turn limit, PC 0 or Public Order collapse.

#### m02 map table: The Annual Wellness Inspection

| Location id | Site | Purpose / checks | NPCs (Compliance / Resolve / Tags) | Alert start | Props → use | Connections |
|---|---|---|---|---|---|---|
| `loom_floor` | Loom floor and foreman's booth | The junction. The foreman watches it from the booth. The time clock tells you who is who. | `foreman` [NWB] Mill foreman: 45% / M / Management | 0 | **Time clock**: Read the time cards: puts Petra and both worker tables on file (Resolve known) before you reach the canteen.<br>**Foreman's booth**: Raised: the foreman's watch covers the loom floor. Talk him to 60% and he stops watching. | → `canteen` (1 turn)<br>→ `locker_room` (1 turn)<br>→ `kitchen` (1 turn) |
| `canteen` | The canteen | Persuasion: the canteen vote. Petra speaks here on turn 5. | `table_a` Workers, table A: 30% / L / Union<br>`table_b` Workers, table B: 30% / M / Union<br>`petra` Petra Lind: 15% / H / Union, Influence 3 (arrives T2)<br>`vey` Hanna Vey: 25% / M / Tenants, Union, Influence 2<br>`watchman` Mill watchman: 60% / M / Security (guard) | 0 | **Tannoy**: Scenery with a job: carries the turn-3 announcement (the twist) to every location. | → `loom_floor` (1 turn)<br>→ `kitchen` (1 turn)<br>→ `locker_room` (1 turn); locked |
| `kitchen` | The kitchen | Documentation (the cook) and the soup. The soup is served on turn 3. | `rusk` Bea Rusk: 50% / L / Kitchen, Gossip | 0 | **Soup cauldron**: Food prop for Administer Restorative Tonic until the soup is served (end of turn 2). After that it is scenery.<br>**Canteen Requisition 7**: Search: Requisition 7 (Leverage on Rusk: the stew is short-weight). Makes the hygiene report a step safer and ignores her Resolve.<br>Item **Canteen Requisition 7**: Leverage on Bea Rusk for the hygiene report. | → `loom_floor` (1 turn)<br>→ `canteen` (1 turn) |
| `locker_room` | Locker room and union board | Information: Petra's speech notes. The quiet way into the canteen. | — | 0 | **Union board**: Read: Petra's notes. Sets notesRead (the twist, early) and puts Petra on file. (Fennick is not on staff yet in m02, so there is no photograph here.) | → `loom_floor` (1 turn)<br>→ `canteen` (1 turn) |

**Objective and outcome branches (7 turns; start: `loom_floor`):**
- **Success, Persuasion:** The canteen votes to report its wellness accurately.
- **Success, Documentation:** Bea Rusk has signed the hygiene report.
- **Success, Pressure:** Petra Lind is not in the canteen.
- **Partial:** The vote of thanks is postponed.
- **Failure:** anything else at the turn limit, PC 0 or Public Order collapse.

#### m03 map table: Quarterly Reallocation of Optimism

| Location id | Site | Purpose / checks | NPCs (Compliance / Resolve / Tags) | Alert start | Props → use | Connections |
|---|---|---|---|---|---|---|
| `the_tally` | The Tally | Information. The foreman's cousin knows which crate and keeps a key to the yard gate. | `mirek` [NWB] Foreman's cousin: 40% / L / Dockers, Gossip<br>`off_shift` Dockers off shift: 35% / M / Dockers | 0 | — | → `quay` (1 turn)<br>→ `registry` (1 turn)<br>→ `warehouse3` (1 turn); locked<br>→ `warehouse3` (2 turns) |
| `registry` | Harbour Registry | Documentation: Manifest D-40 is amended at the desk with the inbound log in hand. Closes after turn 4. | `varga` [NWB] Customs clerk: 45% / M / Customs | 0 | **Manifest cabinet**: Search: Manifest D-40. Needed in hand for the amendment.<br>**Registry desk**: Amend the Register here: Manifest D-40 + the inbound log (or the Crate 17 forms) in hand = route complete.<br>Item **Manifest D-40**: The document the Documentation route amends. | → `the_tally` (1 turn); closes after T4<br>→ `quay` (1 turn); closes after T4 |
| `warehouse3` | Warehouse 3 | Persuasion: Brannock signs the figure in his office. Crate 17 is here. | `brannock` Brannock: 35% / M / Dockers, Influence 2<br>`wh_guard` Yard guard: 60% / M / Security (guard)<br>`dockers` Dockers, Warehouse 3: 30% / M / Dockers | 0 | **Crate 17**: Search (covert): Completed Forms, Block 7. Works in place of the inbound log at the Registry desk. Removes the turn-5 split.<br>**Crane**: Blocks sight. The turn-5 script lifts Crate 17 with it.<br>Item **Completed Forms, Block 7**: Substitutes for the inbound log at the Registry desk; feeds the m04 dossier text. | → `the_tally` (1 turn)<br>→ `quay` (1 turn)<br>→ `the_tally` (2 turns) |
| `quay` | The quay edge | Pressure: Nyland holds the inbound log (Leverage on Brannock). Where the lights don't reach. | `nyland` Nyland: 20% / L / Black Market | 0 | **Bollards**: Blocks sight along the quay: approach Nyland unseen from the west.<br>Item **Inbound log, Warehouse 3**: Leverage on Brannock (Pressure), or the document the Registry amendment needs (Documentation). Take the Ledger, Copy Document, or Detain Nyland and pick it up. | → `the_tally` (1 turn)<br>→ `warehouse3` (1 turn)<br>→ `registry` (1 turn); closes after T4 |

**Objective and outcome branches (8 turns; start: `the_tally`):**
- **Success, Persuasion:** Brannock signs the figure.
- **Success, Documentation:** Manifest D-40 records the optimism as received.
- **Success, Pressure:** Brannock has been ordered to find the figure.
- **Partial:** The paperwork is in hand. The figure is not.
- **Failure:** anything else at the turn limit, PC 0 or Public Order collapse.

#### m04 map table: Lost Property

| Location id | Site | Purpose / checks | NPCs (Compliance / Resolve / Tags) | Alert start | Props → use | Connections |
|---|---|---|---|---|---|---|
| `concourse` | The concourse | The hub. Departures board, crowd, transport police. Every route passes through here. | `crowd` Commuters: 30% / M / Transit<br>`police` Transport police sergeant: 70% / M / Security (guard) | 2 | **Departures board**: Read: puts Haldane on file and shows her train's turn (6, or 7 after a Delayed Train).<br>**Tannoy**: Scenery with a job: the turn-3 'brown briefcase' call and the location-deck lines. | → mission exit<br>→ `lost_property` (1 turn)<br>→ `platform2` (1 turn) |
| `lost_property` | Lost Property hatch | The dossier is on the shelf. The clerk releases it against a claim ticket. | `ostrova` Clerk Ostrova (transferred): 55% / L / Transit, Gossip | 1 | **Shelves**: Holds the brown briefcase. Released to whoever presents a claim ticket at the hatch (or Search, covert, behind the clerk's back).<br>**The hatch**: Present the claim ticket here (Present Directive at the clerk while carrying it): the clerk releases the briefcase.<br>Item **Brown briefcase (dossier)**: The object of every route. Reading it (pick up, or Copy Document) is the twist. | → `concourse` (1 turn)<br>→ `stationmaster_office` (1 turn); locked |
| `platform2` | Platform 2 | Iris Haldane waits for her train. Pressure lives here, at a price. | `haldane` Iris Haldane: 0% / H / Foreign | 1 | **Bench**: Cover: an operative sitting here is not watched by Haldane (she watches the barrier). | → `concourse` (1 turn) |
| `stationmaster_office` | Stationmaster's office | Persuasion (Pohl) and Documentation (the claims book). | `pohl` Stationmaster Pohl: 40% / H / Transit, Party, Influence 2 | 0 | **Claims book**: Amend the Register here, carrying the dossier and the claim ticket: the dossier is entered as 'claimed by owner'.<br>**The station clock**: Read: shows the turn the Committee would arrive if Heat reached 10 (the crisis clock), and puts Pohl on file. | → `lost_property` (1 turn) |

**Objective and outcome branches (7 turns; start: `concourse`):**
- **Success, Persuasion:** Pohl declares the dossier never received.
- **Success, Documentation:** The dossier is entered as claimed by its owner.
- **Success, Pressure:** The only outside witness is in custody. The dossier is held as evidence.
- **Partial:** The dossier is retrieved. It is not filed.
- **Failure:** anything else at the turn limit, PC 0 or Public Order collapse.

#### m05 map table: Exit Interview

| Location id | Site | Purpose / checks | NPCs (Compliance / Resolve / Tags) | Alert start | Props → use | Connections |
|---|---|---|---|---|---|---|
| `function_room` | Function room | Persuasion: Ivo and Dorota. Lenz watches. The speech starts on turn 3. | `ivo` Ivo Marek: 25% / H / Ministry, Ash Row<br>`dorota` Dorota Marek: 50% / L / Ministry, Ash Row<br>`lenz` Deputy Secretary Lenz: 60% / M / Party, Influence 2<br>`guests` Ministry guests: 40% / L / Ministry, Gossip | 1 | **The cake**: Food prop: Administer Restorative Tonic is possible here (it is the only food prop).<br>**'37 Years of Faithful Filing'**: Scenery with a job: the turn-3 speech is given under it; Read gives the list of thanked names (the twist, one turn early). | → `bar_cloakroom` (1 turn)<br>→ `back_alley` (1 turn)<br>→ `ash_row_archive` (2 turns) |
| `bar_cloakroom` | Bar and cloakroom | Information (the bartender), Ivo's coat (his copy), and the club telephone Lenz wants. | `bartender` [NWB] Bartender: 40% / L / Gossip, Informant | 0 | **Ivo's coat**: Search (covert): Ivo's copy. If it is taken, a lost mission becomes a partial: he leaves with nothing.<br>**Club telephone**: Lenz's turn-4 call is made here. An operative standing on it blocks the call; Radio Report from here reveals the Ash Row archive.<br>Item **Carbon copies, Ash Row**: Ivo's proof. Taken: he leaves with nothing (failure becomes partial). Kept by him: the ending text says a copy reached the Committee Annex. | → `function_room` (1 turn)<br>→ `back_alley` (1 turn) |
| `back_alley` | Back alley | Pressure, quietly. The taxi waits here from turn 6. | — | 0 | **Lamp**: The only light. Operatives more than 2 squares from it cannot be seen from the fire door.<br>**Taxi**: Arrives turn 6. Ivo reaching it ends the mission (failure, or partial if his copy was taken). | → `function_room` (1 turn)<br>→ `bar_cloakroom` (1 turn) |
| `ash_row_archive` | Records Office, Ash Row – the Archive | Documentation: Register 9-C. Ivo's empty desk. Two turns from the club. | `duty_clerk` Duty Clerk: 50% / L / Civic | 0 | **Register 9-C cabinet**: Search: Register 9-C.<br>**Ivo's desk**: Amend the Register here: 'transfer reclassified: deceased, administrative error'. Read the nameplate: Ivo's Resolve on file.<br>Item **Register 9-C**: The Documentation route. | → `function_room` (2 turns) |

**Objective and outcome branches (6 turns; start: `function_room`):**
- **Success, Persuasion:** Ivo signs a voluntary memory-relinquishment affidavit.
- **Success, Documentation:** Register 9-C records the transfer as deceased, administrative error.
- **Success, Pressure:** Ivo did not reach the taxi.
- **Partial:** Ivo left. His copies did not.
- **Failure:** anything else at the turn limit, PC 0 or Public Order collapse. Also if Ivo reaches the taxi without the partial condition.

---

## 3. The five missions

Each mission below has:
- the goal;
- the map;
- why order and route matter;
- the decisions;
- the twist;
- who and what matters;
- what was cut;
- the [NWB] hooks.

The economy is the same for every mission (Section 1.6), so only the outcome conditions are listed.

### 3.1 m01 – Form 14-B (Tenement Row; ladder 1)

**Goal.** Block 7 must declare its enthusiasm for the heating schedule (off), in writing, by Friday. **8 turns.**
- **Success:** any route.
- **Partial:** Block 7 at 50%+ site Compliance.
- **Failure:** anything else.

**Squad.** 2 from the starting staff: Halloway and the three standard officers (Paper, Scout, Enforcer). All four have a job here, so the pick is real.

**Pays off from earlier.**
- **The staff.** This is the first job for the people the player keeps all chapter. Whoever completes the route goes "in the box" (`m01.box`), and that code comes back in m04 and m05.
- **Register 9-C.** If the player did the m00 tutorial, this is the same book. The countersignature page carries the keeper's initials, "I.M." (text only).

**Map (3 locations, all 1 turn apart; a triangle).**
- `housing_office`: the **Documentation** site.
  - Register 9-C is in the records cabinet behind the counter flap.
  - Draskovic signs only at his own desk.
- `block7_stairwell`: the **Persuasion** site.
  - Vey and two landings of tenants.
  - The meeting convenes on turn 6.
- `bread_line`: the **Pressure** site.
  - The Co-op's credit book is the Leverage on Draskovic: he owes the store.
  - Draskovic queues here for lunch on turns 4–5.

**Why order and route matter.**
- **Draskovic moves.** He is at his desk on turns 1–3 and 6–8, and in the bread line on turns 4–5. That creates two Documentation windows:
  - Early: open the counter flap (turn 1), take the register (turn 2), get the countersignature (turn 3). One roll each, no slack. Only the right pair can do it: Paper + Scout, or Paper + Halloway via Ostrova's key.
  - Late: from turn 6. But that is when the meeting convenes in the stairwell.
- **The credit book is in the bread line, behind a queue that is Gossip.**
  - A failed action there spreads to the stairwell (a scripted Gossip link: Block 7 −5).
  - Pressure on Draskovic while he queues (turns 4–5) is fast. But a failed *Order the Declaration* in front of the queue becomes a scuffle: the operative is Hurt, Public Order −1, and Gossip spreads.
- **Info changes odds elsewhere:**
  - The staff rota cancels the office guard's watch, so the cabinet Search is no longer a step worse.
  - The heating notice puts Vey and both landings on file.
  - *Observe Closely* on Draskovic shows that his 20% hides **High** Resolve. Talking him round is a trap; the credit book's Leverage ignores Resolve.

**Decisions.**
1. **Which two roles?**
   - Paper + Scout is the early Documentation dash.
   - Talker + Enforcer is the credit book and the order.
   - Halloway + anyone is the stairwell: *Carbon Copy* across the two Tenants landings.
2. **Hold the stairwell on turn 6, or not.**
   - The meeting convenes unless Vey is quiet (50%+) or an operative stands in the stairwell. If it convenes: Vey's Influence +1, and Block 7 −10.
   - Holding it ties up one operative for a turn you need elsewhere.
3. **After the twist, take the easy Persuasion or not** (see the twist).

**Twist (turn 4): "Every flat. In ink."**
- Vey hands out pens. Unless the Pressure route is already complete, a script moves Vey +30 (to 40%+, quiet once she reaches 50) and both landings +10, and her undermining stops.
- Persuasion is suddenly easy. But **212 signatures prove that Block 7 is occupied, and an occupied block must be heated.**
- **Price:** a Persuasion win after the twist seeds the **Heating Schedule Query** (Tenement Row Protest card), drawn at the Staff Office before m02: pay 1 PC, or m02 starts at Public Order −1.
- *Observe Closely* on Vey reveals the plan early ("Every flat. In ink."), so a careful player can choose before turn 4.

**Who and what matters.**

| Thing | Why it is here |
|---|---|
| Halloway (Talker) | *Smooth* (his first failed Talker card raises no Alert) in a Gossip-heavy mission; *Carbon Copy* across the Tenants landings; *Ask for the Key* (Ostrova at 50%: the counter flap; Kral at 50%: the cash drawer), *Present Directive* in the stairwell, *Reassure the Queue* (Public Order in the bread line) |
| Paper | *Countersign Register 9-C* (the only Documentation finisher) |
| Scout | *Observe Closely* on Draskovic (the trap) and on Vey (the twist); *Pick the Lock* (counter flap or cash drawer); *Copy Document* on the credit book (Leverage without taking it) |
| Enforcer | *Order the Declaration* (Pressure); *Force the Door* on the counter flap (loud) |
| Counter flap | The gate to the Documentation route. Four ways through, each with a different cost. |
| Records cabinet / Register 9-C | Documentation |
| Draskovic's desk | Where the countersignature must happen. It ties the route to his schedule. |
| Staff rota | Cancels the guard's watch |
| Heating notice | Puts the stairwell on file |
| Queue rope | Forces the walk to the cash desk past the Gossip queue |
| Cash drawer / credit book | Pressure's Leverage |
| Office guard | Makes the Search covert and therefore risky |

**Cut / reworked against the old m01.**

| Old | Now | Why |
|---|---|---|
| One 8×6 room | Three sites | Order and routing |
| Turn-1 "notice is posted" | Cut. The notice is a prop you read in the stairwell. | It was a timer with no effect (NWB pointless #7). |
| Ledger in Draskovic's desk | The Co-op credit book, in the bread line | Reason to travel. Pressure now lives where Gossip is. |
| Rubber stamp item | Cut | Never used |
| Lunch "office unattended for 1 turn" | Draskovic physically moves to the bread line for turns 4–5 | The schedule creates the two Documentation windows and the Pressure window. |
| Tenants' meeting −10 | Kept, now avoidable (hold the stairwell, or quiet Vey) | It was an unavoidable tax. |
| Stairwell scuffle on failed Pressure | Kept, now a queue scuffle with Gossip | Same mechanic, now with a reason. |
| Persuasion at 70% of the whole office | 70% of **Block 7** | The tenants declare, not the clerks. |

**[NWB] hooks.**
- Briefing (Notice / Situation / Instruction).
- Store manageress name.
- Vey's notes line on Observe.
- Draskovic's lunch lines.
- Pens line.
- Queue scuffle line.
- Per-route debriefs. Per NWB: the route decides whose name is on the form (212 tenants / Draskovic's countersignature / the operative who spent the Leverage).
- Partial and failure lines.

---

### 3.2 m02 – The Annual Wellness Inspection (Tenement Row, Mill No. 4; ladder 2)

**Goal.** Mill No. 4's wellness figure must come down before it is reported. **7 turns.**
- **Success:** any route.
- **Partial:** the vote of thanks is postponed (an Enforcer *Cite Protocol 14-B* succeeds on Petra on turn 5).
- **Failure:** anything else.

**Squad.** 2 from the roster. **Kessler joins before this mission:** the Desk sends him because detention is ordered.
- **Detention is ordered for Petra Lind** (`detentionOrdered: true`). **Halloway refuses** unless the once-per-campaign override is paid (+2 PC).
- This is the first hire screen, and the first time the override matters (Section 6, answer 2).

**Pays off from earlier.**
- **Hanna Vey (a person).** She works at the mill, and m01 sets her start:
  - m01 Persuasion: she signed, so 60% and quiet. She bridges Tenants and Union for *Carbon Copy*.
  - m01 Documentation: 25%.
  - m01 Pressure or failure: 10%, Influence 3, and she undermines table A each turn.
- **The heating (a choice).** If m01's Persuasion seeded the Heating Schedule Query, it was drawn at the Staff Office before this mission. If unpaid, this mission starts at Public Order −1.
- **Halloway (an operative).** The man you have used since m01 refuses this order. Is he worth the campaign's only override?

**Map (4 locations).**
- `loom_floor`: the junction, where the squad starts.
  - The foreman watches it from his raised booth (watch radius 3). Covert work in his view is a step worse until he is talked to 60%.
  - The **time clock** puts Petra and both worker tables on file before you reach them.
- `canteen`: the **Persuasion** site.
  - Two Union worker tables and the watchman.
  - Petra arrives with the lunch bell on turn 2 and speaks on turn 5.
  - **Hanna Vey works here** (Tenants and Union). Her start depends on m01; see the payoff below.
- `kitchen`: the **Documentation** site (Bea Rusk and the hygiene report) and the soup.
  - The cauldron is a food prop only until the soup is served at the end of turn 2.
  - The clipboard holds **Canteen Requisition 7**, Leverage on Rusk (the stew is short-weight).
- `locker_room`: information.
  - Petra's speech notes on the union board.
  - A side door into the canteen that bypasses the loom floor. It opens from this side only.

**Why order and route matter.**
- **Poison has to happen on turn 2.**
  - The kitchen is one link from the loom floor, so the earliest arrival is turn 2.
  - The soup is served at the end of turn 2.
  - **That is before the twist** (turn 3).
- **The twist can be learned early** only in the locker room, which is also first reachable on turn 2.
  - A reading on turn 2 resolves in the same phase as the tonic. One turn cannot both teach you the truth and act on it.
  - *Observe Closely* on Petra (a dossier line) once she arrives on turn 2 is also too late for the soup.
  - **The tonic is always a blind choice.** That is the point.
- **The canteen vote needs Petra on file and Union targets together:**
  - Halloway's *Carbon Copy* hits a second Union NPC in the same room, rolled one step better. That is why he is worth the override.
  - The time clock (loom floor) puts them all on file first.
- **The hygiene report:**
  - It is a Paper card. No Paper hire exists yet, so take a standard Paper operative, or carry it off-role (+1 risk step).
  - Requisition 7 (Leverage) gives −1 step and ignores Resolve. That pays for the off-role step exactly: a clean, designed trade.

**Decisions.**
1. **Pay the override for Halloway, or not.**
   - Paying spends 2 PC and the campaign's only override, so Fennick cannot be overridden into m05's Sanitation assignment later.
   - Not paying leaves Kessler (Detain) and the three standard officers. The Security Officer carries Poison and *Cite Protocol*.
2. **Turn 1–2: kitchen or locker room?**
   - The kitchen: soup, Requisition 7, Rusk.
   - The locker room: the truth.
3. **Turn 5: let Petra speak, or stop her?**
   - Stopping her means Detain (as ordered), the tonic (already in the soup) or *Cite Protocol 14-B* (postpone: partial only).
   - If she speaks, the speech **raises** every Union NPC by +15. Persuasion becomes easy, but the debrief adds **Heat +2 (Exposure)**: "The bulletin prints the thanks."

**Twist (turn 3, tannoy to every location): it is a vote of thanks.**
- Petra was going to thank the Directorate, in print, for the canteen. The Directorate cannot be thanked for something it did not authorise.
- By turn 3 the soup may already be served.
- Nothing about the numbers changes at the twist. What changes is what the player now knows they are doing.

**Who and what matters.**

| Thing | Why it is here |
|---|---|
| Halloway | *Carbon Copy* across the Union tables: the efficient Persuasion engine. Costs the override. |
| Kessler | Detain (ordered: Pressure); *Visible Presence* reaches 2 squares (two tables at once) |
| Intel Officer | Reads the time clock and the union board; the quiet route through the locker room |
| Standard Paper | The hygiene report on-role |
| Time clock | Puts the canteen on file before you arrive |
| Union board | The twist early, and photograph Leverage |
| Cauldron | Poison, with a closing window |
| Clipboard / Requisition 7 | Leverage on Rusk, so Documentation is viable off-role |
| Foreman's booth | Makes the loom floor watched. Quiet him or route around via the locker room. |
| Tannoy | Delivers the twist to all four boards |
| Side door | The unwatched way in, one-way |

**Cut / reworked against the old m02.**

| Old | Now | Why |
|---|---|---|
| One canteen room | Four locations | The soup, the notes and the vote are now in different places, on a clock. |
| Foreman: a stat line (45 / M) with no job | The watcher of the junction | He now shapes the route (NWB pointless #5). |
| Cook: a stat line | Bea Rusk, with Requisition 7 as her Leverage | Documentation has a puzzle, not just a roll. |
| Speech −15 to the canteen | Speech +15 and Heat +2 | The twist made mechanical: helping you costs you. |
| Time clock: art only | Reveal prop | Earns its place |
| Tannoy: art only | Twist carrier | Earns its place |
| Loading door, raised booth tile as decoration | Loading door cut; booth kept as the foreman's watch post | One purpose each |
| Shift-change turn 6 | 7 turns, turn 7 is the shift change | More room for 4 sites |

**[NWB] hooks.**
- Foreman name.
- Petra's notes (first line given by NWB).
- Tannoy announcement.
- Speech line.
- Per-route debriefs: Detain and Poison differ, and the Persuasion debrief varies on whether the speech happened.
- Ward Sister line.

---

### 3.3 m03 – Quarterly Reallocation of Optimism (Dockside; two world-map prep days, then ladder 3)

**Goal.** Find Dockside's optimism figure (+10%) for the Return. **8 turns.**
- **Success:** any route.
- **Partial:** the inbound log or the Crate 17 forms are in hand at the end.
- **Failure:** anything else.

**Squad.** 2 from the roster.
- **Before this mission the player chooses who joins now:** Irena Solt (the first Paper hire) or Livia Fennick. The other joins before m04.
- That choice is the m03 plan:
  - Solt makes the Registry route strong.
  - Fennick gives the photograph, *Back Channels* on the yard gate, and +1 world MP on the prep days.
- Nothing is ordered, so there are no refusals.

**World-map prep (two days, the only world-map days in the ladder) now aims at named locations.** Every macro has a site effect:

| Macro | Effect in m03 |
|---|---|
| Meet Contact (1 PC) or Cultivate Contact, Dockside | Mirek (the cousin, at the Tally) starts at 70%, already past his 60% reveal. Cultivate Contact also blocks the Dock Strike Rumour. |
| Patrol District, Dockside | Blocks the Dock Strike Rumour (Unrest −1, Heat +1, as now) |
| Surveil Site | All four locations unfogged, all NPCs on file |
| Requisition | +1 lockpick (yard gate, Registry, Pick the Lock) |
| Pre-file Paperwork | Start carrying a blank manifest, so the Registry Search is not needed |
| Home Visit (Kessler) on Brannock | −1 Resolve (Home Visit's Heat applies, as printed) |

**Dock Strike Rumour** is drawn at the end of the second prep day. Unless it was blocked, every m03 location starts at **Alert +1**.

**Pays off from earlier.**
- **Crate 17 (an item and a choice).** It is m01's Form 14-B, completed before you were sent to get it signed. Its text names m01's route: the 212 names, the countersignature or the ordered declaration.
- **m02 (a choice).** If Petra was poisoned, Mirek (Gossip; the mill and the docks share the polyclinic) starts at −10.
- **The roster (an operative).** Solt or Fennick joins now. The pick shapes the plan.

**Map (4 locations).**
- `the_tally`: the café; the squad starts here.
  - Mirek (Gossip) at 60% names **Crate 17** and puts Brannock on file.
  - He holds the key to the yard gate.
- `registry`: the **Documentation** site.
  - Manifest D-40 is amended at the desk with the inbound log (or the Crate 17 forms) in hand.
  - **No arrivals after turn 4.**
- `warehouse3`: the **Persuasion** site (Brannock to 60%).
  - The yard guard patrols. **Crate 17** is here.
- `quay`: the **Pressure** source.
  - Nyland holds the inbound log, which is Leverage on Brannock.
  - Bollards give an unseen approach from the west.

**Links.**
- Tally ↔ Quay, Tally ↔ Registry, Quay ↔ Registry (the customs walk; no arrivals after turn 4) and Quay ↔ Warehouse: 1 turn each.
- Tally → Warehouse by the **yard gate**: 1 turn, but locked. Use Mirek's key, a lockpick, *Force* (+1 Alert at the warehouse) or *Back Channels*.
- Or **the long way** by the front gate: 2 turns.

**Why order and route matter.**
- **Documentation needs three things in two places before turn 4 ends:**
  - the manifest (Registry);
  - the log (quay) or the Crate 17 forms (warehouse);
  - the desk (Registry).

  That means splitting the squad on turn 1. One working line:
  - **A:** turn 1 to the Registry, turn 2 Search the manifest.
  - **B:** turn 1 to the quay, turn 2 take the log, turn 3 the customs walk (arrives turn 4).
  - **Turn 4:** amend, with the log handed over or adjacent. No slack.
- **Persuasion is racing the crane.** On turn 5, unless Crate 17 has already been taken, it is lifted and splits on the quay:
  - Brannock −15, the dockers −10 and Public Order −1.
  - The forms are stamped DHO.

  So Brannock is talked to 60% by turn 4, or someone gets into the warehouse and Searches Crate 17 first (covert, near the guard).
- **Pressure** is the log as Leverage plus *Order the Figure* (Enforcer) on Brannock. Getting the log:
  - *Take the Ledger* (covert, Nyland watches radius 2; approach behind the bollards);
  - *Copy Document* (Fennick; the photograph also works as Leverage this mission);
  - *Detain* Nyland and pick it up. Detaining him seeds the **Family Petition** consequence.

**Decisions.**
1. **Prep days:**
   - Cultivate or Patrol (no Alert +1)?
   - Meet Contact (Mirek ready, so the yard gate opens without a lockpick)?
   - Requisition?
   - Home Visit?

   Two operatives get two macros a day. You cannot have everything.
2. **Turn 1 split:**
   - Registry before it closes?
   - Quay for the log?
   - Warehouse before the crane?
3. **How to get the log:** quietly (covert roll), by photograph (needs Fennick), or by Detain (Family Petition).
4. **Solt:**
   - *As Minuted* cancels the Paper-trail Heat on the amendment, and tags the customs clerk Recorded.
   - Her trait *Spare Copy* keeps a failed amendment from exhausting.

**Twist: the cargo is the Directorate's own stationery.**
- **Privately**, when the log or the forms are picked up or copied: 40 crates, stamped DHO, "in transit" for three years.
- **Publicly**, at the turn-5 crane split.
- **Crate 17 is Form 14-B, Block 7, completed** before m01 was ever briefed.
- **Mechanical edge:** the Crate 17 forms can stand in for the log at the Registry desk. The thing that recasts m01 is also the fastest Documentation key.

**Who and what matters.**

| Thing | Why it is here |
|---|---|
| Solt | The Documentation engine; *As Minuted* stops the Paper-trail Heat |
| Halloway | Brannock and the dockers share the Dockers tag (*Carbon Copy*); Mirek |
| Kessler | *Order the Figure*; Detain Nyland; Home Visit before the day |
| Fennick | Photograph of the log; *Back Channels* on the yard gate; *Sensible Shoes* on the prep days |
| Mirek | Key, Crate 17 tip, Brannock on file |
| Manifest cabinet, Registry desk | Documentation |
| Crate 17 | The twist, the race and the alternative key |
| Crane | Blocks sight; delivers the split |
| Bollards | The unseen approach to Nyland |
| Yard guard | Makes Crate 17 a real risk |

**Cut / reworked against the old m03.**

| Old | Now | Why |
|---|---|---|
| One 8×8 warehouse | Four sites | Order and routing |
| Macro actions with abstract effects | Each macro names its m03 effect | The prep days now set up the site (NWB #9) |
| Smuggler with no tie to the foreman | Nyland holds Brannock's inbound log, and the log is the twist | One reason to exist (NWB #5) |
| Contraband ledger "is leverage" | The log is Leverage *and* the Documentation document | One prop, two routes, so the choice of use matters |
| "Documentation: ledger on file" (one roll) | Three-step chain across two sites against a closing door | Tension |
| Quay edge as scenery | The Nyland location | It earns its place |
| Script: turn 1 "quay is quiet" only | The Registry closes after turn 4; the crane on turn 5 | Real clocks |

**[NWB] hooks.**
- Mirek's name and lines.
- Customs clerk name.
- Crate 17 reveal.
- Nyland's line: "I don't bring things in. I take your paper out."
- Crane split line.
- "Directed by: see attached."
- Per-route debriefs.

---

### 3.4 m04 – Lost Property (Dockside, Central Station; ladder 4)

**Goal.** Get the dossier off the public desk. **7 turns.**
- **Success:** any route.
- **Partial:** the dossier is carried out of the street exit (also the crisis outcome).
- **Failure:** anything else.

**Heat.** `heatStart: at least 8` (Referred): the hand-in is Exposure, logged at the Staff Office before the mission.
- The mission therefore starts at 8+, and the guard rule ("below 8 at the start of a day, cannot pass 9") **does not protect** you.
- Heat 10 mid-mission fires the **Committee of Inquiry crisis**: "Remove the file before the Committee arrives", 2 turns. Success in time counts as partial. Losing it is a lost Inquiry: On Leave, and it counts toward Retired.

**Squad.** 2 from the roster. Whichever of Solt or Fennick was not picked before m03 joins now. No refusals.

**Pays off from earlier.**
- **Ostrova (a person).** She has been transferred to Lost Property.
  - If m01's Talker got her key at 50%+, she starts at 70% and quiet, and the "Staff only" key is yours at once.
  - If the counter flap was forced, she starts at 35%.
- **The dossier (every choice so far).** Each blank box carries the code of the operative who completed m01–m03 (`mNN.box`) and the route they used.
- **Crate 17.** If it was taken in m03, the dossier holds its receipt.

**Map (4 locations).**
- `concourse`: the hub (Alert 2: Suspicious).
  - Crowd; the transport police sergeant patrols (watch 2).
  - The departures board puts Haldane on file and shows her train.
  - The ticket barrier leads to Platform 2.
  - The street exit is here.
- `lost_property`: **Clerk Ostrova, transferred from m01's Housing Office** (Gossip; holds the key to the "Staff only" door, the only way to the stationmaster).
  - The shelves hold the brown briefcase.
  - A **claim ticket** at the hatch releases it.
- `platform2`: Iris Haldane, who leaves on turn 6.
  - Barrier: a forged ticket passes; forcing it is +2 Alert on the concourse.
- `stationmaster_office`: Pohl (the **Persuasion** site).
  - The **claims book** on his desk is the **Documentation** finisher.
  - The station clock shows when the Committee would arrive.

**Routes.**
- **Persuasion:** Pohl to 70%. He declares the dossier never received.
- **Documentation:**
  1. *Forge Permit* makes the claim ticket (it doubles as the barrier ticket).
  2. Present it at the hatch, and the clerk releases the briefcase.
  3. At Pohl's desk, *Amend the Register* with the dossier and the claim ticket in hand: "claimed by owner".

  Three steps across three locations.
- **Pressure:** Detain Haldane, the only outside witness. The dossier is then held as evidence.
  - Heat +3 (Exposure) and Foreign Press Enquiry.
  - At Heat 8 on a day that started at 8, **this can tip you straight into the Inquiry crisis.** That is the escalation, chosen by the player.

**Why order and route matter.**
- **The only way to Pohl is the "Staff only" door in Lost Property.** Ostrova holds the key (*Ask for the Key* at 50%), or use *Pick the Lock* or *Back Channels*. So every route passes the briefcase.
- A failed action at the hatch is **Gossip to Platform 2**: Haldane −5, and she now knows.
- **The turn-3 tannoy** ("Will the owner of a brown briefcase…") raises Alert at the hatch by 1 unless the dossier is already in hand or Paperwork was pre-filed. That rewards a fast start or prep.
- **Location deck (Transit, existing 3-layer rules)**, drawn at Opposition, effect next turn. Every card touches a location:
  - Delayed Train: concourse vision −1; Haldane stays 1 turn longer.
  - Ticket Inspection: +1 Alert on Platform 2.
  - Pickpocket: −1 PC.
  - **Platform Change**: Haldane comes onto the concourse for 1 turn, a window to reach her without a ticket.
  - Suspicious Package → Station Lockdown: cleared by *Visible Presence*; otherwise all exits close for 1 turn.
  - Two blanks with the gazetteer lines.

**Decisions.**
1. **Open the briefcase or not.** Picking it up or copying it is the twist (Section 3.4 twist). Reading costs nothing now. But **Fennick's photograph** of it:
   - is Leverage on **Lenz** in m05 (the initials in every box are his office's);
   - by the existing rule, costs Heat +1 if Alert reaches Alarmed while she holds it, at Heat 8+.
2. **Barrier:** forge (Paper, single-use) or force (+2 Alert), or gamble on Platform Change.
3. **Detain Haldane:** a fast win, at the cost of Heat +3 and possibly the crisis.

**Twist: the dossier is the campaign.**
- *Quarterly File, Field Section: Officer Initiative.* Every order from m00 to m03, with every blank box filled in with an operative's code.
- Entries follow the player's own carry flags (Section 6, answer 4).
- The claimant slip reads: *Handed in by: I. Marek, Ash Row.*
- You are retrieving the evidence against yourselves, for the Directorate.

**Who and what matters.**

| Thing | Why it is here |
|---|---|
| Solt / a Paper | *Forge Permit* plus *Amend the Register*: the Documentation chain |
| Halloway | Pohl and the clerk share Transit (*Carbon Copy*); Pohl is the Persuasion target |
| Kessler | Detain Haldane; *Visible Presence* clears the Suspicious Package |
| Fennick | The photograph for m05; *Back Channels* on the staff door |
| Departures board | Haldane on file plus her train time |
| Station clock | Pohl on file plus the crisis clock |
| Hatch, shelves | The release mechanic |
| Claims book | Documentation finisher |
| Bench (Platform 2) | Cover: Haldane watches the barrier, not the bench |
| Tannoy | The turn-3 call and the deck lines |

**Cut / reworked against the old m04.**

| Old | Now | Why |
|---|---|---|
| A nameless Lost Property clerk | Ostrova, transferred from m01; her m01 treatment sets her start (70% or 35%) | A person pays off |
| One 12×8 hall | Four locations | Routing; the barrier and the staff door become choices |
| Mission header Heat 8 (in data) | `heatStart: at least 8` on the campaign state | Heat is campaign state, and the crisis can really fire |
| Pigeon in the Rafters (a blank with a name) | Cut; blanks use the gazetteer lines | NWB pointless #7 |
| Platform Change "the crowd shifts" (no effect) | Moves Haldane to the concourse | Earns its place |
| Journalist: no name, no reason | Iris Haldane: the outside witness. Gossip from the hatch reaches her. | NWB #5 |
| Documentation "forged ticket + Register 9-C" (one flag) | Forge → hatch → desk chain | Tension |
| "Nothing happens. Tea is served." twice | Once, elsewhere | NWB #7 |

**[NWB] hooks.**
- Clerk name.
- Dossier pages (state-dependent, Section 6).
- Claimant slip.
- Tannoy and deck lines.
- Haldane's lines.
- Per-route debriefs.

---

### 3.5 m05 – Exit Interview (Civic Centre; ladder 5, chapter end)

**Goal.** Ivo Marek retires tonight, and the names he remembers stay in the room. **6 turns.** The taxi leaves at the end of turn 6.
- **Success:** any route.
- **Partial:** Ivo leaves, but his carbon copies were taken from his coat.
- **Failure:** he leaves with them. This is the only outcome in which a copy reaches the Committee Annex: Heat +2 (Exposure), and the ending text says so.

**Squad.** 2 from the roster.
- **This is a Sanitation assignment** (`sanitation: true`). **Fennick refuses** unless the override is still unspent (+2 PC). Using it in m02 for Halloway is what closes it here.
- **Detention is not ordered**, so Halloway may attend. But **A Favour Outstanding** is drawn at the Staff Office before m05: settle −3 PC, or Halloway cannot deploy on this mission.
- **Kessler's Old Debts:** acting against Ivo, his first supervisor, rolls Moderate. On a failure he refuses and his card is exhausted for the mission.
- The roster still has at least two non-refusers: Solt, Kessler and the standard officers.

**Pays off from earlier.**
- **The m04 photograph (an item).** Fennick's copy of the dossier is Leverage on Lenz.
- **The m02 override (a choice).** Spent on Halloway, it cannot bring Fennick here.
- **Every consequence card** is in the location deck.
- **Kessler's Old Debts (an operative).** Ivo was his first supervisor.
- **The m00 archive (a place).** Ivo's own desk.
- **Ivo (a person).** If the dossier was read in m04, Ivo is already on file.

**Map (4 locations).**
- `function_room`: where the squad starts.
  - Ivo, Dorota, Deputy Secretary Lenz (watch 3, Influence 2) and the guests (Gossip).
  - The cake (the only food prop).
  - The banner: reading it shows the list of names one turn early.
- `bar_cloakroom`:
  - The bartender (Gossip, Informant): at 50% he puts everyone on file.
  - **Ivo's coat** holds his carbon copies.
  - The **club telephone**, which Lenz wants on turn 5.
- `back_alley`: no guard, and Alert here does not reach the function room.
  - The taxi arrives on turn 6. Ivo walks out here on turn 6.
- `ash_row_archive`: the m00 archive, reused. **A 2-turn link** each way: leave on turn 1, arrive on turn 3.
  - Register 9-C and Ivo's cleared desk; the Documentation route.

**Routes.**
- **Persuasion:** Ivo to 60%, then *Memory Affidavit* (1 PC).
  - Dorota shares Ministry and Ash Row with him, so *Carbon Copy* applies.
- **Documentation:** Register 9-C amended at Ivo's own desk: "deceased, administrative error". The route completes there; nobody needs to come back.
  - The earliest finish is turn 4: leave turn 1, arrive turn 3, Search on turn 3, amend on turn 4.
  - That operative is absent from the club for the whole mission, so you commit on turn 1 or 2.
- **Pressure:**
  - **Detain**: it is legal, because detention is not ordered.
  - **Sanitation**: Fennick refuses; it adds the Disappeared consequence and its Heat.
  - Best done **in the alley on turn 6**, unseen. Old Debts applies to Kessler either way.

**Why order and route matter.**
- **The speech (turn 3 onward):** each turn Ivo is still speaking (not quiet, not removed), function-room Alert +1, as the old m05 did. At Alarmed, guards Detain and covert actions are +2 steps.
- **So a quiet Ivo by turn 4 matters to every route,** not just Persuasion.
- **Lenz** goes to the bar telephone on turn 4 and calls on turn 5, **unless**:
  - he is quiet (70%; Fennick's m04 photograph is Leverage on him), or
  - an operative stands on the phone.

  The call is Heat +1 (Paper trail) and a different chapter-end line.
- **The coat:** a Search in the cloakroom (covert) turns the loss into a partial. It is the hedge against everything else failing.

**Decisions.**
1. **Hire screen:**
   - Fennick (only if the override is left)?
   - Halloway (only if the Favour was settled)?
   - Kessler (Old Debts)?
   - Solt (Ash Row)?
2. **Turn 1:** someone walks to Ash Row (gone for the evening) or everyone stays for the speech.
3. **The phone or the coat on turns 4–5:** one operative cannot do both.
4. **Which route to silence him.** All three do, and the debrief says so (NWB: "every win route silences him"). **The only choice that does not silence him is to lose.**

**Twist (turn 3, the speech).**
- Ivo thanks people by name, and the names are the operatives' codes. *"I filed every one of them. None of you signed. It was all the same hand."*
- He handed in the dossier. He is not exposing you; he is the only witness that the boxes were filled in at the Desk.
- **Carbon Copy "friend" thread:** left open, as Jeff asked. Nothing in the mechanics names Ivo as Halloway's friend.
  - Ivo knows the codes because he filed them (Register 9-C), and that works either way.
  - If Jeff says yes later, it is a text change only: a *Carbon Copy* debrief line in m05.

**Consequence deck (existing layer).** The location deck is seeded by campaign consequences:
- **Unanswered Questions** (if Petra was poisoned): function room +1 Alert.
- **Foreign Press Enquiry** (if Haldane was detained): Lenz −10, because he is nervous.
- **Family Petition** (if Nyland was detained): function room +1 Alert.

Plus the toast and two Civic Centre blanks.

**Who and what matters.**

| Thing | Why it is here |
|---|---|
| Halloway | Ivo and Dorota (*Carbon Copy* on Ministry or Ash Row); the affidavit |
| Solt | Ash Row; *As Minuted* on the amendment |
| Kessler | Detain (Old Debts) |
| Fennick | Only with the override. Her m04 photograph quiets Lenz. |
| Cake | Poison is possible but monstrous; kept because Design 2.7 needs a food prop |
| Banner | The names one turn early |
| Coat | The hedge (partial) |
| Phone | Lenz's call: block it, or quiet him |
| Lamp, alley | Unseen Pressure |
| Ivo's desk | Documentation; its nameplate puts Ivo on file |

**Cut / reworked against the old m05.**

| Old | Now | Why |
|---|---|---|
| One 9×7 club | Four locations, including Ash Row | The callback to m00, and a route you must commit to early |
| Wife, deputy, bartender: stat lines only | Dorota (*Carbon Copy* partner), Lenz (watcher and phone), the bartender (Informant reveal) | NWB #5 |
| `detentionOrdered: true` (Halloway refuses) | Refusal moved to m02. m05 is the Sanitation assignment (Fennick refuses). | The override is one decision across two missions |
| Two Persuasion win clauses (60% or the affidavit) | One: 60% plus the affidavit | A duplicate route |
| Taxi on turn 5 = failure | Taxi on turn 6; the coat makes it a partial | A real hedge |
| "Ivo holds Leverage" | Cut. He has a copy (the coat) instead. | Leverage is the player's tool, not an NPC's |
| Consequences: +Alert at start | Seeded as location-deck cards, each touching a location | The existing 3-layer events, used properly |

**[NWB] hooks.**
- Bartender name.
- The speech (the names come from the m01–m04 box flags).
- Lenz's call.
- Dorota's lines.
- Per-route debriefs.
- Partial and failure lines.
- The chapter-end line (NWB's).

---

## 4. The campaign arc

**Stakes rise in four directions at once.**

| | Who you act on | What the twist costs you | Heat pressure | New thing the player meets |
|---|---|---|---|---|
| m01 | A block of flats | The easy route costs heating (a Protest card) | Quiet | Multi-site, schedules |
| m02 | One woman | The order you followed was wrong | Quiet / Watched | Hires, the refusal and the override, Poison |
| m03 | A district's figure | Your m01 work was staged | Watched (Levy) | World-map prep feeding the site, Solt |
| m04 | Yourselves | The file is about you | **Referred**, crisis live | Location deck, the crisis |
| m05 | The only witness | Every win silences him | Whatever you earned | Consequence deck, Old Debts, Favour, endings |

**Carry-forward (all existing mechanics).**
- **Heat** is campaign state throughout. m04's `heatStart` of at least 8 guarantees Referred, and the crisis becomes possible.
- **Public Order and Unrest:**
  - Mission results move district Unrest, as now. Persuasion −1, Pressure +1, bad Public Order +1.
  - m01's Persuasion-after-twist seeds the Heating Schedule Query before m02, and it lands on m02's Public Order.
  - The Dock Strike Rumour feeds m03.
  - Civic Centre at Unrest 3+ draws the Petition to the Ministry before m05: Heat +1 unless a Paper card succeeds in m05. Solt earns her slot.
- **Consequences:**
  - Poison → Ward Sister Has Questions / Unanswered Questions.
  - Detain Nyland → Family Petition.
  - Detain Haldane → Foreign Press Enquiry.
  - Lost crisis → On Leave.
  - Sanitation → Disappeared.

  Every one is an m05 location-deck card.
- **Leverage:** Fennick's photograph of the dossier (m04) is Leverage on Lenz in m05. This is the existing photograph rule: one use, −1 risk.
- **Recorded and Resolve:**
  - Recorded is mission-scoped by its rules text (U2.5).
  - Carrying it would change nothing in this chapter. Solt joins at m03 at the earliest, and no NPC she can meet in m03 or m04 appears again (Ostrova's and Vey's last appearances are m04 and m02). So I recommend **not** adding a carry rule. If Jeff wants it later, the data field is ready (`recurring`).
  - Resolve for recurring NPCs **does** carry (Design 2.4, "stays known"): Vey (m01 → m02), Ostrova (m01 → m04), Ivo (via the m04 dossier → m05).
- **Refusal override:** one per campaign. m02 (Halloway) and m05 (Fennick) compete for it.
- **A Favour Outstanding** at the Staff Office before m05 competes with the wallet before the last mission.
- **Box flags:** `mNN.route` and `mNN.box` (who completed it) feed the m04 dossier and the m05 speech. Text only.

**m05 and the endings.**
- The m05 result does not choose the ending directly. The ending is the existing tally (U2.8): quota (2 districts Cooperative or better) and Heat.
- m05 feeds Heat (route Heat, Lenz's call, Sanitation, the copy reaching the Annex) and the debrief text.
- So the "good" act (letting Ivo go) pushes toward **Reassigned** or **Retired**. Silencing him is how you are **Commended**. The chapter-end line (NWB) lands on all three.

**Code bug to fix with the endings.** `tally()` in `campaign.js` sets `quotaMet = coop >= 2 && heat < 7`. That puts Heat inside the quota test. Per U2.8:
- quota = districts only;
- Commended = quota met and Heat ≤ 7;
- Reassigned = quota met and Heat 8+, or quota missed and Heat ≤ 7;
- Retired = quota missed and Heat 8+, or two lost Inquiries.

As written:
- Heat 7 with the quota met gives Reassigned. It should be Commended.
- Heat 8+ with the quota met gives Retired. It should be Reassigned.
- Two lost Inquiries are not counted.


---

## 5. Campaign throughline

This section answers Jeff's "it didn't all hang together".

**One ladder, one wallet, one staff.**
- The chapter is **m01 → m05 on one save** (CM1's default ladder), and the wallet carries across.
- **Between missions:** the **Staff Office** (debrief, ranks, joins, recruits, personal events). No days pass there.
- **Before m03 only:** the two world-map prep days (income, Levy, Heat decay, macro actions, the Dock Strike Rumour). This is the existing m03 chapter board, now aimed at the mission.

### 5.1 Roster growth

| When | Staff (wage) | How they arrive | Why then |
|---|---|---|---|
| Start (m01) | **Halloway** (4), **Records Officer** (Paper, 2), **Intel Officer** (Scout, 2), **Security Officer** (Enforcer, 2) | Core staff. The three officers are standard operatives with NWB names. | m01 uses all four roles |
| Before m02 | **+ Kessler** (5) | Assigned by the Desk, no fee | Detention is ordered. The Desk sends a Visiting Officer, and Halloway refuses. |
| Before m03 | **+ Solt (4) or Fennick (5)**, player's pick | Assigned, no fee | The pick is the m03 plan (Registry vs photograph and gate) |
| Before m04 | **+ the other one** | Assigned, no fee | m04 rewards both: the forge chain and the m05 photograph |
| Any Staff Office | **+ a standard recruit** (2) | 2 PC fee | Cover for Out, On Leave or the Favour. Cap 7. |
| Never | Voss, Skala | Held for chapter 2 | Canon: Voss second, Skala held |

- **Ranks** (existing titles):
  - **Established** after 3 missions deployed that ended in success or partial; **Senior** after 5.
  - Each rank gives +1 slot or a second trait, and +1 wage (hired cap 6).
  - In this chapter, the operatives you lean on (usually Halloway and one officer) become Established by m04. Their wage rises just as the money tightens. That is deliberate.
- **Guarantee:** if fewer than 2 non-refusing, deployable staff remain, the Desk lends a Probationary officer for that mission (wage 2, no fee).
  - With three standard officers on the roster, this almost never fires. It is the hard floor for the audit's check 6.
- **Hire costs within the economy:** the scheduled joins are free; their cost is their wage on every deploy. A recruit costs 2 PC. See the roster check in 1.6.

### 5.2 What each mission pays off

| Mission | Pays off |
|---|---|
| m01 | (sets up) the staff; Register 9-C from m00 (text) |
| m02 | **Vey** (person, set by the m01 route); the **Heating Query** (m01 choice); **Halloway's refusal** (operative) |
| m03 | **Crate 17 = m01's Form 14-B** (item and choice); Mirek's mood from m02's tonic (choice); the Solt or Fennick pick (operative) |
| m04 | **Ostrova** (person, set by how m01 treated her); the **dossier lists every box** (all choices); Crate 17 receipt (item) |
| m05 | **Fennick's photograph** from m04 (item); **the override** from m02 (choice); consequence cards (choices); **Old Debts** (Kessler); **Ash Row** (place, m00); Ivo on file (m04 choice) |

### 5.3 Escalation

| | Heat at start (plain run) | Squad pressure | Moral ask | Mechanical first |
|---|---|---|---|---|
| m01 | 0 (Quiet) | 4 staff, all useful | Make a block sign for its own cold | Multi-site, NPC schedules |
| m02 | 0–2 | Halloway refuses unless you pay | Stop a thank-you | Refusal and override, Poison, the twist that lands after you act |
| m03 | 0–3 | Pick Solt or Fennick | Find a figure that was printed in advance | World-map prep aimed at sites, a closing door, a crane |
| m04 | **8+ (Referred)** | Full staff; crisis live | Un-receive a file about yourselves | Location deck, the Inquiry crisis |
| m05 | 7–10 | Favour, override, Old Debts all bite | Silence the only witness | Consequence deck; every route has a cost; endings |

---

## 6. Answers for NWB

### 6.1 Final location ids and sites

| Mission | Location ids (site) |
|---|---|
| m01 | `housing_office` (Municipal Housing Office), `block7_stairwell` (Block 7, Stairwell C), `bread_line` (Co-operative Store No. 9) |
| m02 | `loom_floor` (Loom floor and foreman's booth), `canteen`, `kitchen`, `locker_room` (Locker room and union board). **District Polyclinic No. 2 is not a location.** It stays off-map, as the Ward Sister consequence. |
| m03 | `the_tally` (The Tally), `registry` (Harbour Registry), `warehouse3` (Warehouse 3), `quay` (The quay edge). **Canal Estate stays world-map flavour** (where the Dock Strike Rumour starts). |
| m04 | `concourse`, `lost_property` (Lost Property hatch), `platform2` (the ticket barrier sits on the concourse–platform link), `stationmaster_office` |
| m05 | `function_room`, `bar_cloakroom` (Bar and cloakroom, with the manager's office merged in), `back_alley`, `ash_row_archive` (Records Office, Ash Row: the Archive, reusing the m00 board) |

### 6.2 Detention in m02: yes, deliberately

- `detentionOrdered: true`, with Petra Lind named. **Halloway refuses.** The override costs **+2 PC, once per campaign**.
- **Why it is a real choice:**
  - Halloway is the best Persuasion tool in m02 (*Carbon Copy* across the Union tables, and Vey if m01 went well).
  - m05 is a **Sanitation** assignment, where **Fennick refuses**. One override cannot cover both.
  - So in m02 the player decides which conscience to overrule, two missions before knowing what m05 holds. The hire screen shows both printed refusal lines.
- **m05 no longer orders detention**; the old m05 had `detentionOrdered: true`. Moving it keeps the two refusals in two different missions.

### 6.3 NPC names

All confirmed, with these roles and Tags:

| Name | Mission | Role | Stats (Compliance / Resolve / Tags) | Notes |
|---|---|---|---|---|
| **Bea Rusk** | m02 | Cook (Documentation signer) | 50 / L / Kitchen, Gossip | Requisition 7 is Leverage on her |
| **Dorota Marek** | m05 | Ivo's wife | 50 / L / **Ministry, Ash Row** | **Not "Family":** U2.10 says there is no Family tag. Ash Row: she typed there. That makes her Ivo's *Carbon Copy* partner. |
| **Deputy Secretary Lenz** | m05 (and m04 as initials) | The Desk's man; watcher (radius 3); makes the turn-5 call | 60 / M / Party, Influence 2 | Quiet at 70%. Fennick's photograph is Leverage on him. "Deputy Secretary" is fine: not "Director". |
| **Stationmaster Pohl** | m04 | Persuasion target | 40 / H / Transit, Party, Influence 2 | The station clock is his |
| **Iris Haldane** | m04 | Correspondent; Pressure target | 0 / H / Foreign | Leaves turn 6. Detain: Heat +3 and Foreign Press Enquiry. |
| **Brannock** | m03 | Dock foreman; Persuasion target | 35 / M / Dockers, Influence 2 | Signs the figure at 60% |
| **Nyland** | m03 | Smuggler; holds the inbound log | 20 / L / Black Market | Watches radius 2. Detain: Family Petition. |

**Names still needed from NWB:**
- m01 Co-op store manageress (`kral`, working id only).
- m02 mill foreman.
- m03 foreman's cousin (`mirek`, working id only).
- m03 customs clerk (`varga`, working id only).
- m05 bartender.
- The three standard officers.

**Recurring names:**
- Ostrova returns in m04 as the Lost Property clerk.
- Vey returns in m02.
- Draskovic does not recur.

### 6.4 State-dependent text (requirements for CM1, each with a fixed fallback)

Every item is display only: text chosen by a flag the engine already writes. If CM1 cannot do one, the fallback ships.

| # | Where | Chosen by | Fallback line |
|---|---|---|---|
| T1 | m04 dossier, page per mission | `m01.route` + `m01.box`; `m02.route` + `m02.box` (+ `m02.poisonUsed`); `m03.route` + `m03.box` (+ `crate17`) | "Entries for this quarter are complete. Every box is filled in." |
| T2 | m04 dossier, page one (m00) | Not saved (see 6.5) | "Test assignment, Ash Row. Entered." |
| T3 | Debrief per route, every mission | `outcome` + `route` | One line per mission: the existing single result text |
| T4 | m01 Observe Closely on Vey | target observed | "Every flat. In ink." (one fixed line, no state) |
| T5 | m02 union board, or Observe Closely on Petra | prop read / target observed | "Comrades, we owe our good health to the Directorate." (fixed) |
| T6 | m02 Persuasion debrief | `speechGiven` | Use the plain Persuasion line |
| T7 | m03 Crate 17 contents | `m01.route` | "Form 14-B. Block 7. Completed." |
| T8 | m05 Ivo's speech: the names | `mNN.box` codes | "He thanks each of you by name." |
| T9 | m05 chapter end | `m05.route`, `copyToAnnex`, `lenzCalled` | NWB's chapter-end line, unchanged |
| T10 | Vey's and Ostrova's opening line | `startFrom` key used | No line |

### 6.5 Is m00's result saved to campaign state?

**No.** In the build (`phase-2.5`, `aa72609`):
- `main.js:27` creates a standalone `{wallet, heat}` object.
- The Chapter button in `missionSelect.js:24` sets `ctx.campaign = null`, and `world.js:28` creates a fresh campaign.
- m00 writes nothing that survives. Today m01 and m02 do not carry into the chapter either.

**Proposal:** m00 stays an optional tutorial outside the ladder, and m04 page one uses the fixed line T2. If CM1's ladder later records a tutorial flag, T2 can vary, but nothing depends on it.

---

## 7. Assets needed

The short lists are also in `design/art-needs-01.md` and `design/ui-needs-01.md`.

### 7.1 For 2D Game Artist Bot

- **New location boards (top-down, no text, drawn to the grid):**
  - m01: Block 7 Stairwell C (6×6); Co-op Store No. 9 (7×5).
  - m02: Loom floor (8×6); Kitchen (6×5); Locker room (6×5).
  - m03: The Tally (6×5); Harbour Registry (7×5); Quay edge (8×4).
  - m04: Platform 2 (8×4); Stationmaster's office (6×5).
  - m05: Function room (9×6); Bar and cloakroom (7×5); Back alley (6×4).
- **Re-cut existing boards to the new sizes:**
  - Housing Office (8×6), Canteen (9×6), Warehouse 3 (8×7), Concourse (10×6), Lost Property (6×5).
  - The m00 Archive, as Ash Row (7×5).
- **Five mission maps** for the route picker, one per mission: the district streets, with the 2–4 sites marked by position. Still no text.
- **New props:**
  - counter flap (door variant); cash drawer;
  - soup cauldron; time clock;
  - stencilled Crate 17;
  - claims book (desk-top);
  - cake table; "37 Years" banner (no lettering; the game draws the text);
  - taxi; bench (platform).
- **Item icons:**
  - Co-op credit book; Register 9-C;
  - Canteen Requisition 7;
  - Manifest D-40; inbound log; Completed Forms (Block 7);
  - brown briefcase (the dossier); claim ticket;
  - Ivo's carbon copies;
  - photograph Leverage token.
- **Portraits and tokens, new:**
  - Store manageress; mill foreman (an existing foreman portrait may do); Mirek; customs clerk.
  - Ivo Marek; Dorota Marek; Deputy Secretary Lenz; bartender.
  - The three standard officers (Records, Intel, Security).
- **Portraits and tokens, reuse:** Ostrova, Draskovic, Vey, Petra, cook (Bea Rusk), Brannock (dock foreman), Nyland (smuggler), Pohl (stationmaster), Haldane (journalist), transport police, guards.
- **Card art, already listed elsewhere and still needed:** Forge Permit; *As Minuted*; the m05 consequence cards (Unanswered Questions, Foreign Press Enquiry, Family Petition).

### 7.2 For UI Bot

1. **Mission map / route picker** (briefing and in-mission). Location nodes on the mission map, links with turn costs, lock and closing icons, NPC schedule hints ("Draskovic: bread line T4–5"), and where each operative is.
2. **Location view switcher.** Tabs or the mini-map; one board at a time. Each tab shows that location's Alert band and a marker when an operative is there.
3. **Travel control and in-transit state.** "Travel to … (1 turn)" in the operative's menu. The token shows "In transit, arrives T+1".
4. **Location transition.** A short wipe with the site name and the classification stamp.
5. **Script and twist banner.** A full-width line for the turn-3 tannoy, the pens and the crane. Shown on every board.
6. **Staff Office** (between missions): the roster with wage, rank and condition; joins (including the Solt or Fennick pick); recruit; personal events (Favour); refusal lines; rank-up choice.
7. **Deploy screen:** squad from the roster; refusal greying plus the override button; loan; Directed fallback; budget stepper (minimum 5).
8. **Debrief:** route-specific text, partial state, payout, fee, Heat, carry-forward preview ("Vey will remember this").
9. **Dossier reader** (m04): paged, with lines that depend on state.
10. **Crisis timer** (m04) and the taxi timer (m05) in the sidebar.
11. **Chapter end:** the ending, plus the NWB line.

---

## 8. Data schema (summary)

The full proposal is in `design/mission-data-proposal/schema.md`. It is written in CM1's confirmed terms:
- the campaign file with wallet carry-over;
- `squad.size`; the pool (now `"roster"`), with wage and rank;
- refusal triggers; `forcedOn`; `heatStart`;
- `economy.fee`, `economy.partialWhen`;
- deploy and debrief records.

New pieces are marked **NEW** there and listed in Section 9.

---

## 9. Format needs for Code Monkey 1

These are things the design needs that the confirmed categories do not obviously cover. Each is a data or engine need, not a rule.

1. **Locations as boards.** A mission has `locations[]`, each with its own grid, walls, props, NPCs, items, fog and **its own Alert (0–5)**. Operatives can be on different boards at once.
2. **Links.** `exits[]`: door cell, `to`, `toCell`, `turns` (1 or 2), `state: locked`, `requires`, and `closesAfterTurn` (no arrivals). Travel costs the whole turn; the operative is "in transit" until arrival. `Ask for the Key` unlocks a link by `keyFor` from anywhere.
3. **NPC schedules across locations.** `schedule: [{turn, location, cell}]`, plus `leave` (with `atEndOfTurn`) and `unless` conditions (Lenz's walk to the phone).
4. **Condition-triggered script.** `when:` is a condition, not only a turn. The conditions: flag set, item picked or copied, target observed, failed action at a location, target at a location, operative on a prop. Actions:
   - Alert ± at a named location;
   - compliance by target or by Tag;
   - influence and behaviour changes;
   - `propOff` and `showProp`;
   - Heat with a bucket;
   - `allLocations` banner;
   - `repeatEachTurn`.
5. **Cross-location Gossip.** A failed action at location X lowers compliance at Y (m01, m04). It is expressed as a script `when: failedActionAt`.
6. **Per-mission partial.** `partial[]` is a condition list (`economy.partialWhen`). Conditions used: `siteCompliance at location`, `flag`, `itemCarriedAnyOf`, `itemAtExit`, `targetLeft`, `allOf`.
7. **New win/lose condition types:**
   - `siteCompliance` with `location`;
   - `targetRemoved` with `beforeTurn`;
   - `itemAtExit`;
   - `targetLeft`;
   - `pcAtMost` with `cause: "penalty"`.
   That last one is the audit's point: spending to 0 should not lose, a penalty to 0 should. Jeff's call; flagged.
8. **Option overrides with new requirement keys:**
   - `carrying` and `carryingAny`/`carryingAlso` (items in hand or with an adjacent operative);
   - `adjacentProp`;
   - `adjacentPropInteract: "food"`;
   - `beforeTurn`;
   - `targetAt`;
   - `anyLocation`.
9. **Prop interact kind `food`** (cauldron, cake), for Poison's existing requirement.
10. **Items that are Leverage:** `leverageOn: npcId`, held by an NPC (`held`) rather than in a prop (Nyland's log).
11. **NPC `startFrom`.** The starting compliance, influence or behaviour is chosen by a carry flag (Vey, Ostrova, Mirek). Also `recurring` (the id persists across missions, so known Resolve carries).
12. **NPC `talkReveals`.** At X% after a Talk or Talker card, put targets on file or set a flag (Mirek, bartender). This is the existing "reveal" outcome attached to an NPC threshold.
13. **Carry writes and reads.** Per mission:
    - `carry.writes`: route, box operative, flags, consequences, Protest seeding, Heat with bucket.
    - `campaign.reads`: the flags it uses.
    The debrief record should store `box` (the operative code who completed the route).
14. **Roster (campaign file).**
    - `roster.start`, `roster.joins` (fixed, or `choose 1 of`), `roster.recruit` (fee, wage), `roster.cap`.
    - `ranks` thresholds; the lent-officer `guarantee`.
    - Each operative: `id`, `hired` or `standard`, `role`, `rank`, `missionsCompleted`, `condition`, `available`.
    - Missions use `squad.pool: "roster"`.
15. **Staff Office step** between ladder missions: joins, recruits, personal events (Favour), Protest draws (Heating before m02, Petition before m05), rank-ups.
16. **World-map prep days inside the ladder** (before m03 only): `campaign.prepDays: 2` with `prepEffects[]`. Each effect maps a macro action to a mission effect (Mirek's start, Alert, lockpicks, start item, Resolve step).
17. **Location deck effects with a location:** `alert` at a location, `moveTarget` for N turns, `scheduleShift`, `closeAllExits`, `clearedBy`; plus `seededIf: consequence:<id>` for m05.
18. **Leverage carry to a named NPC in a later mission:** Fennick's photograph from m04 → Lenz in m05, `leverageCarry {target, nextMission}`. The existing rule says "next mission"; this one is explicit.
19. **Crisis objective inside a mission** (m04): `crisis.success` as a condition; `counts: "partial"`; a lost crisis writes the On Leave consequence and counts as a lost Inquiry.
20. **Text hooks:** `{when, text}` lists with a `fallback` (Section 6.4).
21. **Mission map view:** `mapView.image` and node positions per location.
22. **Bug to fix with this work:** `tally()` (Section 4).

---

## 10. Acceptance checks (for CM1's simulation and Playtester Bot)

Each check is pass/fail and testable from data, from a seeded run, or from one scripted play.

**Data checks.**
1. **Locations.** Every mission has 2–4 locations. Every link has a matching return link, except the mission exit. Every NPC, prop and exit cell is inside its board, and no two share a cell. (`build_missions.py` already runs these.)
2. **Props and items.** Every prop and item has a non-empty `use`. No prop is placed without either an `interact` or a script or rule that names it.
3. **Routes.** Every win route's finishing step can be reached:
   - the target exists;
   - the option is in `options.available`;
   - the required item exists in that mission.

**Roster checks.**

4. **Non-refusers.** For every mission and every roster state the schedule allows, at least `squad.size` non-refusing, available operatives exist, counting the lent officer.
5. **Override.** Using the override in m02 makes it unavailable in m05, and vice versa.

**Economy checks.**

6. The audit's checks 1–7, run against the **roster** ladder, with Retry off.

**Scripted plays (Playtester Bot).**

7. **m01.** Paper + Scout can finish Documentation on turn 3 (flap T1, Search T2, countersign T3). Draskovic is in the bread line on T4–T5. A Persuasion win with `everyFlat` draws the Heating Query before m02.
8. **m02.**
   - Poison is offered only on turn 2 (kitchen, before the soup is served).
   - The tannoy reaches all four boards on turn 3.
   - If Petra speaks, the Union NPCs gain +15 and the debrief adds Heat +2.
   - With `detentionOrdered`, Halloway is greyed out unless the override is paid.
9. **m03.**
   - No arrivals at the Registry after turn 4.
   - The A/B line in 3.3 completes Documentation on turn 4.
   - The crate splits on turn 5 unless Crate 17 was taken.
   - Meet Contact on a prep day starts Mirek at 70%.
10. **m04.**
    - A mission with Heat 8 at the start, plus a Detain of Haldane (+3), fires the crisis mid-mission.
    - Ostrova starts at 70% if m01 recorded `ostrovaKey`.
    - Fennick's copy of the dossier creates the Lenz Leverage for m05.
11. **m05.**
    - Ivo leaves at the end of turn 6.
    - With the coat searched, that is a partial; without it, a failure, plus Heat +2 and `copyToAnnex`.
    - Lenz's call fires on turn 5 unless he is quiet or the phone is occupied.
    - The tally gives Commended at quota met and Heat 7.
12. **Fun check (Playtester judgement, pass if yes):**
    - In each mission, did the player split the squad at least once?
    - Did they change plan after the twist?
    - Could they name one thing from an earlier mission that mattered?

---

## 11. Open questions

**For Code Monkey 1 (data format).**
1. Do you want `locations[]` inside the mission file (as proposed), or one file per location board, referenced by id?
2. Travel as "the whole turn" (as proposed), or the exit-cell walk (stand on the door and leave)? The design works with either, but the m03 and m05 timings assume the whole-turn version.
3. Is `when:`-conditioned script acceptable, or do you prefer every trigger as `turn` plus `unless`? Seven triggers here are condition-only: `vey_notes`, `gossip_spread` (m01), `log_read` (m03), `read`, `photo`, `gossip` (m04), `lenz_call` (m05).
4. Where does the roster live: in the campaign file (as proposed) or in a separate `roster.json`?
5. `startFrom` keyed by carry flag: is a flat flag lookup enough, or do you want a small expression form?
6. Prop registry: should the new props (cauldron, time clock, crate 17, cake, banner, taxi, bench, cash drawer) go into `data/props.json` through `build_props.py`, or as mission-local props?
7. Is Alert per location fine with the current Opposition loop (guards react to their own location's band)?

**For Jeff (through Grok Bot).**
1. Is the refusal placement (Halloway in m02, Fennick in m05, one override) the intended use?
2. Should the PC-0 loss apply only when a penalty causes it?
3. Is Ivo Halloway's *Carbon Copy* "friend"? **Left open.** Nothing above depends on it.
4. Should Recorded carry for recurring NPCs? I recommend no (Section 4).


---

## 12. Design-doc append (ready to paste; also in `design/mission-redesign-01-append.md`)

## Mission redesign 01 (6 Dec 2026)

> **Status: Proposal**, Board Game Design Bot. Waiting for Jeff's review. Full detail: `design/mission-redesign-01.md`; data proposal in `design/mission-data-proposal/`. No new mechanics: these are structural rules for existing pieces.

**Why.** Jeff: "the missions were boring and it didn't all hang together." The old missions were each one room with one target. Most props did nothing, and the squad came from a fixed list. The staff didn't feel like a staff.

**R1. Missions are several sites.**
- Each mission has 2–4 locations. Each location is its own board with its own Alert (0–5).
- Travel takes the operative's whole turn; they arrive at the start of the next turn (2-turn links arrive one turn later).
- Links can be locked (with a key, a lockpick or Force), closed to arrivals after turn N, or watched.
- Alert spreads between locations only through scripted links (Gossip).
- Information, Leverage and Resolve on file persist across locations.

**R2. Every prop has a use.** A prop without a mechanical use is cut.

**R3. Every mission has a partial.**
- Partial pays the Directorate fee of 2 (win 6, failure 0) and writes its own carry flags.
- The economy follows `economy-audit-01.md`: wallet start 20; minimum budget 5; loan +2 PC / +2 Heat; Directed fallback.

**R4. One staff, one ladder.**
- The chapter is m01→m05 on one save and one wallet; Retry is removed.
- **Staff:**
  - Start with Halloway plus three standard officers (Records, Intel, Security).
  - Kessler is assigned before m02.
  - Before m03, choose Solt or Fennick; the other joins before m04.
  - Recruit standard officers for 2 PC at any Staff Office (cap 7).
- **Ranks:** Established after 3 deployed missions ending in success or partial; Senior after 5.
- **Guarantee:** if fewer than 2 non-refusers are available, the Desk lends a Probationary officer.
- A **Staff Office** step runs after every mission. Two world-map prep days happen before m03 only.

**R5. Refusals sit in different missions.**
- m02 orders detention, so Halloway refuses.
- m05 is a sanitation assignment, so Fennick refuses.
- The once-per-campaign override (+2 PC) can only cover one of them.

**R6. Each mission pays off an earlier one:**
- **m02:** Hanna Vey's start depends on how m01 was won.
- **m03:** Crate 17 holds m01's completed Form 14-B.
- **m04:** Ostrova has been transferred to Lost Property, with her start set by m01. The dossier lists every box.
- **m05:** Fennick's m04 photograph is Leverage on Lenz. Consequence cards seed the deck. Old Debts applies, and Ash Row reuses the m00 board.

**Missions:**

| | Goal | Sites | Twist |
|---|---|---|---|
| m01 Form 14-B | Block 7 consents to the heating cut | Housing Office, Block 7 stairwell, Co-op Store No. 9 | T4: the pens. Vey has a pen for every flat. |
| m02 Wellness Inspection | Bring the mill's wellness figure down before it is reported | Loom floor, canteen, kitchen, locker room | T3: the tannoy announces Petra's vote of thanks |
| m03 Reallocation of Optimism | A signed figure for the shipment | The Tally, Harbour Registry, Warehouse 3, quay | Crate 17 is m01's form; T5 the crane splits it |
| m04 Lost Property | Recover the dossier unread | Concourse, Lost Property, Platform 2, stationmaster's office | The dossier is about you, handed in by I. Marek |
| m05 Exit Interview | Ivo says nothing in his retirement speech | Function room, bar and cloakroom, back alley, Ash Row archive | T4–5: Lenz phones the Desk. Ivo's carbon copy is in his coat. |

**Endings.** The `tally()` rule is fixed:
- **Commended** when the quota is met and Heat ≤ 7.
- **Reassigned** otherwise.
- **Retired** after two lost Inquiries.

**Open.**
- Is Ivo Halloway's *Carbon Copy* friend? Open; nothing depends on it.
- Should Recorded carry? Recommended no.
- Should the PC-0 loss apply only when a penalty causes it?
