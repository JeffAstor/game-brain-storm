# UI string pass 01

**APPROVED (Jeff, 2026-12-06), BGD rules-checked.**

Board-game-designer rules-checked this pass on 2026-12-06. The fixes and notes from that check are folded in below. Nothing in this note has yet been applied to the mocks, JSON, or running build. UI Bot (`_src` and the phase 2 / m03 mocks), Code Monkey 1 (JSON, `glossary.json`, and the running build under `grok-version/`), and 2D Game Artist Bot (on-screen art labels) take the lines that belong to them. List (b) under Changes from BGD check should be looked at again by Jeff before those lines are treated as final.

This is a wording pass, not a rules pass. It uses decided canon in `narrative/canon-note-01.md`, `narrative/setting-basics-01.md`, and `narrative/agreed-proposals-01.md`, and the voice in `narrative/narrative-review-01.md` Appendix A: dry, cold, deadpan 1980s bureaucracy; humour by understatement; British spelling; no exclamation marks, ellipses, or emoji.

**Do not duplicate `canon-note-01.md`.** Names, districts, classification, Office Manager, Heat display (Quiet / Watched / **Referred** / Inquiry, Watched 4–7), A Favour Outstanding, Carbon Copy / Smooth, Detain, Squad A / B, card-frame reprint, endings, refusal line, Protest Major riders, and money-display names are already listed there. Those entries are cross-referenced, not restated. This pass covers residual player-facing copy: chrome, buttons, tooltips, result lines, glossary text, `options.json` titles and plains, log lines, and art labels that appear on screen.

Line numbers were grepped on 6 Dec 2026. HTML lines in the phase 2 mocks are often very long; search the quoted text, not only the line number. Prefer editing `_src` (p1–p4, m03.py) and rebuilding the HTML.

An entry that changes a keyword, a band name, a cost, or a card title that the rules also use was marked **[BGD]**. Board-game-designer has now rules-checked the pass (2026-12-06). Flags left on individual rows are historical except where a fix below supersedes them.

There is no place name and no year (canon-note U2.1a). None of the proposals invent one.

---

## Changes from BGD check

### (a) Wording-only changes

- **alert.suspicious:** the tooltip is now "Guard vision +1. Covert actions +1 risk step." The title stays "Suspicious".
- **Entry 80:** the card is named Observe Closely. The warehouse button may be shortened to "Observe" only if its tooltip names the card.
- **Entry 63:** the warehouse phase label is Directive, not Action. Phases stay Movement / Directive / Resolution / Opposition.
- **Entries 30 and 101:** the directive chip says "Chosen", not "Filed". The button remains File Directives.

Entry 107 (recharge pills) was confirmed and is unchanged.

### (b) Changes that alter meaning or rules terms (Jeff should look again)

- **Entry 51:** the income row was mislabelled as the loan's Interest. It is the Watched income levy (−1 PC a day; −2 at Referred). The label is now "Levy · Watched", with the tooltip "Watched: −1 PC per day." Interest remains only the Directorate loan's +2 Heat.
- **Entries 99 and 100:** the Disturbed PC cost is not "falling to Disturbed or lower." It is: each time Public Order falls to Disturbed during an assignment, lose 3 PC; starting there does not count. The band tooltip is "Entering this level during an assignment costs 3 PC."
- **Entry 46:** Attend Site stays on the button, but Deploy remains the rules verb. A glossary line is added: "Attend Site: deploys the squad; wages are paid." The button tooltip now mentions wages.
- **Entry 49:** Directed assignment becomes the rules term, replacing Forced deployment. It covers the forced Inquiry mission and scripted forced days.

---

## String-style ruleset

Apply this to every new or rewritten player-facing string.

1. **Case.** Sentence case for body copy, buttons, crumbs, and short labels (`Select assignment`, `File Directives`, `Close of day`). Title case only for proper names, document titles (Notice 9-C, Circular 12, Circular 41), phase names used as labels (Movement, Directive, Resolution, Opposition), and the game title **COMPLIANCE** in the title bar (all caps, as now). Card names match the loadout: `Present Directive`, `Offer Stipend`, `Detain`.
2. **Punctuation.** No exclamation marks, ellipses, or emoji. Full stops at the end of sentences. No full stop on buttons, chips, or labels of about twelve characters. En-dashes for ranges and pairings (`0–3`, `Day 4 – 14:00`). A middot for metadata (`HAL · Talker`). Curly quotes only on event-card flavour lines, as the mocks already do.
3. **Numbers.** Numerals in the UI (`Day 4`, `Turn 3 of 12`, `60%`, `Heat 7`, `2 PC`). In longer prose (briefing paragraphs, result summaries), spell one to nine; keep numerals for 10 and above, turns, percentages, and document numbers.
4. **Arrows.** A trailing `→` is allowed on a primary bar button that advances the day or files work (`Close of day →`, `File Directives →`). No arrows in body copy or tooltips.
5. **Button verbs.** Official, present, file, submit, attend, assign, confirm, return, close. Avoid gamey chrome: Lock, New Game, End day, Recover (in the medical sense, prefer Sick Leave). The button for starting a site is **Attend Site**; **Deploy** remains the rules verb (see entry 46). Buttons 16 characters or fewer, including spaces; labels about 12. If a name must run long, shorten the button and put the full phrase in the tooltip.
6. **Banned in player text:** attack, kill, regime (player-facing), and casual slang (`cover blown`, `ask nicely`). "Protective custody" is flavour only; the keyword is Detain (U2.11).
7. **The organisation.** First screen and briefing header may use the full name **Directorate of Harmonious Outcomes**. Elsewhere: the Directorate. Abbreviation DHO is for stamps, classification, and glossary. "Outcomes" is dialogue only.

---

## glossary.json additions

New keys, to be added to `grok-version/data/glossary.json`. The running build looks these up with `data-tip`. Wire them when the Heat strip, Alert strip, and briefing stamp are hooked to the glossary.

| Key | Title | Text |
|---|---|---|
| `dho` | Directorate of Harmonious Outcomes | The Directorate. Policy Alignment is a section inside it. Briefings are classified Internal – Policy Alignment Section. Signed by the Desk. |
| `classification` | Internal – Policy Alignment Section | The stamp on a briefing. Policy Alignment is a section of the Directorate of Harmonious Outcomes, not the Directorate's name. |
| `heat` | Heat | Attention from the Standing Committee of Inquiry. Four display bands: Quiet (0–3), Watched (4–7), Referred (8–9), Inquiry (10). The rules term for 8–9 remains Scrutinised; the screen shows Referred. **[BGD]** |
| `heat.quiet` | Quiet (0–3) | The Committee has not taken an interest. |
| `heat.watched` | Watched (4–7) | The Committee is watching the file. |
| `heat.referred` | Referred (8–9) | The file has been referred. The rules name for this band is Scrutinised. **[BGD]** |
| `heat.inquiry` | Inquiry (10) | A Committee of Inquiry is opened. |
| `alert` | Alert | How closely the site is watching, in three bands: Calm, Suspicious, Alarmed. |
| `alert.calm` | Calm | The site is not watching closely. |
| `alert.suspicious` | Suspicious | Guard vision +1. Covert actions +1 risk step. |
| `alert.alarmed` | Alarmed | The site is fully alert. |
| `attend.site` | Attend Site | Attend Site: deploys the squad; wages are paid. The rules verb remains Deploy. |

Rewrites of existing glossary keys are in the change list below (Political Capital, Public Order / Disturbed, Lock → File, Routes, cover).

---

## How to read the change list

Each numbered entry is one proposed replacement. Format matches `canon-note-01.md`: file, line, current text, proposed replacement, short reason.

Strings already in voice are listed as **Keep** under the screen, unnumbered. Developer chrome that the player should never see (Phase 2 mock-up bars, `missions/index.json` in a lede, "ART" pile captions) is called out as a change or a hide.

---

## Change list

### Title screen (running build)

`grok-version/js/screens/title.js`. Canon-note (New copy): the running build never prints the full Directorate name; add it on the title subtitle and the briefing header.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 1 | `grok-version/js/screens/title.js` | 13 | `Top-down tabletop strategy` | `Directorate of Harmonious Outcomes` | Replace the meta tagline with the decided full name. Fits the subtitle slot. |
| 2 | `grok-version/js/screens/title.js` | 15 | `New Game` | `New assignment` | In-world verb; 14 characters. |
| 3 | `grok-version/js/screens/title.js` | 16 | `Load Game` | `Resume file` | Same; 11 characters. |
| 4 | `grok-version/js/screens/title.js` | 16 (title attr) | `Not yet available` | `The file is not available.` | Deadpan; a sentence in the tooltip may take a full stop. |
| 5 | `grok-version/js/screens/title.js` | 23 | `Load Game: not yet available.` | `The file is not available.` | Match the tooltip; drop the gamey name. |
| 6 | `grok-version/js/screens/title.js` | 19 | `PHASE 0 · TEST BUILD` | `TEST BUILD` | Keep a build stamp if needed; drop the phase jargon. Not in-world, and should stay visually secondary. |

**Keep:** `COMPLIANCE` as the title.

---

### Mission select

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 7 | `grok-version/js/screens/missionSelect.js` | 15 | crumb `Mission select` | `Assignments` | Label length; matches "Select assignment". |
| 8 | `grok-version/js/screens/missionSelect.js` | 18 | `Missions are read from missions/index.json. Add a JSON file and list it there to add one.` | `Open an assignment from the current file.` | The index path is developer text leaking onto the player's screen. |
| 9 | `grok-version/js/screens/missionSelect.js` | 19 | `No missions found.` | `No assignments on file.` | Same voice. |

**Keep:** heading `Select assignment`; `Back`; difficulty chip `Standard` or `Trial`; `{n} turns`; the map-size chip (technical, acceptable on a test build). Mission `name` and `description` come from JSON (see m00 below).

---

### Briefing

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 10 | `grok-version/js/screens/briefing.js` | 27 | fallback stamp `Internal` | `Internal – Policy Alignment Section` | Align the fallback with decided classification (canon-note entry 2 does the m00 field). |
| 11 | `grok-version/js/screens/briefing.js` | 25 | page-bar logo is `COMPLIANCE` only | Keep `COMPLIANCE`; add a line under it, `Directorate of Harmonious Outcomes`, or print DHO on the stamp tooltip (`data-tip="dho"`) | New copy, as flagged in canon-note. Do not invent a place or year. |
| 12 | `grok-version/js/screens/briefing.js` | 16 | `Available operatives (choose ${n})` | `Available operatives (assign ${n})` | "Choose" is fine; "assign" is the office verb already used on the next screen. |
| 13 | `grok-version/js/screens/briefing.js` | 34 | `Routes to victory · any one will do` | `Routes · any one will do` | "Victory" is gamey. The panel below already says "Directive fulfilled when". |
| 14 | `grok-version/js/screens/briefing.js` | 38 | `Any one of these.` | Keep | Already dry. |
| 15 | `grok-version/js/screens/briefing.js` | 42 | `Begin` (fixed-squad missions) | Keep `Begin` | Entering the site from a briefing is not the map action Attend Site. 5 characters. |
| 16 | `grok-version/js/screens/briefing.js` | 42 | `Choose Squad` | `Choose squad` | Sentence case, 12 characters. |

**Keep:** crumb `Briefing`; headings `Objective`, `Situation`, `Operatives`, `Directive fulfilled when`, `Directive failed when`; button `Back`. Body copy is mission JSON (m00 section).

---

### Operative selection (running build)

`grok-version/js/screens/squad.js`.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 17 | `squad.js` | 64 | crumb `Operative selection` | `Assignment of operatives` | Office wording. |
| 18 | `squad.js` | 67 | `This mission has N routes to victory; …` | `This assignment has N routes; each card shows which route the operative is key to.` | Drop "victory". |
| 19 | `squad.js` | 45 | `Placeholder art · concept awaiting approval` | `Portrait pending.` | Shorter; less workshop talk on a player screen. Acceptable to hide the label in a later art pass. |
| 20 | `squad.js` | 70, 95 | `Confirm Squad` / `Confirm Squad (n/m)` | `Confirm squad` / `Confirm squad (n/m)` | Sentence case. 13 characters, plus the count when incomplete. |
| 21 | `squad.js` | 24 | `Not usable in this mission` | `Not available on this assignment.` | Same meaning, in-world. |
| 22 | `squad.js` | 17–18 | `no direct effect` / `nothing happens` | `No listed effect.` / `No listed result.` | Slightly less chatty. |

**Keep:** heading `Assign operatives`; `Select`; `Remove (slot N)`; `Unassigned`; `Starts at {cell}`; `Squad complete`; `Select N more`; `Required: …`; `Key to:` / `Helps:`; `Back`; `MP`, `Vision`, `Actions`; `Any operative can also`; risk chips Low / Moderate / High; the lede's "Success chances shown are before supporting factors (and before a watching guard)."

---

### In-mission board (running build)

`grok-version/js/screens/game.js`, `js/ui/sidebar.js`, `js/game/phases.js`.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 23 | `game.js` | 48 | legend `Fog of war` | Keep | Established rules term; glossary rewrite in entry 79 only clarifies. |
| 24 | `game.js` | 55 | `Turn of: Player` / `#phWho` default `Player` | `Turn of: Operatives` (and `Opposition` when it is their phase, as now) | "Player" is meta. `sidebar.js` 24 sets `Opposition` or `Player`. |
| 25 | `game.js` | 62 | `COVER BLOWN` | `RSO INFORMED` | PC 0 hands the file to the Regional Security Office (U2.2). 12 characters, all caps as a stamp. **[BGD]** display only; the fail condition is unchanged. |
| 26 | `game.js` | 65 | `Objective · any one route` | Keep | Already tighter than "victory". |
| 27 | `game.js` | 69 | `Mission Log` | `Assignment log` | Consistent wording. |
| 28 | `game.js` | 80–85 | menu `Rules reference` / `Cycle grid overlay` / `Restart mission` / `Abandon to title` | Keep `Rules reference` and `Cycle grid overlay`. `Restart assignment`. `Return to title`. | Last two are player-facing and should match the result screen. |
| 29 | `sidebar.js` | 130 | `END MOVEMENT` | `End movement` | Sentence case; 12 characters. No arrow (it only ends the phase). |
| 30 | `sidebar.js` | 135 | `LOCK DIRECTIVES` | `File Directives` | Review 3.4 proposed Submit Directives (17 characters). **File Directives** is 15, within 16, same office verb. Tooltip may say "Submit the day's directives." The operative chip is **Chosen**, not Filed (entry 101). |
| 31 | `sidebar.js` | 139 | `VIEW RESULT` / `CONTINUE` | `View result` / `Continue` | Sentence case. |
| 32 | `sidebar.js` | 143 | `OPPOSITION…` | `Opposition` | No ellipsis (ruleset). Disabled label, not a button the player presses. |
| 33 | `sidebar.js` | 136 | `none required` | `None required` | Capitalise the chip. |
| 34 | `sidebar.js` | 142 | `No opposition actors in this mission` | `No opposition recorded.` | Drop "actors". |
| 35 | `sidebar.js` | 150 | `All directives chosen. Lock Directives to resolve.` | `All directives chosen. File Directives to resolve.` | Match entry 30. |
| 36 | `sidebar.js` | 72–73 | `CURRENT PHASE` | Keep | Label, 13 characters. |
| 37 | `phases.js` | 13, 20, 23, 36, 38, 52, 67 | `Movement Phase started.` / `Movement Phase ended. Unused movement points are lost.` / `Directive Phase started.` / `Directives locked (${filed} filed).` / `Resolution Phase started.` / `Opposition Phase started.` / `Movement Phase started. Turn N of M.` | Same lines, with `phase` in sentence case, and `Directives filed (${filed} filed).` | Player-visible mission log. "Locked" tracks the old button. |

**Keep:** legend Adjacent, Difficult terrain, Line of sight; `Phase & Turn` (or `Phase and turn` if the ampersand is restyled); phase list Movement / Directive / Resolution / Opposition; `Movement Points`; `Directives`; `Resolution order` and the Talker › Paper › Enforcer › Scout order (rules; **[BGD]** only if renamed); `People · Compliance`; chips `No target`, `Filed` (after resolution); `Locked` becomes `Chosen` (not `Filed`; entries 30 and 101, `glossary` `chip.locked`); `removed` / `quiet` / `agitated` as state tags; movement hints that say "click" (UI instruction, acceptable).

---

### Directive modal (running build)

`grok-version/js/ui/directiveModal.js`.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 38 | `directiveModal.js` | 59 | `Pass` / `No directive this turn. No cost.` | Keep | Already in voice. |
| 39 | `directiveModal.js` | 58 | `No options currently qualify for this target. Requirements that are not met are omitted.` | `No option currently qualifies for this target. Unmet requirements are not listed.` | Tighter, same meaning. |

**Keep:** `Modifiers`; `In hand:`; `{name} can see {id} (covert work riskier)`; `No PC`; risk arrows ↑ ↓ as mechanical indicators (not body punctuation). Option titles come from `options.json`.

---

### Result screen (running build)

`grok-version/js/screens/result.js`. Win/lose titles and body come from mission JSON.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 40 | `result.js` | 25 | `Retry` | Keep | 5 characters; a test-build action. |
| 41 | `result.js` | 25 | `Change Squad` | `Change squad` | Sentence case. |
| 42 | `result.js` | 25 | `Return to Title` | `Return to title` | Sentence case; 15 characters. |
| 43 | `result.js` | 16 | `Route:` | Keep | Short label. |

**Keep:** `Turns used`; `Directives filed` / `accepted`; remaining and spent PC labels; `Lowest {Public Order}`. `Seed` may stay on a test build, visually dim.

---

### NPC info panel and Alert (phase 2 screen 01)

Source: `ui-mockups/_src/p1.py`; generated `ui-mockups/phase2/01-npc-info-panel.html`. Alert band names Calm / Suspicious / Alarmed are already decided (U2.11). Do not change those three words.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 44 | `_src/p1.py` | 13 | band label `Susp. 2-3` | `Suspicious` on the band; range `2–3` in the tooltip only | "Susp." is an ugly abbreviation; "Suspicious 2–3" overruns a ~12 character label. Use an en-dash in the tooltip. |
| 45 | `_src/p1.py` | 13 (tooltip) | `Guard Vision +1. Covert actions +1 risk step. Organiser gets 2 Opposition actions.` | Keep the effects; sentence case `Guard vision +1.` | Mechanical tooltip. **[BGD]** if the numbers move; wording only here. Rebuild `01-npc-info-panel.html`. |

**Keep:** `Alert`; `Calm` / `Suspicious` / `Alarmed` as full names elsewhere on the screen; `Site alert`; existing NPC dossier voice where already dry.

Heat band labels and the Watched 4–7 / Referred threshold on this and later screens: **do not re-list.** See canon-note U2.7 and the p3.py band entries.

---

### Operative loadout (phase 2 screen 02)

Source: `_src/p2.py`; generated `02-operative-loadout.html`. Operative names, titles, traits, Carbon Copy / Smooth, and Detain as the card name are in canon-note (entries 15–24, 68–73, 78–79). Do not re-list them.

**Keep:** card names already printed on this screen (`Present Directive`, `Offer Stipend`, `Cite Protocol 14-B`, `Detain`, `Visible Presence`, `Radio Report`, `Amend the Register`, `Countersign`, `Force the Door`, and the other loadout titles). These are the target names for the `options.json` titles below. Off-role lines and Remuneration / Advance / Interest / Allocation are new copy in canon-note U2.11, not replacements.

Condition chips `Fit` / `Hurt` / `Out` (world map and loadout): **Keep.** Short, cold, already in voice. Do not expand to Hospital unless a separate state exists on the screen.

---

### World map (phase 2 screen 03, and m03 world map)

Source: `_src/p3.py`, `_src/m03.py`; generated `03-world-map.html`, `m03/m03-world-map.html`. Districts, Squad A / B, and Heat bands: canon-note. This section is residual chrome.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 46 | `_src/p3.py` | 60; also `_src/m03.py` 127 | button `Deploy` | `Attend Site` | Review 3.4. 11 characters. **Attend Site** is the button label; **Deploy** remains the rules verb. Tooltip: `Deploys the squad. Wages are paid. Uses the rest of the day.` Glossary (`attend.site`): `Attend Site: deploys the squad; wages are paid.` |
| 47 | `_src/p3.py` | 50; `_src/m03.py` 116 | `Recover` / tooltip `No Hurt operative here` | `Sick Leave` / `No hurt operative here.` | Review 3.4. 10 characters. **[BGD]** if Recover is the rules verb. |
| 48 | `_src/p3.py` | 63; `_src/m03.py` 130 | `End day →` | `Close of day →` | Review 3.4 proposed "Close of business" (18 characters, over 16). **Close of day** is 12, plus the allowed arrow. Tooltip: `Close of business.` |
| 49 | `_src/p3.py` / `_src/m03.py` | banners, tooltips, calendar (`m03.py` 111, 155, 243, 317 and the matching HTML) | `Forced deployment` / `Forced today` / `Day 4 · Forced deployment` / `Forced deployment: Dockside Warehouse 3.` | `Directed assignment` on banners (`Day 4 · Directed assignment`). Calendar: `Directed assignment: Warehouse 3, Dockside.` Tooltip short form: `Directed today: Warehouse 3, Dockside.` | **Directed assignment** is now the rules term, replacing Forced deployment. It covers the forced Inquiry mission and scripted forced days. Site name, then district, on the calendar line. |
| 50 | `_src/p3.py` | 56; `_src/m03.py` 123 | Surveil Site tooltip `Deploy with map and NPC stats known` | `Attend with the map and NPC details known.` | Follows Attend Site. "Stats" is meta. |
| 51 | `_src/p3.py` | 37 | `Heat tax · Watched` | `Levy · Watched` | This row is the Watched band's income penalty (−1 PC a day; −2 at Referred), not the Directorate loan. Tooltip: `Watched: −1 PC per day.` A Referred row, if shown, is `Levy · Referred` with `Referred: −2 PC per day.` **Interest** labels only the Directorate loan's +2 Heat. |
| 52 | `_src/p3.py` | 37 | `Net allocation` and the sub-line `Allocation: the departmental allocation, from districts the Ministry considers cooperative.` | Keep `Net allocation` and the Allocation tooltip. | Already matches U2.11. |
| 53 | `_src/p3.py` | 75 | stamp `Chapter 1 · Quarterly Reallocation of Optimism` | Keep | Already in voice; it is a campaign title, not a place or year. |
| 54 | `_src/m03.py` | 103, 109 | campaign header `Reallocation of Optimism`; calendar `Directive "Optimism quota raised" announced.` | Keep the campaign title. Calendar: `Circular 41 announced.` | Review 3.4. The circular number is colder than "optimism quota raised"; the campaign title can keep the joke. |
| 55 | `_src/m03.py` | 244 | `Objectives · placeholder` | `Objectives` | Drop the workshop word from the player layout. The list items may stay until the mission text is written. |
| 56 | `_src/p3.py` | 52 | `Gather Rumours` | Keep | 14 characters, slightly over a 12-character label, but it is a named action; do not shorten to "Rumours". |
| 57 | `_src/p3.py` | 60 | `Travel`, `Lie Low`, `Meet Contact` | Keep | Already short and in voice. |
| 58 | `_src/p3.py` | 44 | `PC wallet` | `PC` | U2.11: PC stays the meter label. "Wallet" is slightly cute. Tooltip may still say "Political Capital". |

**Keep:** `More actions`; specialist actions Cultivate Contact, Official Statement, Surveil Site, Tap Line (names); `City deck` mix tooltip ("The back, the count and the mix are visible. The order never is."); Fit / Hurt / Out; Cooperative / Neutral / Hostile; "one macro action each per day". District Protest calendar line "Dock strike rumour: …" should follow the decided flavour and effect in canon-note U2.3 when that card is printed here (cross-reference; do not invent a second wording).

Rebuild both world-map HTML files from `_src`.

---

### Event cards (phase 2 screen 04)

Source: `_src/p4.py`; generated `04-event-cards.html`.

**Do not re-list:** `An Old Debt` / brother-in-law flavour (canon-note 63–67 → A Favour Outstanding); `General Strike · Canal Estate` (41, 43 → Dockside, or Unscheduled Rest Period · Dockside); `Surprise Inspection, Sector 4` and Ministry Heights (42, 44). Inspectors, districts, and Protest Major riders are already decided.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 59 | `_src/p4.py` and `04-event-cards.html` (popover bodies) | sample `File EVT-… Sample copy is placeholder text.` | Keep as mock-only scaffolding, or replace with `Sample copy. Not for the file.` if it remains visible in a review build. | Do not ship "placeholder text" as if it were flavour. Not a rules change. |

**Keep** (already in voice): Tea Ration Revised, "Warmth is a state of mind."; Suspicious Package, "Please do not touch the briefcase."; Murmurs in the Bread Line, "Residents report an unusual quiet."; Petition Circulates, "The signatures are very neat."; Committee of Inquiry, "The Committee thanks you for your continued cooperation."; Station Lockdown, "Passengers are reminded that the doors are for their protection."; Defector in the Ministry Canteen, "He asked for the soup to be stirred clockwise."; The Clerk Takes Lunch, "Back in twenty minutes. Or forty."; Queue Discipline Improves, "Residents now wait in silence."; `Nothing happens` / `Tea is served.` The General Strike flavour "Productivity has been temporarily redistributed." may travel with the retitled card (canon-note).

---

### Warehouse site (m03 warehouse mock)

Source: `_src/m03.py` (`actionbar`, `hand`, `build_warehouse`); generated `m03/m03-warehouse.html`. U2.11: loadout, not a shuffled hand; draw and discard become loadout slots and an exhausted pile. This pass only supplies the labels.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 60 | `_src/m03.py` | 312 (action bar) | `Lock directives →` | `File Directives →` | Same as entry 30; arrow allowed. Rebuild the HTML. |
| 61 | `_src/m03.py` | 317, 243 | `Forced deployment` on the warehouse top bar and eyebrow | As entry 49. | Same phrase, same screen family. |
| 62 | `_src/m03.py` | hand section (~306) | `Hand 5`; pile labels `DRAW` / `DISCARD`; aria `Draw pile` / `Discard pile` | `Loadout 5`; piles `EXHAUSTED` (or `Exhausted`) and, if a second pile is still shown, hide `DRAW` rather than relabel it as a deck. Caption `ART` is developer chrome — remove it from the player layout. | Applies U2.11. **[BGD]** to confirm the exhausted-pile label. |
| 63 | `_src/m03.py` | action bar | `Action phase` | `Directive` | Phases are Movement / Directive / Resolution / Opposition, not Action. |

**Keep:** site title `Dockside Warehouse 3` (district + site, already canon); buttons Move, Talk, Assist, Wait. The **Observe** button may stay that short name only if its tooltip names the card **Observe Closely** (entry 80).

---

### options.json (running-build action catalogue)

`grok-version/missions/options.json`. Titles should match the loadout card names on screen 02. Plains, previews, and result lines follow the style ruleset. Retired workplace-incident and lethal options are not given new flavour; see canon-note (Poison / Detain / Sanitation replace those results). Lower-case "protective custody" may remain in Detain flavour only (canon-note after entry 84).

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 64 | `options.json` | 8 | title `Present Protocol 9-C directive` | `Present Directive` | Match the loadout. **[BGD]** title only. |
| 65 | `options.json` | 11–15 area (`t_present` plain / preview / ok / bad) | plain `Hand the target the official relocation directive and ask for acknowledgement.`; preview `Occupants begin packing.`; ok `Protocol 9-C directive presented to {target}. Receipt acknowledged.` | plain `Hand the target the official directive and ask for acknowledgement.`; preview `Acknowledgement is requested.`; ok `Directive presented to {target}. Receipt acknowledged.` | Drop the leftover "relocation". Notice 9-C can stay in the mission briefing; the generic option should not assume a move. **[BGD]** if preview was rules-facing. Bad line (`Directive returned… Second form requested.`) **Keep**. |
| 66 | `options.json` | 36 | title `Offer expedited relocation stipend` | `Offer Stipend` | Match the loadout. **[BGD]**. |
| 67 | `options.json` | `t_stipend` plain / preview / ok / bad | `Offer money for a quick move.`; `Compliance rises quickly; the stipend is drawn from PC.`; `Relocation stipend accepted…`; `Stipend query from {target} escalates.` | plain `Offer money for a quicker result. Costs Political Capital.`; preview `Compliance rises quickly; the stipend is drawn from PC.`; ok `Stipend accepted by {target}. Receipt filed in duplicate.`; bad Keep, dropping "Relocation" if present. | Same leftover. **[BGD]** if the stipend is still themed to a move in the rules. |
| 68 | `options.json` | 61 | title `Request voluntary compliance under temporary measures` | `Temporary Measures` | 18 characters as a card name is acceptable (not a button). Shorter than the current clause. **[BGD]**. |
| 69 | `options.json` | `t_voluntary` plain | `Ask nicely, under temporary measures. Cheap and gentle; may be refused politely.` | `Request acknowledgement under temporary measures. Cheap and gentle; may be refused politely.` | "Ask nicely" breaks the voice. Keep the polite-refusal joke in the second sentence and in the bad line (`Refusal noted in pencil.`). |
| 70 | `options.json` | 90 | title `Cite ministerial guidance` | `Cite Guidance` | Short loadout-style name, 13 characters. **[BGD]**. |
| 71 | `options.json` | 120 | title `Supply and countersign directive` | `Countersign` | Match the loadout. **[BGD]**. |
| 72 | `options.json` | 150 | title `Duplicate forms` | `Duplicate Forms` | Title case as a card name. |
| 73 | `options.json` | 168 | title `File immediate departure log` | `Departure Log` | 13 characters. **[BGD]**. |
| 74 | `options.json` | 195 | title `Alter advance paperwork` | `Alter Paperwork` | Short. **[BGD]**. |
| 75 | `options.json` | 220 | title `Cite internal security protocol 14-B` | `Cite Protocol 14-B` | Match the loadout. **[BGD]**. |
| 76 | `options.json` | 244 | title `Authorise protective custody of agitator` | `Detain` | Canon-note after entry 84 and U2.11. Flavour: `For your own protection. Theirs, mainly.` Success: `{target} detained. Protective custody recorded.` Plain: `Remove the subject into documented custody. Costly and risky.` Preview: drop "Agitator"; `Subject removed under documented custody.` **[BGD]**. |
| 77 | `options.json` | 266 | title `Stage documented workplace incident` (and its plain / ok / bad) | Do not rewrite as a live option. Hide or replace per the decided Poison / Detain / Sanitation results (canon-note). | Retired. No new player-facing joke for a removed card. |
| 78 | `options.json` | 289 | title `Request lethal compliance authorisation`; plain `The worst option on the form.` | Same as 77: do not polish; do not show. | Retired. The wink would be the wrong kind of humour even if the card stayed. |
| 79 | `options.json` | 315 | title `Maintain visible presence` | `Visible Presence` | Match the loadout. **[BGD]**. |
| 80 | `options.json` | 342 | title `Observe and note positions` | `Observe Closely` | The card name is Observe Closely (U2.11 dossier card). The warehouse action-bar button may be shortened to `Observe` only if its tooltip names the card. |
| 81 | `options.json` | 367 | title `Quiet entry / bypass simple lock` | `Quiet Entry` | Short. **[BGD]**. |
| 82 | `options.json` | 388 | title `Copy or photograph document` | `Copy Document` | Short. **[BGD]**. |
| 83 | `options.json` | 409 | title `Radio short status report` | `Radio Report` | Match the loadout. **[BGD]**. |
| 84 | `options.json` | 433 | title `Ask for the archive key` | `Ask for the Key` | Slightly shorter; still clear on m00. **[BGD]**. |
| 85 | `options.json` | 460 | title `Amend the register and stamp it` | `Amend the Register` | Match the loadout. **[BGD]**. |
| 86 | `options.json` | 486 | title `Force the door` | `Force the Door` | Match the loadout. **[BGD]**. |
| 87 | `options.json` | 511 | title `Radio an Administration Order` | `Administration Order` | Card name. **[BGD]**. |
| 88 | `options.json` | 532 | title `Pick the lock` | `Pick the Lock` | Card name. **[BGD]**. |
| 89 | `options.json` | 556 | title `Search the cabinet` | `Search the Cabinet` | Card name. **[BGD]**. |
| 90 | `options.json` | 580 | title `Read the duty roster` | `Read the Roster` | Short. **[BGD]**. |

**Keep** (already in voice, unless a title change above forces a light agreement of nouns): most ok/bad lines (`Stamp pad found dry.`, `Refusal noted in pencil.`, `Film spoiled.`, `Pick bent.`, `Damage recorded as pre-existing.`, `The form does not exist.`). `p_counter` ok `Carbon copy retained.` may stay; it is not the signature card Carbon Copy.

---

### m00 test notice (residual briefing and scales)

Classification, location, and Office Manager replacements are canon-note entries 2, 28, 30. Do not re-list those strings. What remains:

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 91 | `m00-test-notice.json` | 169 (and the Public Order scale) | level name `Unrest` | `Disturbed` | Agreed rename (`agreed-proposals-01.md`, review Appendix B, design doc 1244 / 1320) so the PO level is not confused with district Unrest. **[BGD]** display name; the level number stays 2. |
| 92 | `m00-test-notice.json` | 787 | lose text `Political Capital reaches 0 (cover blown).` | `Political Capital reaches 0. The Regional Security Office assumes the file.` | Drops the slang; matches the decided RSO failure line in spirit (canon-note suggested failure-screen sentence can be used on the result card itself). **[BGD]** lose condition unchanged. |
| 93 | `m00-test-notice.json` | 13 | briefing sentence already changing "Director's door" (entry 30) | After that replacement, **Keep** the rest of the paragraph. | Already dry. No place or year. |
| 94 | `m00-test-notice.json` | 133 | note `This is a test assignment. Results do not affect the standing of the faction.` | `This is a test assignment. The result is not entered on the Directorate's file.` | "The faction" is meta. |
| 95 | `m00-test-notice.json` | 134 | `Hover any term for an explanation.` | Keep | UI instruction, acceptable. |
| 96 | `m00-test-notice.json` | 797–798 | result title / text `Directive Fulfilled` / `Notice 9-C is acknowledged. How is a matter for the file.` | Keep the body. Title in sentence case if the result screen restyles headings: `Directive fulfilled` (the screen already treats this as an `h1`). | Body is already canon-quality. |

**Keep:** `Test Notice` as the trial name; description and objective (already clear); route names Persuasion / Documentation / Pressure; win lines; the second briefing paragraph on choosing two operatives. "Cover blown" must not re-enter a route or role blurb.

---

### glossary.json rewrites (existing keys)

New keys are in the additions table above and are not numbered again. These are replacements of live tooltip text.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 97 | `glossary.json` | 3–6 (`pc`) | `At 0 your cover is blown and the mission fails.` | `At 0 the Regional Security Office assumes the file, and the assignment fails.` | Same as entry 92. **[BGD]** only as display of an existing fail. |
| 98 | `glossary.json` | 7–9 (`pc.cost`) | `Paid the moment you lock the directive…` | `Paid the moment you file the directive, whether it works or not. Receipts are not refunded.` | Match File Directives. Keep the joke in the second sentence. |
| 99 | `glossary.json` | 19–23 (`po`) | `Reaching Unrest (2) or lower counts as a Visible Disturbance and costs 3 PC.` | `Each time Public Order falls to Disturbed during an assignment, lose 3 PC. Starting there does not count.` | This sentence only (the 5-to-0 scale intro stays; Collapse remains in entry 104). The cost is per fall to Disturbed during the assignment, not "or lower", and not for starting already there. Agreed rename Unrest → Disturbed still applies. |
| 100 | `glossary.json` | 36–39 (`po.unrest`) | title `2 - Unrest`; text `Visible Disturbance. Entering this level costs 3 PC.` | title `2 – Disturbed`; text `Entering this level during an assignment costs 3 PC.` | Matches entry 99: the cost is for entering Disturbed during the assignment. Key may remain `po.unrest` in code, or be renamed `po.disturbed` in the same patch. |
| 101 | `glossary.json` | 84–86 (`chip.locked`) | `It resolves when you press Lock Directives.` | title `Chosen`; text `Directive chosen. It resolves when you press File Directives.` | The chip says **Chosen**, not Filed. The button remains File Directives (entry 30). |
| 102 | `glossary.json` | 137 (`phase.directive`) | `Nothing happens until you lock them all.` | `Nothing happens until you file them all.` | Same. |
| 103 | `glossary.json` | 250 (`routes`) | title `Routes to victory` | title `Routes`; text `This assignment can be completed more than one way. Any one route fulfils the directive. Ticks show the steps done so far; hover a route for what it needs.` | Drop "victory" / "won". |
| 104 | `glossary.json` | 44 (`po.collapse`) | `The mission fails.` | `The assignment fails. The Regional Security Office assumes the file.` | Align with U2.2. |
| 105 | `glossary.json` | 157 (`fog`) | title `Fog of war` (body already clear) | Keep the title. Optional body trim only if needed. | Rules term. |

**Keep:** `Receipts are not refunded.`; `Pass` ("File nothing this turn. Free, and nothing can go wrong. Nothing goes right either."); most phase, risk, and NPC tooltips already written in this voice.

---

### Art labels that appear on screen

Card-frame footers `Directorate of Compliance · Action Authorisation`: **do not re-list.** Canon-note entries 3–6. **DECIDED:** reprint with Directorate of Harmonious Outcomes; the artist is handling it. Suggested footer once reprinted: `Directorate of Harmonious Outcomes · Action authorisation` (sentence case on the second phrase, or keep official caps if the artist prefers a stamp).

District plates on the world-map art are blank by design (`art-drafts/phase2/m03/README.md`, map labels). The UI draws the three decided names. No place or year on the compass or plates.

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 106 | `art-drafts/phase2/m04/README.md` and the painted blank faces | ribbon `NO EVENT` | Keep | Official, short, already a stamp. |
| 107 | `art-drafts/phase2/m02/README.md` | 42, exhaust pills `↻ 3 TURNS`, `1 / MISSION`, live `↻ 2 LEFT` | Keep the recharge pills as they are. | BGD rules-check: no change to wording or typography. |
| 108 | type ribbons on frames (Action / Event / City / Transit, as printed) | current type word | Keep the type word, sentence case or small caps as the artist already has it. | On-screen, but not a voice problem. |

---

### Running-build toasts and leftover UI chrome

| # | File | Line | Current | Proposed | Reason |
|---|---|---|---|---|---|
| 109 | any toast or empty state still using `mission` as a heading on a player screen | e.g. `Restart mission` (covered in 28) | Prefer `assignment` on player chrome; `mission` may remain in files, comments, and schema. | Consistency with Select assignment. |

`ui-mockups/phase2/index.html` and `_src/index_page.py` (`COMPLIANCE / PHASE 2 MOCK-UP`) are workshop chrome, not a player screen. No change required for this pass.

`grok-version/missions/index.json` is not player-facing. No change.

---

## Coverage note

This pass has looked at: phase 2 screens 01–04 and the index; m03 world map and warehouse; `_src` (p1–p4, m03.py, common.py, index_page.py); `options.json`; `m00-test-notice.json`; `glossary.json`; the running-build screens (`title`, `missionSelect`, `briefing`, `squad`, `game`, `result`) plus `sidebar.js`, `directiveModal.js`, and `phases.js` log lines; and on-screen labels described in the phase 2 art READMEs.

Not re-opened here: design-doc and design-draft lines already in the canon-note change list; archives; Kessler's personal card *Old Debts*; CSS typography.

---

## Entry count

**109 numbered proposals.** Plus **12 new glossary keys** in the additions table (not double-counted), including `attend.site` from the BGD check. Board-game-designer has rules-checked the pass (2026-12-06); see Changes from BGD check.

---

## The five most important changes

1. **Title and briefing carry the full Directorate name** (entries 1, 11) — the running build never prints it today.
2. **Primary-bar verbs are brought into office English** (entries 30, 46–49, 60–61): Lock Directives → File Directives; Attend Site on the button (Deploy remains the rules verb); Recover → Sick Leave; End day → Close of day; Forced deployment → Directed assignment (now also the rules term).
3. **glossary.json gains the decided organisation, Heat, and Alert entries**, and drops "cover blown" and Public Order "Unrest" in favour of the RSO failure wording and **Disturbed** (additions table, plus entries 91–92, 97–104).
4. **`options.json` titles are aligned with the loadout**, leftover "relocation" / "agitator" / "ask nicely" lines are cleaned, and the retired incident and lethal options are not given new copy (entries 64–90, especially 65–69, 76–78).
5. **PC 0 and the fail chrome say the Regional Security Office has the file**, not "cover blown" (entries 25, 92, 97, 104).
