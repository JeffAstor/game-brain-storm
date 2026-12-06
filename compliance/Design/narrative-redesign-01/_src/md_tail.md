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
