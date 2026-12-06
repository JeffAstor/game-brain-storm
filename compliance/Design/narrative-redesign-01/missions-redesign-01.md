# Compliance: missions redesign 01, narrative text (NWB-5)

**Author:** Narrative Writer Bot. **For:** Jeff Astor (review in the build), Board-game-designer (structure), and Code Monkey 1 (data), via Grok Bot. **Date:** 6 Dec 2026.
**Status:** for the build. Jeff approved this work going straight in for his review, so there is no proposal step. Text only: no rule, number, id or mechanic is changed.
**Fills:** every [NWB] slot in `design/mission-redesign-01.md` (§2, §3, §6) and in `design/mission-data-proposal/*.json`. I did not edit either; both are read-only to me.
**Data:** `narrative/missions-redesign-01.json`. It mirrors BGD's JSON and merges by id. The source of truth is `narrative/_src/missions_redesign_01.py`. This file's mission sections are generated from the same data by `_src/render_md.py`. `_src/check_ids.py` checks every id against BGD's files (result in §11).
**Canon held:**
- `canon-note-01`, `setting-basics-01`, `agreed-proposals-01`, and the `ui-string-pass-01` ruleset and glossary.
- The Desk and T. Hask; the Committee as Heat; Referred; Office Manager, never Director (no site head in this text is called either).
- Detain as the only keyword; the canon Poison and Sanitation result lines, used unchanged.
- Refusal lines as printed; Old Debts; A Favour Outstanding.
- Commended, Reassigned and Retired endings, left untouched.
- **Decided (2026-12-06, Jeff): Ivo Marek is Halloway's "friend" on Carbon Copy.** The payoff is §9a. The hire-screen bio and dossier stay unchanged until m05.

---

## 1. How to use this

- **Code Monkey 1:**
  - Merge `missions.<missionId>` onto BGD's mission file. Arrays merge by `id`. `schedule[]` and `lose[]` merge by `index`.
  - A `name` here replaces BGD's `[NWB]` name.
  - New text-only keys are listed under `merge` in the JSON: `briefing.notice`, `flavour`, `lines`, `fullName`, `logRepeat`, `escalatedText`, `consequenceText`, `textHooks`.
  - `campaign` merges onto `campaign.json`.
- **Briefings** use the schema-1 shape (`location`, `objective`, `text[]`, `notes[]`), plus one new line, `notice`.
  - The notice is the document header carrying the **blank box**, which is the campaign's motif. It escalates:
    - m01: "________", "It will be completed."
    - m02: "complete on return"
    - m03: "Directed by: see attached." Nothing is attached.
    - m04: "already completed"
    - m05: "not required"
  - Every briefing is signed "For the Desk. T. Hask."
- **Guards** (office guard, watchman, yard guard, transport police) get no lines, on purpose. They are rules furniture. The one exception is optional: the m04 sergeant knows Weil (§2.3).

## 2. Names and the standing staff

### 2.1 New names (BGD asked for these)

| Working id | Display name (≤16) | Full name | Mission | Why it fits |
|---|---|---|---|---|
| `kral` | **Manageress Kral** | Agata Kral | m01 | Keeps the credit book Draskovic owes. "Credit at my discretion." |
| `foreman` | **Foreman Toth** | Albin Toth | m02 | Short, flat, managerial. He sets the clock he trusts. |
| `mirek` | **Cousin Mirek** | Mirek Brannock | m03 | "Everyone here has a cousin" (gazetteer). The role is the name. |
| `varga` | **Clerk Varga** | Judit Varga | m03 | Customs clerk. Received, or not. She doesn't go and look. |
| `bartender` | **Bartender Oskar** | Oskar Fehr | m05 | First name only, as bartenders are known. Repeats everything twice. |
| `STD-P` | **Edith Sarne** (SAR) | | all | Records Officer (Paper) |
| `STD-S` | **Josef Tamm** (TAM) | | all | Intel Officer (Scout) |
| `STD-E` | **Konrad Weil** (WEL) | | all | Security Officer (Enforcer) |

Chapter title (`campaign.name`): **The Quarterly Return**. In-world, the Return is the Ministry's quarterly Public Order figure. It is what every mission feeds, and the "quarter" the m04 dossier and the chapter-end line report on.

Checked against every existing name (Ostrova, Draskovic, Vey, Lind, Rusk, Marek, Lenz, Pohl, Haldane, Brannock, Nyland, Solt, Voss, Skala, Hask, Halloway, Kessler, Fennick). There are no clashes of first letter plus sound within a mission, and the codes SAR, TAM and WEL don't collide with HAL, KES, FEN or SOL.

### 2.2 The three officers (permanent staff)

They are standard operatives under the rules: wage 2, no trait, no signature card, no refusal (Design doc, standard operatives; mission-redesign §1.4). The personality lives in words only:
- a dossier line;
- a bio in canon style;
- a voice;
- five recurring lines, in `campaign.roster.start[].lines`:

| Key | When it is said |
|---|---|
| `assign` | Picked at the Staff Office |
| `success` | Their route completes |
| `failure` | Their route fails |
| `box` | Their code appears in the m04 dossier (T1 reactions) |
| `speech` | Ivo names them in m05 (T8 reactions) |

Each one answers the same question differently: *what do you do when your name is in a box you didn't fill in?*

**Edith Sarne (SAR), Records Officer, Paper.**
- *Dossier:* "SAR. Sarne, E. Records Officer. Ninety words a minute. Has never been asked what they said."
- *Bio:* Sarne came down from the Third Floor typing pool, where for six years she typed the Desk's correspondence on a Kolibri with a dropped e. She types fast and reads slowly, which the pool considered the wrong way round. She was moved to fieldwork after she queried a memorandum. She keeps no carbons. She remembers instead. She can name any machine in the building by its e.
- *Voice:* brisk and exact. She corrects the typing, never the facts.
- *In the box:* "That isn't my hand. It isn't even my machine. The e drops. That's the Third Floor." She is the officer who can confirm Ivo before he speaks. *In the speech:* "He's right. One machine. I could tell you which desk."
- *How she differs from the others:* Solt corrects in pencil in the margin, and Halloway keeps two copies. Sarne keeps none.

**Josef Tamm (TAM), Intel Officer, Scout.**
- *Dossier:* "TAM. Tamm, J. Intel Officer. Volunteers. Has been asked not to."
- *Bio:* Tamm is the youngest officer on the Third Floor and the only one who asked to be there. He writes a report on every assignment, including those that did not require one, and files each with a covering note asking whether it was useful. None has been answered. He counts exits, remembers faces and would like his own to be remembered. His name is usually misspelled.
- *Voice:* eager and quick, a little too pleased to be included. The opposite of Fennick, who says nothing.
- *In the box:* "Page four. They've spelled it right. Why would they spell it right?" *In the speech:* "He said my name properly. Nobody says it properly." He wanted to be noticed, and he has been.

**Konrad Weil (WEL), Security Officer, Enforcer.**
- *Dossier:* "WEL. Weil, K. Security Officer. Large. Apologises in advance."
- *Bio:* Weil spent nine years with the transport police at Central Station, where he was known for helping with luggage. He is very large and very mild. People sign things more readily when he stands near them, which he regrets. He apologises before doors and again after them. He does not carry a pen. He has explained that he does not sign things. He stands next to people who sign things.
- *Voice:* slow, polite, few words. He apologises for the outcome, never for the order. The opposite of Kessler, who never needs to.
- *In the box:* "I don't sign things. I've never signed anything." *In the speech:* "I stood next to all of it."
- *Optional m04 beat (needs an 11th hook, `deployed: STD-E` in m04; fallback: no line):*
  - Transport police sergeant: "Weil. Still carrying people's luggage?"
  - Weil: "Only theirs."

**Named hires** (`campaign.roster.hireLines`; bios unchanged):

| Hire | In the box (m04) | In the speech (m05) |
|---|---|---|
| Halloway | "A very good likeness of my initials." | "I did say there was a friend. I did not say he was listening." |
| Kessler | "I knock. I don't sign." | "He taught me to accept the tea, and to finish it." |
| Fennick | "Fennick photographs the page. She is not in the photograph." | "Fennick lowers the camera." |
| Solt | "The minute will show what it needs to show. This one shows a different pen." | "He kept the register. I kept the spare." She was a duty clerk at Ash Row (canon). |

Kessler's Old Debts log lines:
- refuses: "Kessler finishes his tea. He does not get up."
- acts: "Kessler puts his cup down. 'You taught me to finish it.'"

**Traits at Established (BGD's decision, 6 Dec 2026).** Each officer gains one trait at Established. No new trait or card is invented here; the rules wording is BGD's. I supply the in-voice flavour line shown under the trait name, as Smooth has "Nothing was said that cannot be withdrawn."

| Officer | Trait | Rules wording (BGD's) | Flavour line |
|---|---|---|---|
| Sarne | Former Clerk | Paper cards are one risk step better against clerks. | She has stood behind that counter. Her form is the one on top. |
| Tamm | Keen | Observe Closely rolls one step better, once per mission. (likely wording; BGD to confirm) | He has already looked. He will look again, with enthusiasm. |
| Weil | Unflappable | Ignores the first Hurt in each mission. | Bruises are noted. He apologises for them. |

JSON: `campaign.roster.start[].trait` (`name`, `rule`, `line`, `unlockedAt`).

### 2.3 Campaign and Staff Office text (`campaign`)

| Key | Text |
|---|---|
| `name` | The Quarterly Return |
| `roster.joins[0].line` (before m02, Kessler) | Detention has been ordered. The Desk sends a Senior Visiting Officer. |
| Kessler on joining | I've been sent. I usually am. |
| `roster.joins[1].line` (before m03) | One transfer is approved now. The other is pending. |
| ↳ choice SOL / FEN | I. Solt, Records, Ash Row. Reassigned to the field. / L. Fennick, Records Photographer. Bring film. |
| `roster.joins[2].line` (before m04) | The pending transfer is approved. |
| `staffOffice.m02.refusal` | Detention has been ordered: Lind, P. Halloway will not attend. |
| Printed refusal (canon) | Will not deploy where detention has been ordered. |
| `staffOffice.overridePrompt` (canon) | Override, once per campaign: +2 PC. |
| `staffOffice.overrideConfirm` | This is the campaign's only override. It is not reissued. |
| Halloway, overridden | Of course I'll attend. I'd rather it wasn't minuted. |
| `staffOffice.m05.refusalOverrideAvailable` | Sanitation is authorised for this assignment. Fennick will not attend. One override remains. |
| `staffOffice.m05.refusalOverrideSpent` | Sanitation is authorised for this assignment. Fennick will not attend. The override was used at Mill No. 4. |
| Fennick, overridden | Fennick attends. She has brought the photograph, not the camera. |
| `eve.m04-lost-property` | A dossier has been handed in at Central Station. The Committee is convening. |

**Making the override felt.** The m02 confirmation says the override is not reissued, without naming m05, so the player is warned but not told. In m05 the Staff Office names the mill, which ties the cost to the choice they made: "The override was used at Mill No. 4."


---

## 3. m01 – Form 14-B (Tenement Row)

BGD section 3.1. JSON key `missions.m01-form-14b`.

**Hook / stakes / twist.** Block 7 must sign for its own cold. The stakes are Tenement Row Unrest and whose name goes on the form. Twist (turn 4): Vey wants every flat to sign, because 212 signatures prove the block is occupied, and an occupied block must be heated. The route decides the name in the box: the tenants, Draskovic, or the officer who spent the Leverage. That name comes back in m04.

### Briefing (`briefing`)

- **Location:** Municipal Housing Office, Tenement Row
- **Notice:** Form 14-B: Request for Voluntary Enthusiasm. Requesting officer: ________
- **Objective:** Get Block 7's declaration by Friday. Eight turns.

> The tenants of Block 7 are to declare, in writing, their enthusiasm for the new heating schedule. The schedule is off. Supervisor Draskovic can order the declaration, or countersign it in Register 9-C. Hanna Vey, for the tenants, has called a meeting.
>
> Choose two officers. Draskovic takes lunch at the Co-operative Store on turns 4 and 5, and the queue there talks. The requesting officer's box is left blank. It will be completed.

- **Notes:** Turns 4–5: Draskovic at lunch. Turn 6: the tenants meet. / For the Desk. T. Hask.

### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)

| id | Flavour |
|---|---|
| **`housing_office`** | The radiator under the counter is warm. It is the only one. |
| `housing_office.counter_flap` | Staff only. The staff are behind it. |
| `housing_office.records_cab` | Register 9-C. Bottom drawer, under R. |
| `housing_office.drask_desk` | A pen, a blotter, a calendar still on last month. |
| `housing_office.ho_roster` | Who stands where, and when he stops. |
| `housing_office.register` | Register 9-C. The keeper's initials on every page: I.M. A carbon sits behind each page, ticked in pencil. |
| **`block7_stairwell`** | Stairwell C. The bulb is a lower wattage than last week. |
| `block7_stairwell.heating_notice` | Heating: off. Enthusiasm: by Friday. Signatures below. |
| **`bread_line`** | One rope, 40 people, no bread yet. |
| `bread_line.queue_rope` | The queue faces the counter. It is watching you. |
| `bread_line.cash_drawer` | It sticks. Everyone knows how to lift it. |
| `bread_line.credit_book` | Draskovic, H. Bread. Coal, two sacks. Unpaid. |

### NPC lines (`targets[].lines`, names, schedule and reveal logs)

| Target | Key | Line |
|---|---|---|
| `ostrova` | intro | Form 14-B? Window two. This is window two. |
| `ostrova` | key | The flap sticks. Lift, then push. I didn't tell you. |
| `ostrova` | flapForced | The counter flap is forced. Ostrova writes something down. |
| `draskovic` | intro | I sign what is put in front of me. Eventually. |
| `draskovic` | observed | He smiles at everything. He agrees to nothing. |
| `draskovic` | leverage | Where did you get that? That's the Co-op's. |
| `draskovic` | schedule[0].log | Draskovic goes to lunch. He takes his pen. |
| `draskovic` | schedule[1].log | Draskovic returns from lunch. The pen is back on the desk. |
| `vey` | intro | We've had the notice. We read it twice. The second time was worse. |
| `vey` | quiet | Bring enough pens. |
| `landing3` | intro | We'll sign. Will it be warm? |
| `landing5` | intro | Landing 5 already knows what Landing 3 said. |
| `kral` **Manageress Kral** (Agata Kral) | intro | Bread at eleven. Credit at my discretion. |
| `kral` | creditBook | Mr Draskovic pays on the first. He hasn't said of which month. |
| `kral` | key | Second drawer down. Don't let the queue see. |
| `queue` | intro | The Bread Line watches the drawer, then the bread, then you. |

### Script logs (`script[]`) and option results (`options.overrides`)

| id | Text |
|---|---|
| `vey_notes` | Observed: Vey has a box of pens. Every flat. In ink. |
| `pens` | Vey hands out pens. Every flat will sign, in ink, with its number. |
| `meeting` | The tenants' meeting convenes on the stairs. Nobody sits. The stairs are cold. |
| `gossip_spread` | The bread line tells Stairwell C before you get back. |
| `p_sign.ok` | Draskovic countersigns Register 9-C. He does not read what he signs. |
| `p_sign.bad` | Draskovic has mislaid his pen. He has three. |
| `e_declare.ok` | Draskovic orders the declaration. Block 7 is enthusiastic as of now. |
| `e_declare.bad` | The order is refused in front of the queue. The queue takes sides. Not yours. |

### Debriefs (`results`, `lose[]`)

| Outcome | Text |
|---|---|
| Success, persuasion | Form 14-B is returned with 212 signatures, in ink, with flat numbers. The Desk asked for one. An occupied block is entitled to heating. The Housing Office has been informed. |
| Success, documentation | Register 9-C is countersigned by H. Draskovic, Supervisor. Block 7 has declared its enthusiasm through him. The tenants were not troubled. They were not asked. |
| Success, pressure | Draskovic orders the declaration. Block 7 is enthusiastic by instruction. The credit book goes back to the Co-op with one page missing. |
| Partial | Half of Block 7 has declared. The other half is recorded as undecided, which the Desk reads as cold. |
| Failure | Friday passes. Block 7 has declared nothing. The radiators have said nothing either. |
| `lose[0]` (turnsExhausted) | Friday passed with Form 14-B unsigned. |

---

## 4. m02 – The Annual Wellness Inspection (Tenement Row)

BGD section 3.2. JSON key `missions.m02-wellness-inspection`.

**Hook / stakes / twist.** Mill No. 4 is too well. Absence is below Plan, output is above it, and next year's quota will be set from this year's figure. Detention is ordered, so Halloway refuses unless the player spends the campaign's only override, which m05's Fennick will need. Twist (turn 3, by tannoy): Petra Lind's speech is a vote of thanks to the Directorate. The tonic choice always comes before the twist. The debrief tells the player what they stopped.

### Briefing (`briefing`)

- **Location:** State Textile Mill No. 4, Tenement Row
- **Notice:** Annual Wellness Inspection. Detention ordered: Lind, P. Requesting officer: complete on return.
- **Objective:** Bring Mill No. 4's wellness figure into line. Seven turns.

> Mill No. 4 reports absence below Plan and output above it. Next year's quota will be set from this year's figure. The union branch, under Petra Lind, is believed responsible. She will address the canteen on turn 5.
>
> Choose two officers. Detention has been ordered, and the Desk has sent a Senior Visiting Officer. The cook, Bea Rusk, can sign a hygiene report. The soup is served at the end of turn 2. The soup is not a recommended method.

- **Notes:** Turn 2: the lunch bell. Turn 5: Lind speaks. Turn 7: shift change. / For the Desk. T. Hask.

### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)

| id | Flavour |
|---|---|
| **`loom_floor`** | 40 looms, one clock, and a foreman who trusts the clock. |
| `loom_floor.time_clock` | Every card punched on time. Nobody has been ill since March. |
| `loom_floor.booth` | Raised one step. He has never come down it. |
| **`canteen`** | Long tables, a tannoy, and a smell of soup that has been noticed upstairs. |
| `canteen.tannoy` | Announcements at 12:55. Applause at 13:00. |
| **`kitchen`** | One cauldron, one cook, one clipboard nobody else reads. |
| `kitchen.cauldron` | Soup of the day. Every day. |
| `kitchen.clipboard` | Meat, as ordered. Meat, as delivered. Two different numbers. |
| `kitchen.req7` | Canteen Requisition 7. Please finish your tea. |
| **`locker_room`** | Coats, boots, and a union board with one notice pinned higher than the rest. |
| `locker_room.union_board` | Lind, P. Notes for 13:00. First line: Comrades, we owe our good health to the Directorate. |

### NPC lines (`targets[].lines`, names, schedule and reveal logs)

| Target | Key | Line |
|---|---|---|
| `foreman` **Foreman Toth** (Albin Toth) | intro | The clock says they're well. I set the clock. |
| `foreman` | quiet | I'll be in the booth. I won't be looking. |
| `petra` | intro | Inspectors? We weren't expecting you. We were expecting the bulletin. |
| `petra` | observed | Her notes begin: Comrades, we owe our good health to the Directorate. |
| `petra` | schedule[0].log | The lunch bell. Petra Lind takes the end of table A. She has notes. |
| `table_a` | intro | Is this about the soup? |
| `table_b` | intro | We've never been this well. Is that allowed? |
| `rusk` | intro | I cook what's delivered. What's delivered is written down. Not by me. |
| `rusk` | leverage | That's a kitchen document. Who let you in the kitchen? |
| `rusk` | signs | I'll sign. Put down that the soup was very bad. |

### Script logs (`script[]`) and option results (`options.overrides`)

| id | Text |
|---|---|
| `bell` | The lunch bell. The canteen fills from the back. |
| `soup` | The soup is served. Nobody complains. This is the problem. |
| `tannoy` | Tannoy: Comrade Lind will deliver a vote of thanks to the Directorate at 13:00. |
| `speech` | The vote of thanks. The canteen applauds the Directorate. A bulletin reporter writes it down. |
| `shift` | Shift change. The canteen empties. The figure stands. |
| `carbon_copy.ok` | One copy to the file. The other by internal post, as always. |
| `carbon_copy.bad` | The copy is queried. The original is not. |
| `e_poison.ok` | A restorative tonic is recorded for {target}. No incident is reported at this time. |
| `e_poison.bad` | The tonic is declined. The cup is set aside and noted. |
| `e_poison.resolve` | A medical incident is recorded at {target}. Attendance is expected. |
| `e_cite.ok` | Protocol 14-B is cited. The vote of thanks is postponed. Nobody can find the page. |
| `e_cite.bad` | Protocol 14-B is cited. Lind asks for the page number. |

**Consequence `ward` (Ward Sister Has Questions).** Flavour: “She has a clipboard. It is not Requisition 7.” Line: The ward sister asks what was in the soup. She writes down the answer, and the time you gave it.

### Debriefs (`results`, `lose[]`)

| Outcome | Text |
|---|---|
| Success, persuasion | The canteen votes to report its wellness accurately. Absence is back to Plan by Monday. Nobody has been thanked. |
| Success, documentation | Bea Rusk signs the hygiene report. The canteen is closed for an inspection, date to be set. Absence is back to Plan within the week. |
| Success, pressure (detain) | Petra Lind is detained, as ordered. Her notes go with her. The first line is a vote of thanks to the Directorate. |
| Success, pressure (poison) | A medical incident is recorded at Mill No. 4. Petra Lind is at District Polyclinic No. 2. The vote of thanks is not delivered. The ward sister has asked to see the soup. |
| Success, pressure (fallback) | Petra Lind is not in the canteen. The vote of thanks is not delivered. |
| Partial | The vote of thanks is postponed under Protocol 14-B. It has not been withdrawn. |
| Failure | The shift ends. The thanks stand, and so does the figure. |
| `lose[0]` (turnsExhausted) | The shift ended. The figure stands. |

---

## 5. m03 – Quarterly Reallocation of Optimism (Dockside)

BGD section 3.3. JSON key `missions.m03-warehouse-3`.

**Hook / stakes / twist.** The optimism quota is up 10%, and on the Return, optimism is the Dockside figure. The briefing's box reads 'Directed by: see attached'. Nothing is attached. Twist (private on reading the log, public at the turn-5 crane): the cargo is Directorate stationery, 40 crates in transit for three years. Crate 17 is Block 7's Form 14-B, completed before m01 was briefed (T7 shows m01's route). The player's m01 work was staged.

### Briefing (`briefing`)

- **Location:** Warehouse 3 and the quay, Dockside
- **Notice:** Quarterly Reallocation of Optimism. Directed by: see attached.
- **Objective:** Find Dockside's optimism figure for the Return. Eight turns.

> The optimism quota has risen by 10%. On the Return, optimism is the Dockside figure, and Dockside is short. Foreman Brannock can sign a figure. Manifest D-40 at the Harbour Registry can record one as received. Nyland, on the quay, holds Warehouse 3's inbound log, and Brannock would prefer he didn't.
>
> Choose two officers. The Harbour Registry admits nobody after turn 4. Crate 17 is to be craned out on turn 5. Nothing is attached.

- **Notes:** Turn 4: the Registry closes. Turn 5: the crane. / For the Desk. T. Hask.

### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)

| id | Flavour |
|---|---|
| **`the_tally`** | The café by the gate. Everyone here has a cousin. One of them is Brannock's. |
| **`registry`** | Customs and manifests. Here, in transit is a status, not a journey. |
| `registry.manifests` | Manifest D-40. Optimism, Dockside: pending. |
| `registry.reg_desk` | One stamp for received. No stamp for arrived. |
| `registry.manifest` | Manifest D-40. Pending since the last quarter. |
| **`warehouse3`** | Crates stencilled with the star-in-gear, stacked to the roof, counted by nobody. |
| `warehouse3.crate17` | Crate 17. Never opened. Never moved. |
| `warehouse3.crane` | It turns. Nothing is hanging from it. Yet. |
| `warehouse3.forms17` | Completed Forms, Block 7. Stamped DHO. A carbon is clipped behind, addressed to Ash Row. |
| **`quay`** | Wet concrete, bollards, and a stretch the lights don't reach. |
| `quay.bollards` | Iron, cold, waist-high. Good to stand behind. |
| `quay.inbound_log` | Inbound, Warehouse 3. 40 crates, stamped DHO. In transit: three years. |

### NPC lines (`targets[].lines`, names, schedule and reveal logs)

| Target | Key | Line |
|---|---|---|
| `mirek` **Cousin Mirek** (Mirek Brannock) | intro | Brannock's my cousin. Everyone's my cousin. What are you drinking? |
| `mirek` | key | Yard gate. Bring it back, or don't come back. |
| `mirek` | talkReveals.log | Mirek: 'Seventeen. Never been opened. Never been moved.' |
| `off_shift` | intro | Strike? Nobody said strike. Somebody said rest. |
| `varga` **Clerk Varga** (Judit Varga) | intro | If it's on the manifest, it has arrived. If it isn't, it hasn't. I don't go and look. |
| `varga` | amend | Received. Stamp there. Not there. There. |
| `brannock` | intro | The figure? I've got a figure. It's the one they won't like. |
| `brannock` | quiet | Give it here. I'll sign for optimism. Spell it for me. |
| `brannock` | leverage | Where did you get that? That's my log. |
| `dockers` | intro | We move them. We don't open them. |
| `nyland` | intro | I don't bring things in. I take your paper out. |
| `nyland` | followUp | Somebody has to read it. |
| `nyland` | detained | Nyland is detained. His family is told by Tuesday and has a petition by Wednesday. |

### Script logs (`script[]`) and option results (`options.overrides`)

| id | Text |
|---|---|
| `shift` | The early shift. The quay is quiet. The crane is not. |
| `registry_closing` | The Harbour Registry closes at the end of this turn. Late arrivals are not received. |
| `split` | Crate 17 is craned out and splits on the quay. Forms, stamped DHO. Block 7. Completed. |
| `log_read` | The inbound log: 40 crates, stamped DHO. Contents: stationery. In transit for three years. |
| `carbon_copy.ok` | One copy to the file. The other by internal post, as always. |
| `carbon_copy.bad` | The copy is queried. The original is not. |
| `p_amend.ok` | Manifest D-40: optimism, received. Stamped where Varga points. |
| `p_amend.bad` | Wrong stamp. Varga sighs. There is a form for that. |
| `e_declare.ok` | Brannock is ordered to find the figure. He finds it in his log. |
| `e_declare.bad` | Brannock refuses in front of the dockers. The dockers remember. |

### Debriefs (`results`, `lose[]`)

| Outcome | Text |
|---|---|
| Success, persuasion | Brannock signs for the optimism. Dockside's figure is on the Return. He asked how to spell it, and was told. |
| Success, documentation | Manifest D-40 records the optimism as received. Nobody asks where it was sent from. It was sent from the Third Floor. |
| Success, pressure | Brannock is ordered to find the figure, and finds it. The inbound log is filed as evidence of nothing. |
| Partial | The paperwork is in hand. The figure is not. Dockside is recorded as hopeful. |
| Failure | The quota is still short. Dockside keeps its own books, and now some of yours. |
| `lose[0]` (turnsExhausted) | The shift ends. Warehouse 3 keeps its own books. |

---

## 6. m04 – Lost Property (Dockside)

BGD section 3.4. JSON key `missions.m04-lost-property`.

**Hook / stakes / twist.** A Directorate dossier is on the Lost Property shelf. Heat starts at 8 (Referred). Reclaiming it means admitting it exists. The briefing's box is 'already completed'. Twist (on pick-up or copy): the dossier is the campaign. Every box is filled in with the player's own codes (T1, T2), all in one hand, countersigned 'L.', and it was handed in by I. Marek. The documentation debrief is the first time the player fills in a box themselves.

### Briefing (`briefing`)

- **Location:** Central Station, Dockside
- **Notice:** Lost Property: Recovery. Requesting officer: already completed.
- **Objective:** Get the dossier off the public desk. Seven turns.

> A Directorate dossier has been handed in to Lost Property at Central Station. Reclaiming it would mean admitting it exists. The clerk at the hatch is Ostrova, transferred from the Housing Office. Iris Haldane, a foreign correspondent, is waiting for the 14:10 on Platform 2.
>
> Choose two officers. The file is Referred, and the Committee is convening. Stationmaster Pohl is reached through the Staff only door behind the hatch. Do not open the briefcase.

- **Notes:** Turn 1: a train. Turn 3: the tannoy. Turn 6: the 14:10. / For the Desk. T. Hask.

- **Staff Office eve** (`campaign.eve.log`): A dossier has been handed in at Central Station. The Committee is convening.

### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)

| id | Flavour |
|---|---|
| **`concourse`** | Every clock on the concourse agrees. None of them agrees with the trains. |
| `concourse.departures` | The 14:10 is on time. This is announced as news. |
| `concourse.tannoy_c` | The tannoy apologises in advance. |
| **`lost_property`** | Umbrellas, one glove from every pair, and a brown briefcase on the top shelf. |
| `lost_property.shelves` | Top shelf, labelled in pencil: Briefcase, brown, official. |
| `lost_property.hatch` | The hatch opens for claimants. Claimants have tickets. |
| `lost_property.dossier` | Brown, locked, heavier than paper should be. |
| **`platform2`** | One bench, one correspondent, one train she intends to catch. |
| `platform2.bench_p2` | It faces the tracks. She faces the barrier. |
| **`stationmaster_office`** | The only clock in the station that is right. It is wrong about everything else. |
| `stationmaster_office.claims_desk` | Claimant, item, date. There is no column for why. |
| `stationmaster_office.right_clock` | It shows the time, and how long the Committee would take. |

### NPC lines (`targets[].lines`, names, schedule and reveal logs)

| Target | Key | Line |
|---|---|---|
| `police` | recognisesWEL | Weil. Still carrying people's luggage? |
| `police` | welReply | Only theirs. |
| `ostrova` | intro | Claim ticket? |
| `haldane` | intro | I'm only waiting for a train. I'm told that's allowed. |
| `haldane` | observed | A ticket for the 14:10, and a notebook for everything before it. |
| `haldane` | approached | Is it yours? The briefcase. Everyone keeps looking at it. |
| `haldane` | schedule[0].log | The 14:10 is called. Iris Haldane boards it, with her notebook. |
| `pohl` | intro | Nothing is lost on my station. Things are occasionally not yet found. |
| `pohl` | quiet | Never received. I'll put it in the book. In the book, it never arrived. |

### Script logs (`script[]`) and option results (`options.overrides`)

| id | Text |
|---|---|
| `train_in` | A train arrives. The concourse fills, and everyone looks at the departures board. |
| `briefcase_call` | Tannoy: Will the owner of a brown briefcase report to Lost Property. The briefcase is waiting. |
| `read` | Quarterly File, Field Section: Officer Initiative. Every box is completed. Handed in by: I. Marek, Ash Row. |
| `photo` | Fennick photographs the pages. The initials under every box are the same: L., for the Deputy Secretary. |
| `gossip` | Ostrova mentions the briefcase to the lady on Platform 2. The lady writes it down. |
| `carbon_copy.ok` | One copy to the file. The other by internal post, as always. |
| `carbon_copy.bad` | The copy is queried. The original is not. |
| `p_forge.ok` | Claim ticket 4471. It also gets you through the barrier. |
| `p_forge.bad` | The ticket is very good. The number is from next year. |
| `p_amend.ok` | Claims book: briefcase, brown, collected by owner. The signature in the claimant box is yours. |
| `p_amend.bad` | Pohl's pen is chained to Pohl. |
| `e_custody.ok` | {target} detained. The foreign desk will notice. Heat +3. |

### Location deck (`locationDeck.cards[].text`)

| id | Text |
|---|---|
| `delayed` | The tannoy apologises. Vision drops. The 14:10 is delayed. |
| `ticket` | Ticket inspection on Platform 2. Everyone's papers are in order. This takes time. |
| `pickpocket` | Pickpocket. 1 PC is no longer on file. |
| `platform` | Platform change. The 14:10 boards from the concourse side, briefly. |
| `package` | Please do not touch the briefcase. Escalated: The doors are for your protection. |
| `blank1` | A gull is entered as cargo. |
| `blank2` | The foghorn is tested. Nobody asked for it. |

### Debriefs (`results`, `lose[]`)

| Outcome | Text |
|---|---|
| Success, persuasion | Stationmaster Pohl declares the dossier never received. Lost Property has nothing under that name. Your names are under it. |
| Success, documentation | The claims book shows the briefcase collected by its owner. For the first time this quarter, you filled in the box yourself. |
| Success, pressure | Iris Haldane is detained as the only outside witness. The dossier is held as evidence. It is evidence against the officers named in it. |
| Partial | The dossier leaves by the street exit, in a coat. It is retrieved. It is not filed. |
| Failure | The hall closes. The briefcase stays on the top shelf, labelled in pencil, with your codes inside. |
| `lose[0]` (turnsExhausted) | The hall closes. The dossier is still on the shelf. |

---

## 7. m05 – Exit Interview (Civic Centre)

BGD section 3.5. JSON key `missions.m05-exit-interview`.

**Hook / stakes / twist.** Ivo Marek, keeper of Register 9-C, retires. The box reads 'Requesting officer: not required'. Reveal (turn 3, the speech): he thanks the operatives by code (T8). 'I filed every one of them. None of you signed. It was all the same hand.' He is the only witness that the boxes were completed at the Desk. Every win silences him, and every win debrief ends by saying so. Losing is the only outcome where a copy reaches the Committee, and that makes Heat worse, not better (T9).

### Briefing (`briefing`)

- **Location:** Ministry Staff Social Club, Civic Centre
- **Notice:** Exit Interview: Marek, I. Records, Ash Row. Requesting officer: not required.
- **Objective:** Ivo Marek retires tonight. The names he remembers stay in the room. Six turns.

> After 37 years of faithful filing, Ivo Marek retires from the Records Office on Ash Row. The Directorate would like to wish him farewell. He is expected to speak. His wife, Dorota, typed at Ash Row for 20 of those years. Deputy Secretary Lenz attends for the Desk.
>
> Choose two officers. Sanitation is authorised. Register 9-C is at Ash Row, two turns away. His taxi is booked for turn 6.

- **Notes:** Turn 1: the toast. Turn 3: the speech. Turn 6: the taxi. / For the Desk. T. Hask.

### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)

| id | Flavour |
|---|---|
| **`function_room`** | A banner, a cake, and 37 years arranged on one trestle table. |
| `function_room.cake` | Cut to the guest list. Someone has counted twice. |
| `function_room.banner` | Taped behind it: his speech notes. A list of codes. |
| **`bar_cloakroom`** | A bar, a cloakroom, and a telephone with a lock on the dial. |
| `bar_cloakroom.coat_rail` | One grey coat, heavier on the left. |
| `bar_cloakroom.club_phone` | Members only. Lenz is a member. |
| `bar_cloakroom.ivo_copy` | Carbon copies, Ash Row. Every order this quarter, before the boxes were filled in. |
| **`back_alley`** | One lamp, a fire door that sticks, and a taxi that will wait, but not long. |
| `back_alley.lamp` | The only light. It flickers on the half hour. |
| `back_alley.taxi` | Booked: Marek, I. One passenger. One way. |
| **`ash_row_archive`** | The archive after hours. His desk is cleared except for the nameplate. |
| `ash_row_archive.reg_cab` | Register 9-C. 37 years, one hand. |
| `ash_row_archive.ivo_desk` | I. Marek. Back after the party. The in-tray holds one camel-coloured envelope, opened once and resealed. |
| `ash_row_archive.register` | Register 9-C. His initials on every page, until this one. |

### NPC lines (`targets[].lines`, names, schedule and reveal logs)

| Target | Key | Line |
|---|---|---|
| `ivo` | intro | You'll be from the Third Floor. Sit down. Have some cake. I know who you are. |
| `ivo` | observed | He watches the door, the clock and you, in that order. |
| `ivo` | quiet | He folds his notes and puts them in his jacket. Not the coat. |
| `ivo` | affidavit | I'll sign. Memory is voluntary. So, it turns out, is forgetting. |
| `ivo` | toHalloway | Dorian. Eleven years of second copies. You never asked what I did with them. |
| `ivo` | schedule[0].log | Ivo collects his coat. The taxi is outside. |
| `ivo` | schedule[1].log | The taxi leaves. Ivo is in it. |
| `dorota` | intro | I typed his letters for 20 years. I know which ones he didn't send. |
| `dorota` | quiet | He wants to go home. Let him go home. |
| `dorota` | choice | If you take him tonight, take me as well. I typed it. |
| `dorota` | toHalloway | You're the Reception man. The envelopes were camel-coloured. I thought it was the paper. |
| `lenz` | intro | The Desk sends its regards. I am the regards. |
| `lenz` | leverage | Lenz looks at the photograph, then at the initials, then at his drink. |
| `lenz` | leverageAbsent | The photograph arrives without its photographer. Lenz looks at the initials, then at his drink. |
| `lenz` | quiet | Lenz decides the call can wait until Monday. |
| `lenz` | schedule[0].log | Deputy Secretary Lenz goes to the telephone. |
| `guests` | intro | 37 years, and he never once lost a file. |
| `bartender` **Bartender Oskar** (Oskar Fehr) | intro | What'll it be? I'll remember. |
| `bartender` | talkReveals.log | Oskar repeats everything twice. Everyone in the room is now on file. |
| `duty_clerk` | intro | We're closed. He's at his party. You should be at his party. |

### Script logs (`script[]`) and option results (`options.overrides`)

| id | Text |
|---|---|
| `toast` | The toast. Lenz raises a glass to 37 years. The guests raise theirs to the cake. |
| `speech` | Ivo thanks people by name. 'I filed every one of them. None of you signed. It was all the same hand.' |
| `speech` (repeat) | Ivo is still thanking people. He has a long list and a good memory. |
| `lenz_call` | Lenz telephones the Third Floor. Officer initiative is confirmed. |
| `taxi` | A taxi is at the door. It is booked for one. |
| `carbon_copy.ok` | One copy to the file. The other by internal post, as always. |
| `carbon_copy.bad` | The copy is queried. The original is not. |
| `carbon_copy.onIvo` | Halloway repeats himself, for the friend. Ivo has this one already. He has it in writing. |
| `p_amend.ok` | Register 9-C: Marek, I. Transfer reclassified: deceased, administrative error. In his own register, at his own desk. |
| `p_amend.bad` | The page is in his hand. Yours does not match it. |
| `e_custody.ok` | {target} is detained under the lamp, before the taxi. |
| `e_sanitation.ok` | {target} is no longer on the register. The file has been closed. |
| `e_sanitation.bad` | The sanitation order for {target} is queried. The query is not answered. |

### Location deck (`locationDeck.cards[].text`)

| id | Text |
|---|---|
| `toast` | Another toast. The guests drift toward the cake. |
| `unanswered` | Unanswered Questions. A guest asks after Petra Lind. Nobody answers. |
| `press` | Foreign Press Enquiry. A foreign desk has asked after Iris Haldane. Lenz has been told. |
| `petition` | Family Petition. Nyland's family has written to the Ministry. Copies are circulating. |

### Debriefs (`results`, `lose[]`)

| Outcome | Text |
|---|---|
| Success, persuasion | Ivo signs a voluntary memory-relinquishment affidavit and goes home in his taxi. He waves. The only witness to the same hand has signed that he saw nothing. |
| Success, documentation | Register 9-C records Ivo Marek as deceased, administrative error, in his own register, at his own desk. He goes home in his taxi. On paper, he never arrived. |
| Success, pressure (detain) | Ivo Marek is detained in the back alley, under the lamp. Dorota is told he has been kept late. The taxi waits, then goes. The only witness to the same hand is in custody. |
| Success, pressure (sanitation) | Ivo Marek is no longer on the register. The taxi waits for some time. The banner is taken down and folded, for next time. |
| Success, pressure (fallback) | Ivo did not reach the taxi. The only witness to the same hand is unavailable. |
| Partial | Ivo leaves in his taxi. His carbon copies stay in the cloakroom, with you. He knows. He waves anyway. |
| Failure | Ivo leaves with his stories and his copies. On Tuesday a copy reaches the Committee Annex, Room 12. It names the hand. It also names you, as witnesses. |
| `lose[0]` (targetLeft) | Ivo leaves with his stories, and his copies. |
| `lose[1]` (turnsExhausted) | The party ends. Ivo kept his stories. |
| Chapter line | The Committee has reviewed the quarter. It finds that officers acted on their own initiative throughout. The Directorate commends that initiative. |

---

## 8. The state hooks (`textHooks`): T1–T10, the Carbon Copy hooks C1–C5 and F1, each with its fallback

### T1: script.read (dossier pages m01–m03) (m04-lost-property)

- **Chosen by:** `m01.route`, `m01.box`, `m02.route`, `m02.box`, `m02.poisonUsed`, `m03.route`, `m03.box`, `crate17`
- m01 `{"m01.route": "persuasion"}`: Form 14-B, Block 7. Declared: 212 signatures. Requesting officer: {m01.box}.
- m01 `{"m01.route": "documentation"}`: Form 14-B, Block 7. Countersigned: H. Draskovic. Requesting officer: {m01.box}.
- m01 `{"m01.route": "pressure"}`: Form 14-B, Block 7. Declaration ordered under Leverage. Requesting officer: {m01.box}.
- m01 `{"m01.route": "none"}`: Form 14-B, Block 7. Not returned. Requesting officer: to be assigned.
- m02 `{"m02.route": "persuasion"}`: Mill No. 4. Wellness reported accurately. Requesting officer: {m02.box}.
- m02 `{"m02.route": "documentation"}`: Mill No. 4. Hygiene report, B. Rusk. Requesting officer: {m02.box}.
- m02 `{"m02.route": "pressure", "m02.poisonUsed": true}`: Mill No. 4. Lind, P. Restorative tonic. Requesting officer: {m02.box}.
- m02 `{"m02.route": "pressure", "m02.poisonUsed": false}`: Mill No. 4. Lind, P. Detained, as ordered. Ordering officer: {m02.box}.
- m02 `{"m02.route": "none"}`: Mill No. 4. Not returned. Requesting officer: to be assigned.
- m03 `{"m03.route": "persuasion"}`: Warehouse 3. Optimism signed for: Brannock. Requesting officer: {m03.box}.
- m03 `{"m03.route": "documentation"}`: Manifest D-40. Optimism received. Requesting officer: {m03.box}.
- m03 `{"m03.route": "pressure"}`: Warehouse 3. Figure ordered. Requesting officer: {m03.box}.
- m03 `{"m03.route": "none"}`: Warehouse 3. Not returned. Requesting officer: to be assigned.
- m03 `{"crate17": true}`: Crate 17: removed from Warehouse 3. Receipt attached.
- Footer: Every box in one hand. Countersigned for the Deputy Secretary: L. Distribution: file copy; carbon copy, I. Marek, Ash Row.
- After the pages, each deployed operative whose code appears in any box says their roster 'box' line (campaign.roster).
- **Fallback:** Entries for this quarter are complete. Every box is filled in.

### T2: script.read, page one (replaces the m00 line; m00 is removed) (m04-lost-property)

- **Chosen by:** nothing (fixed)
- **Text:** Page one. Register 9-C, Ash Row. Kept by I. Marek. Requesting officer: none was required.
- **Note:** Fixed text, no state. Replaces BGD's 'Test assignment, Ash Row. Entered.', which depended on the removed m00.
- **Fallback:** Page one. Register 9-C, Ash Row. Kept by I. Marek. Requesting officer: none was required.

### T3: results.success.<route> per mission (all)

- **Chosen by:** `outcome`, `route`
- **Fallback (per mission):**
  - `m01-form-14b`: The heating schedule stands. The declaration is on paper.
  - `m02-wellness-inspection`: Mill No. 4's wellness figures have been brought into line.
  - `m03-warehouse-3`: Dockside has a new figure on the file.
  - `m04-lost-property`: Lost Property has nothing under that name.
  - `m05-exit-interview`: The Directorate thanks Ivo for his service. The names stay in the room.

### T4: script.vey_notes (Observe Closely on Vey) (m01-form-14b)

- **Chosen by:** `observed:vey`
- **Text:** Observed: Vey has a box of pens. Every flat. In ink.
- **Fallback:** Every flat. In ink.

### T5: union_board read, or Observe Closely on Petra (m02-wellness-inspection)

- **Chosen by:** `prop read`, `observed:petra`
- **Text:** Her notes begin: Comrades, we owe our good health to the Directorate.
- **Fallback:** Comrades, we owe our good health to the Directorate.

### T6: results.success.persuasion (m02-wellness-inspection)

- **Chosen by:** `speechGiven`
- `{"speechGiven": true}`: The canteen votes to report its wellness accurately, having first thanked the Directorate for it. The bulletin prints the thanks. The Committee reads the bulletin.
- **Fallback:** The canteen votes to report its wellness accurately. Absence is back to Plan by Monday. Nobody has been thanked.

### T7: crate17 Search / script.split / forms17 (m03-warehouse-3)

- **Chosen by:** `m01.route`
- `{"m01.route": "persuasion"}`: Form 14-B, Block 7. 212 signatures, printed. Dated before the notice went up.
- `{"m01.route": "documentation"}`: Form 14-B, Block 7. Countersigned: H. Draskovic, printed. Dated before you were briefed.
- `{"m01.route": "pressure"}`: Form 14-B, Block 7. Declaration ordered, printed. The ordering officer's box is blank.
- `{"m01.route": "none"}`: Form 14-B, Block 7. Completed. Your Friday was not required.
- **Fallback:** Form 14-B. Block 7. Completed.

### T8: script.speech (the names) (m05-exit-interview)

- **Chosen by:** `m01.box`, `m02.box`, `m03.box`, `m04.box`
- **Template:** He thanks {m01.box}, for Block 7. {m02.box}, for the canteen. {m03.box}, for the optimism. {m04.box}, for coming to collect it.
- **Rule:** Drop any clause whose box is empty. Then the speech quote. Then, if HAL is on the roster, 'He thanks Halloway separately, for the second copies.' Then each deployed named operative says their 'speech' line.
- **Fallback:** He thanks each of you by name.

### T9: chapter end, before the ending line (Commended / Reassigned / Retired) (m05-exit-interview)

- **Chosen by:** `m05.route`, `copyToAnnex`, `lenzCalled`
- **Rule:** copyToAnnex replaces the base line. Otherwise: prefix (if any) + base line + route suffix.
- `{"copyToAnnex": true}`: The Committee has reviewed the quarter, and one copy it was not sent. It has questions for the Third Floor. The Third Floor has referred them to you.
- `{"lenzCalled": true}`: prefix: Deputy Secretary Lenz has confirmed officer initiative by telephone.
- `{"m05.route": "persuasion"}`: suffix: Mr Marek recalls nothing to the contrary, by affidavit.
- `{"m05.route": "documentation"}`: suffix: The only record to the contrary is held by a deceased clerk.
- `{"m05.route": "pressure"}`: suffix: The only witness to the contrary is unavailable.
- **Fallback:** The Committee has reviewed the quarter. It finds that officers acted on their own initiative throughout. The Directorate commends that initiative.

### T10: opening line of vey (m02) and ostrova (m04) (m02-wellness-inspection / m04-lost-property)

- **Chosen by:** `startFrom key used`
- `vey` `{"m01.route": "persuasion"}`: You came to the stairwell. Sit down. There's soup.
- `vey` `{"m01.route": "documentation"}`: Draskovic signed for all of us. I hear his office is warm.
- `vey` `{"m01.route": "pressure"}`: You're from the bread line. Block 7 knows your faces.
- `vey` `{"m01.route": "none"}`: Block 7 is still cold. It's still waiting for you.
- `ostrova` `{"m01.ostrovaKey": true}`: You again. You asked properly last time. The staff door is this one.
- `ostrova` `{"m01.flapForced": true}`: You again. The counter flap was new.
- **Fallback:** no line

### C1: results addendum, after the route debrief (Carbon Copy payoff) (m05-exit-interview)

- **Chosen by:** `m05.route`, `outcome`, `HAL on roster`, `sanitationUsed`
- **Rule:** Append to the route debrief. Shown whenever HAL is on the roster, deployed or not.
- `{"outcome": "success", "route": "persuasion"}`: Halloway files the affidavit. The second copy goes to Ash Row, out of habit. It is returned: addressee retired.
- `{"outcome": "success", "route": "documentation"}`: Halloway sends a carbon of the amended page to Ash Row. The addressee is recorded as deceased. The post is not forwarded.
- `{"outcome": "success", "route": "pressure", "sanitationUsed": false}`: Halloway's second copy has no addressee.
- `{"outcome": "success", "route": "pressure", "sanitationUsed": true}`: The friend's copy is addressed to no one. It is filed twice.
- `{"outcome": "partial"}`: Ivo's carbons leave in his coat, with eleven years of Halloway's second copies. They were always meant to go somewhere.
- `{"outcome": "failure"}`: Among the copies in the Annex is every second copy Halloway ever made. The Committee notes that they are very neat.
- **Fallback:** No addendum. The route debrief stands.

### C2: results, Halloway's own line (HAL deployed in m05) (m05-exit-interview)

- **Chosen by:** `deployed:HAL`, `m05.route`, `outcome`, `sanitationUsed`
- `{"outcome": "success", "route": "persuasion"}`: Halloway: 'He never once wrote back. I took that for discretion.'
- `{"outcome": "success", "route": "documentation"}`: Halloway: 'Deceased. In his own hand, nearly.'
- `{"outcome": "success", "route": "pressure", "sanitationUsed": false}`: Halloway offers Ivo a copy of the order. Ivo declines. It is the first thing he has declined.
- `{"outcome": "success", "route": "pressure", "sanitationUsed": true}`: Halloway files the order. One for the file. There is no one for the other.
- `{"outcome": "partial"}`: Halloway: 'Keep them dry.'
- `{"outcome": "failure"}`: Halloway: 'There was always going to be a friend.'
- **Fallback:** No line.

### C3: targets ivo and dorota (opening line), items.ivo_copy (on pick-up), script.speech (T8 clause) (m05-exit-interview)

- **Chosen by:** `deployed:HAL (ivo, dorota)`, `HAL on roster (ivo_copy, T8)`
- `ivo` `{"deployed": "HAL"}`: Dorian. Eleven years of second copies. You never asked what I did with them.
- `dorota` `{"deployed": "HAL"}`: You're the Reception man. The envelopes were camel-coloured. I thought it was the paper.
- `ivo_copy` `{"HAL": "on roster"}`: Carbon copies, Ash Row. Underneath this quarter's orders: eleven years of second copies, tied with string. The top one is Halloway's.
- **Fallback:** No line. Ivo and Dorota use their normal opening lines; ivo_copy keeps its base flavour.

### C4: options.overrides.carbon_copy (the card's result log) (m02 to m05)

- **Chosen by:** `option carbon_copy`, `target ivo or dorota (m05 only)`
- `{"outcome": "ok"}`: One copy to the file. The other by internal post, as always.
- `{"outcome": "bad"}`: The copy is queried. The original is not.
- `{"outcome": "ok", "mission": "m05", "target": "ivo|dorota"}`: Halloway repeats himself, for the friend. Ivo has this one already. He has it in writing.
- **Fallback:** The card's own flavour: One for the file, one for the friend.

### C5: reaction after script.read (HAL deployed in m04) (m04-lost-property)

- **Chosen by:** `deployed:HAL`, `dossierRead`
- **Text:** Halloway reads the distribution line twice. He puts the page back as he found it.
- **Fallback:** No line. The distribution line itself is fixed text in the dossier footer (T1).

### F1: Staff Office m05 text; targets.lenz.lines (Leverage) (m05-exit-interview)

- **Chosen by:** `leverage.photographLenz (campaign flag)`, `deployed:FEN`
- `staffOffice` `{"photograph": true, "FEN refuses": true}`: Append to the Sanitation notice: Her photograph of the dossier is still Leverage on Lenz.
- `lenz` `{"photograph": true, "FEN not deployed": true}`: The photograph arrives without its photographer. Lenz looks at the initials, then at his drink.
- **Fallback:** Notice without the extra sentence; Lenz uses lines.leverage.

---

## 9. m05 chapter end

The chapter-end screen shows lines in this order:
1. T9, built by its rule:
   - If a copy reached the Committee (`copyToAnnex`), its line replaces the base line.
   - Otherwise: Lenz's prefix if he called, then the base line, then the m05 route's suffix.
2. The existing ending line, untouched: Commended "The quota is recorded as met. Your cooperation has been noted." / Reassigned "Your cooperation is noted. You are required elsewhere." / Retired "The Directorate thanks you for your service. You are wished a pleasant retirement."

The base line: **"The Committee has reviewed the quarter. It finds that officers acted on their own initiative throughout. The Directorate commends that initiative."**

Example (Detain, Lenz called, Commended):
> Deputy Secretary Lenz has confirmed officer initiative by telephone. The Committee has reviewed the quarter. It finds that officers acted on their own initiative throughout. The Directorate commends that initiative. The only witness to the contrary is unavailable.
> The quota is recorded as met. Your cooperation has been noted.

Example (failure, Retired):
> The Committee has reviewed the quarter, and one copy it was not sent. It has questions for the Third Floor. The Third Floor has referred them to you.
> The Directorate thanks you for your service. You are wished a pleasant retirement.

The player has just been to a retirement party. Retired needs no extra line.

---

## 9a. The friend: Carbon Copy payoff (decided 2026-12-06, Jeff)

**Canon.** Ivo Marek is Halloway's "friend". For eleven years Halloway sent his second copy by internal post, from the Reception Office, to Ash Row. Ivo filed every one in Register 9-C. Rules are untouched: the card text, trait and refusal are as printed. Everything below is text on existing prompts, and each state-dependent line has a fixed fallback.

**Not changed, on purpose:** Halloway's hire-screen bio and dossier ("The friend has not been identified."). The reveal waits for m05.

**Fixed hints (no state; they read as set dressing until m05):**

| Where (id) | Line |
|---|---|
| m01 `housing_office.register` | Register 9-C. The keeper's initials on every page: I.M. A carbon sits behind each page, ticked in pencil. |
| m03 `warehouse3.forms17` | Completed Forms, Block 7. Stamped DHO. A carbon is clipped behind, addressed to Ash Row. |
| m04 `script.read` (T1 footer) | Every box in one hand. Countersigned for the Deputy Secretary: L. Distribution: file copy; carbon copy, I. Marek, Ash Row. |
| m04 T2 (page one) | Page one. Register 9-C, Ash Row. Kept by I. Marek. Requesting officer: none was required. |
| m05 `ash_row_archive.ivo_desk` | I. Marek. Back after the party. The in-tray holds one camel-coloured envelope, opened once and resealed. |
| m02–m05 `options.overrides.carbon_copy.ok` (C4) | One copy to the file. The other by internal post, as always. |

**State-dependent lines (each with a fallback):**

| Hook | Where (id) | Condition | Line | Fallback |
|---|---|---|---|---|
| C5 | m04, after `script.read` | HAL deployed | Halloway reads the distribution line twice. He puts the page back as he found it. | No line |
| C3 | m05 `ivo` opening | HAL deployed | Dorian. Eleven years of second copies. You never asked what I did with them. | Ivo's normal opening |
| C3 | m05 `dorota` opening | HAL deployed | You're the Reception man. The envelopes were camel-coloured. I thought it was the paper. | Dorota's normal opening |
| C4 | m05 `carbon_copy.onIvo` | Carbon Copy on Ivo or Dorota | Halloway repeats himself, for the friend. Ivo has this one already. He has it in writing. | The generic C4 line |
| C3 | m05 `ivo_copy` on pick-up | HAL on roster | Carbon copies, Ash Row. Underneath this quarter's orders: eleven years of second copies, tied with string. The top one is Halloway's. | The base item flavour |
| T8 | m05 speech names | HAL on roster | He thanks Halloway separately, for the second copies. | "He thanks each of you by name." |
| speech | Halloway's `speech` line | HAL deployed in m05 | I did say there was a friend. I did not say he was listening. | No line |
| C1 | m05 debrief addendum | HAL on roster | By outcome, see §8 | No addendum |
| C2 | m05 debrief, Halloway's line | HAL deployed | By outcome, see §8 | No line |

**Where the payoff lands, per m05 outcome** (C1 appended to the route debrief; C2 spoken if Halloway is deployed):

| Outcome | C1 addendum (HAL on roster) | C2 Halloway (deployed) |
|---|---|---|
| Persuasion | Halloway files the affidavit. The second copy goes to Ash Row, out of habit. It is returned: addressee retired. | "He never once wrote back. I took that for discretion." |
| Documentation | Halloway sends a carbon of the amended page to Ash Row. The addressee is recorded as deceased. The post is not forwarded. | "Deceased. In his own hand, nearly." |
| Pressure, Detain | Halloway's second copy has no addressee. | Halloway offers Ivo a copy of the order. Ivo declines. It is the first thing he has declined. |
| Pressure, Sanitation | The friend's copy is addressed to no one. It is filed twice. | Halloway files the order. One for the file. There is no one for the other. |
| Partial | Ivo's carbons leave in his coat, with eleven years of Halloway's second copies. They were always meant to go somewhere. | "Keep them dry." |
| Failure | Among the copies in the Annex is every second copy Halloway ever made. The Committee notes that they are very neat. | "There was always going to be a friend." |

**F1, Fennick's photograph.** It is a campaign flag, so it is Leverage on Lenz even if Fennick refuses. If she refuses, the Staff Office Sanitation notice adds: "Her photograph of the dossier is still Leverage on Lenz." If she is not deployed, Lenz's line becomes: "The photograph arrives without its photographer. Lenz looks at the initials, then at his drink." Fallback for both: the earlier text.

**The nameplate decision.** Approved, and it is already in place. The new campaign has a Records Office location: m05 `ash_row_archive` (Records Office, Ash Row – the Archive), prop `ivo_desk`, whose flavour opens with "I. Marek. Back after the party." It is **not** in m00. Nothing here puts it in m00.

**m00 dependencies removed or flagged:**
1. **T2** (m04 dossier page one) said "Test assignment, Ash Row. Entered." It depended on m00. Replaced with a fixed Register 9-C page. BGD's T2 hook row in `mission-redesign-01.md` §6.4 and §6.5 should be superseded.
2. My earlier suggestion to put the nameplate in the m00 archive is withdrawn.
3. BGD's own text still says m00 in these places (not mine to edit): §3.1 "If the player did the m00 tutorial, this is the same book"; §3.4 twist "Every order from m00 to m03"; §3.5 "The m00 archive (a place)" and "reusing the m00 board"; §5.2 table (m01, m05 rows); §6.5; §7.1 art list. Replace "m00" with "the Ash Row archive board" or "the first assignment".
4. `mission-arc-for-bgd-01.md` (my early file) discusses m00 as a tutorial. Marked superseded.
5. `setting-basics-01.md` §4.4 still lists m00 Test Notice at Records Office, Ash Row. It is a placement table for the old test set; Ash Row now hosts m05 only. Left as history.

---

## 10. Self-review

**Against canon (`canon-note-01`, `setting-basics-01`, `agreed-proposals-01`):**
- **Names.** All names are canon: Directorate (the short form in running text), the Desk, T. Hask (in sign-offs only), the Committee, Committee Annex and Room 12 (gazetteer), the Third Floor (Hask's floor), Register 9-C, the Return. The three districts and their sites are as decided, Central Station is in Dockside, and there is no place name or year.
- **Avoided terms.** No "Director" as a person and no Office Manager needed. "Inspector" isn't used; it belongs to the Committee. No Family tag: "family" appears only in the Family Petition card, which is BGD's/events', and in Nyland's lowercase line.
- **Canon lines reused verbatim:**
  - the Poison and Sanitation results;
  - both refusal lines and the override line;
  - "Please do not touch the briefcase." and "The doors are for your protection.";
  - "The tannoy apologises. Vision drops.";
  - "{target} detained. The foreign desk will notice. Heat +3.";
  - the Dockside blank lines.
- **Halloway.** The friend is Ivo (Jeff, 6 Dec 2026). The hire-screen bio is untouched; every hint is in-mission, restrained and fixed-fallback.

**Against the string-pass rules:**
- **Case and punctuation.** Sentence case throughout. No exclamation marks, ellipses or emoji; the checker confirms it. BGD's placeholder "Will the owner of a brown briefcase..." had an ellipsis and is now a full sentence.
- **Numbers.** Numerals for 10 and above, turns, percentages and document numbers; one to nine spelled out in prose ("two turns away", "three years"). The m03 briefing uses "10%".
- **Banned words.** None present: attack, kill, regime, cover blown, ask nicely. BGD's Ostrova `startFrom` note is being reworded; T10 uses "asked properly".
- **Glossary terms.** **Referred** is in the m04 briefing; Scrutinised never appears on screen. **Directed assignment** is not used as a label; the m03 notice is the in-world "Directed by: see attached." line. No Levy, Attend Site or Deploy text is written here. Those labels belong to the UI, and the canon refusal line keeps its rules verb "deploy".
- **Lengths.** Display names are 11–15 characters. Lines are short: 564 strings, 4,590 words in all. The longest are the three bios (66–70 words, against about 100 for the canon bios) and two briefing paragraphs (48 and 51 words).

**Padding cut:**
- No guard lines.
- No briefing chrome: no "hover any term", no wall notes.
- No duplicated blanks: "Nothing happens. Tea is served." appears nowhere.
- One line per beat.
- Every NPC line either sets up a choice ("If you take him tonight, take me as well. I typed it."), reveals one (Mirek, Petra, Vey), or pays one off (Ostrova, Vey).

---

## 11. Checks, mismatches and open questions

**Id check (re-run after the Carbon Copy pass):** see the result line in my report; `_src/check_ids.py` reads BGD's files fresh each run. BGD's files were last modified at 19:46 and had **not** yet landed the eight fixes when I re-checked. If they land under different names, rename only these text keys: `textHooks[].chosenBy` and `when` entries (`crate17` to `m03.crate17`, `dossierRead` to `m04.dossierRead`, `copyToAnnex` to `m05.copyToAnnex`, `lenzCalled` to `m05.lenzCalled`, `speechGiven` to `m02.speechGiven`), plus `campaign.roster.start[].id` if the standard-officer ids change. No mission, location, target, prop or item id in my file needs to change.

**BGD's eight JSON fixes, and what my text assumes:**
1. `m02.poisonUsed` written by m02: T1, hook text and Mirek use it.
2. Flags prefixed consistently: see the rename list above.
3. `prefiled` declared: no text depends on it.
4. Partial or failure gives `mNN.route = "none"` and `mNN.box = "to be assigned"`: T1, T7, T8 and T10 use `none` and the "to be assigned" wording.
5. STD-P/S/E map to SAR/TAM/WEL: `campaign.roster.start[].code`.
6. Dockside line in m04 `blank1`: "A gull is entered as cargo." `blank2` keeps "The foghorn is tested. Nobody asked for it."
7. `directed: true` renamed: not used by my text.
8. Ostrova note reworded: T10 uses "asked properly".

**Resolved since the first pass:**
- Ivo is Halloway's friend (§9a).
- Standard-officer traits (§2.2).
- Fennick's m04 photograph is a campaign flag and works on Lenz even when she refuses (F1, §2.3). No change to the text of her override line.
- m00 is removed (§9a, "m00 dependencies").

**Open, for BGD:**
1. **Conditions the Carbon Copy lines need.** `deployed: HAL` (C2, C3 Ivo and Dorota, C5) and `HAL on roster` (C1, C3 `ivo_copy`, T8 clause) are display-only conditions on state the roster already holds. If the engine can't test them, every line has a fallback: no line.
2. **Keen wording.** The rule is yours; my line fits any "Observe Closely, one step better" form.
3. **`carbon_copy` is not in m01's `options.available`**, though your m01 notes use Carbon Copy across the Tenants landings. I added no m01 `carbon_copy` text. If it should be available, C4's generic lines apply.
4. **Board art.** `ash_row_archive` reuses "the m00 archive board". With m00 removed, that board art must survive as the Ash Row board (7×5), or be redrawn. The nameplate and in-tray text depend on the archive existing in m05.

**Open, for Code Monkey 1 (display only):**
1. Operative lines (`assign`, `success`, `failure`) need a slot; `box` and `speech` ride on T1 and T8.
2. Optional hook: Weil and the m04 sergeant. Fallback: no line.
3. `logRepeat` is for the m05 speech's `repeatEachTurn`.
4. Trait flavour lines go under the trait name on the operative file, at Established.

**For Jeff:** nothing is open from this pass. The officers' names, the chapter title (The Quarterly Return) and the Carbon Copy payoff are in the build for review.

---

## 12. Slot index: each BGD [NWB] hook, and where it is filled

| BGD § | Hook | Filled at (JSON path under `missions.<id>` unless noted) |
|---|---|---|
| 3.1 | Briefing (Notice / Situation / Instruction) | `briefing.notice`, `briefing.text[0]` (situation), `briefing.text[1]` (instruction), and the same for every mission |
| 3.1 | Store manageress name | `locations[bread_line].targets[kral].name`: Manageress Kral |
| 3.1 | Vey's notes line on Observe | `script[vey_notes].log` (T4) |
| 3.1 | Draskovic's lunch lines | `locations[housing_office].targets[draskovic].schedule[0,1].log` |
| 3.1 | Pens line | `script[pens].log` |
| 3.1 | Queue scuffle line | `options.overrides.e_declare.bad` |
| 3.1 | Meeting and Gossip logs | `script[meeting]`, `script[gossip_spread]` |
| 3.1 | Per-route debriefs, partial, failure | `results.*`; `lose[0]` |
| 3.2 | Foreman name | `locations[loom_floor].targets[foreman].name`: Foreman Toth |
| 3.2 | Petra's notes | `props[union_board].flavour`, `targets[petra].lines.observed` (T5) |
| 3.2 | Tannoy announcement, speech line | `script[tannoy]`, `script[speech]`; also `bell`, `soup`, `shift`, Petra's `schedule[0]` |
| 3.2 | Per-route debriefs (Detain and Poison differ; Persuasion by speech) | `results.success.pressure.{detain,poison}`; T6 |
| 3.2 | Ward Sister line | `consequenceText.ward` |
| 3.3 | Mirek's name and lines | `targets[mirek]`: name, lines, `talkReveals.log` |
| 3.3 | Customs clerk name | `targets[varga].name`: Clerk Varga |
| 3.3 | Crate 17 reveal | `props[crate17]`, `items[forms17]`, `script[split]`, T7 |
| 3.3 | Nyland's line | `targets[nyland].lines` |
| 3.3 | Crane split line | `script[split].log` |
| 3.3 | "Directed by: see attached." | `briefing.notice`; BGD's `campaign.directedLine` is kept |
| 3.3 | Per-route debriefs | `results.*`; `lose[0]`; also `script[shift]`, `script[registry_closing]`, `script[log_read]` |
| 3.4 | Clerk name | Ostrova (BGD, recurring); T10 opening lines |
| 3.4 | Dossier pages, claimant slip | T1, T2; `script[read].log` |
| 3.4 | Tannoy and deck lines | `script[train_in]`, `script[briefcase_call]`, `locationDeck.cards[*]` |
| 3.4 | Haldane's lines | `targets[haldane]`: lines and `schedule[0].log`; `script[gossip]` |
| 3.4 | Per-route debriefs | `results.*`; `lose[0]`; `campaign.eve.log` |
| 3.5 | Bartender name | `targets[bartender].name`: Bartender Oskar; `talkReveals.log` |
| 3.5 | The speech | `script[speech]`: log, `logRepeat`; T8 |
| 3.5 | Lenz's call | `script[lenz_call].log`; `targets[lenz]`: lines and `schedule[0].log` |
| 3.5 | Dorota's lines | `targets[dorota].lines` |
| 3.5 | Per-route debriefs, partial and failure | `results.*` (Detain and Sanitation differ); `lose[0,1]` |
| 3.5 | The chapter-end line | `results.chapterLine`; T9 |
| 6.3 | Names still needed (5 NPCs + 3 officers) | §2.1; `campaign.roster.start[].name` |
| 6.4 | T1–T10 | `textHooks[]` (§8). T2 is replaced (no m00). |
| (new) | Carbon Copy payoff, photograph | `textHooks` C1–C5, F1 (§9a) |
| campaign.json | Chapter title, officer names, join lines | `campaign.name`, `campaign.roster.start[]`, `campaign.roster.joins[]` |
