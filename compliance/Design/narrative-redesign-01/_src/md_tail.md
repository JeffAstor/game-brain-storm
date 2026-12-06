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
- **Halloway.** The friend is not assumed. His m05 line works whoever the friend is.

**Against the string-pass rules:**
- **Case and punctuation.** Sentence case throughout. No exclamation marks, ellipses or emoji; the checker confirms it. BGD's placeholder "Will the owner of a brown briefcase..." had an ellipsis and is now a full sentence.
- **Numbers.** Numerals for 10 and above, turns, percentages and document numbers; one to nine spelled out in prose ("two turns away", "three years"). The m03 briefing uses "10%".
- **Banned words.** None present: attack, kill, regime, cover blown, ask nicely. Note that BGD's own `startFrom` note for Ostrova says "asked nicely". If that note ever surfaces on screen it breaks rule 6; T10 uses "asked properly".
- **Glossary terms.** **Referred** is in the m04 briefing; Scrutinised never appears on screen. **Directed assignment** is not used as a label; the m03 notice is the in-world "Directed by: see attached." line. No Levy, Attend Site or Deploy text is written here. Those labels belong to the UI, and the canon refusal line keeps its rules verb "deploy".
- **Lengths.** Display names are 11–15 characters. Lines are short: 564 strings, 4,590 words in all. The longest are the three bios (66–70 words, against about 100 for the canon bios) and two briefing paragraphs (48 and 51 words).

**Padding cut:**
- No guard lines.
- No briefing chrome: no "hover any term", no wall notes.
- No duplicated blanks: "Nothing happens. Tea is served." appears nowhere.
- One line per beat.
- Every NPC line either sets up a choice ("If you take him tonight, take me as well. I typed it."), reveals one (Mirek, Petra, Vey), or pays one off (Ostrova, Vey).

---

## 11. Id mismatches and open questions

**Id and flag mismatches in BGD's JSON (text is not blocked: each has a fallback):**
1. `m02.poisonUsed` is read by m03 (Mirek's `startFrom`) and m04 (T1), but m02's `carry.writes` never writes it. It only writes the consequence `ward` on `poisonUsed`. Suggest adding `{flag: "m02.poisonUsed"}`.
2. m05 reads `m04.dossierRead`, but m04 writes the flag `dossierRead` with no prefix.
3. m04 `briefcase_call` has `unless.flag: "prefiled"`, but `prefiled` is not in m04's `flags`.
4. What does `mNN.route` hold on a partial or a failure? T1, T7 and T10 use `"none"` for "no route completed". CM1 or BGD should confirm the value, and whether `mNN.box` is empty then. The text says "to be assigned".
5. Box codes: the roster ids are `STD-P`, `STD-S` and `STD-E`, while the display codes are SAR, TAM and WEL (`campaign.roster.start[].code`). The hires use HAL, KES, FEN and SOL. CM1 should map id to code for `{mNN.box}`.
6. m04 `blank1` is "The tannoy tests itself.", which is a Civic Centre gazetteer line in a Dockside mission. I propose "A gull is entered as cargo." (Dockside) and put "The foghorn is tested. Nobody asked for it." in `blank2`.
7. `script.photo` (m04) has no `log`, so I added one. It names Lenz's "L.", which BGD's Leverage name already implies.
8. Every mission has `campaign.directed: true`. In canon, **Directed assignment** is the forced or fallback deployment (string pass, entry 49). If `directed` is ever surfaced on screen, rename the key or the label so normal ladder missions aren't shown as Directed assignments.

**For BGD:**
1. **Standard-officer traits at Established** (see 2.2): is "a second trait" allowed for an operative with none? The suggestions are *Former Clerk* for Sarne and *Unflappable* for Weil, and the slot for Tamm.
2. **Fennick's m04 photograph in m05:** does the Leverage on Lenz work if Fennick is not deployed (refused, override spent)? The text works either way. "She has brought the photograph, not the camera" is only her override line.
3. **A Persuasion win in m01 before the turn-4 pens** is unlikely but possible. Its debrief still reads "212 signatures". Fine to ship; or add `everyFlat` to T3 if you want the variant.

**For Code Monkey 1 (display only, no rules):**
1. Operative lines (`assign`, `success`, `failure`) need a slot: the Staff Office pick, the route-complete log and the route-fail log. `box` and `speech` ride on T1 and T8.
2. The optional 11th hook is Weil and the m04 sergeant. Fallback: no line.
3. `logRepeat` is for the m05 speech's `repeatEachTurn`, so the log doesn't print the same quote four times.

**For Jeff (through Grok Bot):**
1. Is Ivo Halloway's Carbon Copy friend? Still open; nothing assumes it. If yes, add one m05 line: Halloway, on the speech, "He kept the other copy." Text only.
2. The officers' names and the chapter title, The Quarterly Return, are ready for his review in the build.
3. m00 is outside the ladder and unchanged. One optional plant: the m00 archive desk could show the nameplate "I. Marek. Back after the party." That is the same prop text m05 uses. It's a text edit to `m00-test-notice.json` for CM1, if Jeff wants the callback.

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
| 6.4 | T1–T10 | `textHooks[]` (§8) |
| campaign.json | Chapter title, officer names, join lines | `campaign.name`, `campaign.roster.start[]`, `campaign.roster.joins[]` |
