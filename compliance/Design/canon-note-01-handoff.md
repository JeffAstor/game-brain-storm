# Canon-note-01 handoff (6 Dec 2026)

**Source:** `narrative/canon-note-01.md` (84 numbered entries).  
**This file** gathers every entry that touches game code and data, UI mockups, or art, grouped by owner. It also lists the design-doc entries already applied, and the supporting drafts that were left alone.

The design document was updated append-only in `design/Compliance-Design-Document.md` (Update 2, 6 Dec 2026). **Do not edit** the design doc in this handoff; follow Jeff's append-only / backup rules if a later pass touches it.

Line numbers were taken from the canon note (re-grepped on 6 Dec 2026). HTML lines in the phase 2 mocks are often very long; search the quoted text, not only the line number.

A Halloway brother-in-law is **not adopted** (no Family tag; personal card is *A Favour Outstanding*). Kessler's **Old Debts** is a different card; leave that name.

---

## Already applied

### Design doc (Grok Bot) — 19 entries

Entries 1, 7, 8, 9, 10, 11, 25, 26, 31, 46, 47, 48, 50, 51, 52, 63, 74, 75, 84 were applied as inline **Superseded 6 Dec 2026** notes, with the new canonical text in Update 2. The original lines were not deleted or rewritten.

### `design-drafts/phase2c/append.md` — 4 entries

Entries 13, 49, 55, 77 received the same style of superseded notes, pointing at the live design doc, Update 2. The draft body was not rewritten. A timestamped backup sits next to the file.

---

## Code Monkey 1 — game code and data (4 numbered entries)

| # | File | Line | Current | Replacement |
|---|---|---|---|---|
| 2 | `grok-version/missions/m00-test-notice.json` | 5 | `"classification": "Internal – Policy Alignment Directorate"` | `"Internal – Policy Alignment Section"` |
| 28 | `grok-version/missions/m00-test-notice.json` | 10 | `"location": "Records Office, Ash Row, Sector 4 (test district)"` | `"Records Office, Ash Row, Civic Centre"` |
| 29 | `grok-version/missions/m00-test-notice.json` | 7 | `Records Office on Ash Row` (no district) | May add `, Civic Centre`. The tile name `"Ash Row"` at line 326 stays (it is a street) |
| 30 | `grok-version/missions/m00-test-notice.json` | 13, 109, 239, 595 | `Director's door` / `Director's office` / `Director's desk` | `Office Manager's door` / `Office Manager's office` / `Office Manager's desk`. The Director is never seen on a map |

These items are named in the canon note but are not numbered entries:

- `grok-version/data/glossary.json` has neither the full Directorate name nor the Heat-band labels. When it is next edited, add Quiet / Watched / Referred / Inquiry, with Scrutinised in the tooltip, and the full name **Directorate of Harmonious Outcomes** where a full name should appear.
- Lower-case "protective custody" in `grok-version/missions/m00-test-notice.json` (lines 109 and 731) and in `grok-version/data/options.json` (lines 244 and 255) can stay as flavour if the action is **Detain**.
- The `options.json` *title* `"Authorise protective custody of agitator"` should become a Detain result or be retired with the old player card, per the already-decided replacement by Poison, Detain and Sanitation results (`agreed-proposals-01.md` §2.10).
- The running build (`grok-version/index.html`, `js`, `data/glossary.json`) never prints the full Directorate name; it only says "the Directorate". If the name should appear in play, add it to the title-screen subtitle and the briefing header. That is new copy, not a replacement.

---

## UI Bot — mockups and `_src` (44 numbered entries)

The ui03 world-map mock is still a seven-district map. Rebuild it to the three decided districts (Dockside, Tenement Row, Civic Centre). Ministry Heights, Central Station, Textile Quarter and Canal Estate are sites or informal labels, not map districts. Central Station is a Dockside site, so a General Strike in Dockside should not treat "adjacent Central Station" as a neighbouring district.

`ui-mockups/_src/p1.py:151` and `phase2/01-npc-info-panel.html:118` use "Central Station" as a **site** alert example. That can stay.

Heat: player-facing labels are Quiet / Watched / **Referred** / Inquiry. Ranges: Watched 4–7, Referred (Scrutinised) 8–9. Rebuild baked HTML from the updated `_src` files.

New copy, not a replacement (when the relevant screen is next written): Irena Solt, Mira Voss and Anton Skala on the hire screen; refusal lines and the override button; chapter-end screens (Commended, Reassigned, Retired); Protest-card Major backs; Off-role lines; display names Remuneration / Advance / Interest / Allocation; rank titles; dossier and rumour lines; Fennick photograph Leverage tokens; Desk sign-off "For the Desk. T. Hask."

| # | File | Line | Current | Replacement |
|---|---|---|---|---|
| 14 | `ui-mockups/_src/p2.py` | 4–5 | `name="[First name TBD] Halloway"`, `trait="Talker trait TBC"`, `sub="Fixer"` | `name="Dorian Halloway"`, `trait="Smooth"`, `sub="Liaison Officer"`; drop the "First name TBD" branch at line 86 |
| 15 | `ui-mockups/_src/p2.py` | 6–7 | `name="Insp. Bram Kessler"`, `sub="Directorate inspector"` | `name="Matthias Kessler"`, `sub="Senior Visiting Officer"`; trait name *Long Standing* |
| 16 | `ui-mockups/_src/p2.py` | 8 | `name="Lio Fennick"`, `sub="Courier"` | `name="Livia Fennick"`, `sub="Records Photographer"`; trait name *Sensible Shoes* |
| 17 | `ui-mockups/phase2/02-operative-loadout.html` | 23, 25, 28, 43 | `[First name TBD] Halloway`, `First name TBD`, `Talker trait TBC` (line 28 popover) | `Dorian Halloway`; trait `Smooth` |
| 18 | `ui-mockups/phase2/02-operative-loadout.html` | 29, 31, 34, 49, 50 | `Insp. Bram Kessler` | `Matthias Kessler` (title: Senior Visiting Officer, not Insp.) |
| 19 | `ui-mockups/phase2/02-operative-loadout.html` | 35, 37, 40, 46, 47 | `Lio Fennick` | `Livia Fennick` (subtitle: Records Photographer, not Courier) |
| 20 | `ui-mockups/_src/p3.py` | 166 | `"Insp. Kessler"` | `"Matthias Kessler"` or `"Kessler"` |
| 21 | `ui-mockups/_src/p3.py` | 167 | `"Lio Fennick"` | `"Livia Fennick"` |
| 22 | `ui-mockups/phase2/03-world-map.html` | 73, 75 | `Insp. Kessler` | `Matthias Kessler` or `Kessler` |
| 23 | `ui-mockups/phase2/03-world-map.html` | 76, 78 | `Lio Fennick` | `Livia Fennick` |
| 24 | `ui-mockups/phase2/README.md` | 131, 162 | "His first name is TBD"; open item "Halloway's first name, his Talker trait, and the rewritten rules text for Carbon Copy" | Record Dorian, Smooth, and the polished Carbon Copy text as decided |
| 32 | `ui-mockups/_src/p3.py` | 32, 34, 36, 37 | Districts `Ministry Heights`, `Central Station`, `Textile Quarter`, `Canal Estate` (plus the three kept names) | Rebuild `DIST` to the three districts. Ministry Heights, Central Station, Textile Quarter and Canal Estate are no longer districts |
| 33 | `ui-mockups/_src/p3.py` | 103 | Income popover lists Ministry Heights, Civic Centre, Central Station as districts | Income from the three decided districts only (m03 values: Civic Centre Cooperative +1; Dockside and Tenement Row 0 in the test) |
| 34 | `ui-mockups/_src/p3.py` | 149 | `Checkpoint on the Central Station - Canal Estate road` | Checkpoint on a Dockside road (Central Station and Canal Estate are sites in Dockside) |
| 35 | `ui-mockups/phase2/03-world-map.html` | 17 | Daily income lists `Ministry Heights`, `Civic Centre`, `Central Station`, `Other districts (4)` | Rebuild to three districts |
| 36 | `ui-mockups/phase2/03-world-map.html` | 28–29 | `Ministry Heights` as a district | Remove as a district; Heights Block is a Civic Centre site |
| 37 | `ui-mockups/phase2/03-world-map.html` | 34–35 | `Central Station` as a district (File D-04) | Remove as a district; it is a Dockside site |
| 38 | `ui-mockups/phase2/03-world-map.html` | 40–41 | `Textile Quarter` as a district | Remove as a district; informal name in Tenement Row |
| 39 | `ui-mockups/phase2/03-world-map.html` | 43–44 | `Canal Estate` as a district, with General Strike | Remove as a district; Dockside site. Strike title uses Dockside |
| 40 | `ui-mockups/phase2/03-world-map.html` | 50 | `Checkpoint on the Central Station - Canal Estate road` | As entry 34 |
| 41 | `ui-mockups/_src/p4.py` | 84–85, 136 | `General Strike · Canal Estate`; "adjacent Central Station gets a curfew" | `General Strike · Dockside` (or `Unscheduled Rest Period · Dockside`). Curfew is on adjacent districts, not on a site inside Dockside |
| 42 | `ui-mockups/_src/p4.py` | 92–93, 177, 179 | `Surprise Inspection, Sector 4`; Inspector arrives in `Ministry Heights` | `Surprise Inspection, Civic Centre` (or `{highest-Control district}`). Highest-Control is Civic Centre, not Ministry Heights |
| 43 | `ui-mockups/phase2/04-event-cards.html` | 32, 57 | `General Strike` active in / titled `Canal Estate` (line 57 has the title three times) | `Dockside` |
| 44 | `ui-mockups/phase2/04-event-cards.html` | 61, 65, 67 | `Surprise Inspection, Sector 4`; Inspector arrives in `Ministry Heights` | As entry 42 |
| 56 | `ui-mockups/_src/p3.py` | 10 | `("watched", "Watched 4-6", 3), ("scrut", "Scrutinised", 3)` | `("watched", "Watched 4-7", 4), ("scrut", "Referred", 2)` — flex values should follow the new widths (4 and 2, not 3 and 3) |
| 57 | `ui-mockups/_src/p3.py` | 15–18 | `Watched 4-6`; Heat 7 as "warning only" and "Scrutinised effects do not start at 7"; heading `Scrutinised`; "threshold TBC by BGD" | `Watched 4-7`; warning and effects at Scrutinised 8–9, display name Referred; "The Committee is convening" |
| 58 | `ui-mockups/_src/p3.py` | 22 | `Watched if cur <= 6 else "Scrutinised" if cur <= 9` | `Watched if cur <= 7 else "Referred" if cur <= 9` |
| 59 | `ui-mockups/phase2/03-world-map.html` | 21–22 | Baked `Watched 4-6`, `Scrutinised`, Heat 7 "threshold TBC" copy (from `p3.py`) | Rebuild from the updated `_src` |
| 60 | `ui-mockups/phase2/m03/m03-world-map.html` | 16, 19–20 | Same baked Heat-band labels and copy (`m03.py` imports `HEAT_FX` and `heat_bands` from `p3.py`) | Rebuild from the updated `_src` |
| 61 | `ui-mockups/phase2/m03/m03-warehouse.html` | 16 | Same `HEAT_FX` copy, including `Scrutinised` | Rebuild from the updated `_src` |
| 62 | `ui-mockups/phase2/README.md` | 124, 154, 160 | Documents Watched 4–6, Heat 7 warning only, "Scrutinised threshold TBC" | Record the decided ranges and the display name Referred |
| 65 | `ui-mockups/_src/p4.py` | 107–110 | `evc(..., "An Old Debt", "Halloway has not mentioned his brother-in-law.", ...)`; body `"Halloway owes someone in Tenement Row."` | Name `A Favour Outstanding`; flavour `"He said he would look in. He has not."`; body `"Halloway owes a contact in Tenement Row."` |
| 66 | `ui-mockups/phase2/04-event-cards.html` | 85 | `An Old Debt` appears three times on this line, with flavour "Halloway has not mentioned his brother-in-law." | Rebuild from the updated `_src` |
| 67 | `ui-mockups/phase2/README.md` | 136 | sample copy "the 3 PC in *An Old Debt*" | *A Favour Outstanding*; drop the brother-in-law note |
| 68 | `ui-mockups/_src/p2.py` | 5, 18 | `trait="Talker trait TBC"`; Carbon Copy `fx="Rules text pending rewrite."` | `trait="Smooth"`; `fx` = the polished Carbon Copy sentence in U2.9 |
| 69 | `ui-mockups/phase2/02-operative-loadout.html` | 28, 45 | Popover `Talker trait TBC`; Carbon Copy effect `Rules text pending rewrite` / `[rules text pending]` if present | `Smooth` and the polished rules |
| 70 | `ui-mockups/_src/m03.py` | 288 | Carbon Copy shown as `"[rules text pending]"` | The polished rules |
| 71 | `ui-mockups/phase2/m03/m03-warehouse.html` | 50 | `[rules text pending]` on Carbon Copy | Rebuild from the updated `_src` |
| 78 | `ui-mockups/_src/p2.py` | 25, 63, 177 | card key and loadout `"Protective Custody"` | `"Detain"`; flavour as in U2.11 |
| 79 | `ui-mockups/phase2/02-operative-loadout.html` | 51, 73 | card title `Protective Custody` (twice on each line) | `Detain` |
| 80 | `ui-mockups/_src/p3.py` | 128, 163, 164 | `Squad A1 + B2`; `A1 Field Team`; `B2 Intel Unit` | `Squad A`; squads **A** and **B**; keep the unit names if wanted, without A1/B2 |
| 81 | `ui-mockups/phase2/03-world-map.html` | 64, 66, 67, 69, 87 | `A1 Field Team`, `B2 Intel Unit`, `Squad A1 + B2` | As 80 |
| 82 | `ui-mockups/_src/m03.py` | 91–92, 126 | `Squad A1` | `Squad A` |
| 83 | `ui-mockups/phase2/m03/m03-world-map.html` | 22, 36 | `Squad A1` | Rebuild from the updated `_src` |

---

## 2D Game Artist Bot — frames and art (7 numbered entries)

Card-frame footers still printed "Directorate of Compliance" (the m04 event frames inherited it). Whether to reprint them with "Directorate of Harmonious Outcomes", or keep the old name as printed stock, is **still open** (canon note, "Still open" item 1). Entries 3–6 should wait on that pick.

Kessler's personal card **Old Debts** is not *An Old Debt* / *A Favour Outstanding*. Do not retitle it.

| # | File | Line | Current | Replacement |
|---|---|---|---|---|
| 3 | `art-drafts/phase2/m02/work/cards.py` | 99 | `'DIRECTORATE OF COMPLIANCE  ·  ACTION AUTHORISATION'` | `'DIRECTORATE OF HARMONIOUS OUTCOMES  ·  ACTION AUTHORISATION'` **DECIDED:** reprint. The artist is handling it. |
| 4 | `art-drafts/phase2/m02/README.md` | 39 | footer `"Directorate of Compliance · Action Authorisation"` | Update the description to match the reprint. **DECIDED:** reprint. The artist is handling it. |
| 5 | `art-drafts/phase2/m02/cards/card_frame_{reusable,exhaust,exhaust_once_per_mission,exhaust_recharge3,single}.png` and the same five files under `grok-version/assets/cards/` | n/a (pixels) | Footer `DIRECTORATE OF COMPLIANCE · ACTION AUTHORISATION` | **DECIDED:** reprint with `DIRECTORATE OF HARMONIOUS OUTCOMES · ACTION AUTHORISATION`. The artist is handling it. |
| 6 | `art-drafts/phase2/m04/cards/card_frame_event_{minor,major,crisis}.png` | n/a (pixels) | Footer `DIRECTORATE OF COMPLIANCE · EVENT BULLETIN` (minor checked; major and crisis were built from the same stock in `art-drafts/phase2/m04/work/blank.py`, which only replaces the words `ACTION AUTHORISATION` with `EVENT BULLETIN`) | **DECIDED:** reprint with `DIRECTORATE OF HARMONIOUS OUTCOMES · EVENT BULLETIN`. The artist is handling it. These frames are still drafts, not yet copied into `grok-version/assets/`. |
| 45 | `art-drafts/phase2/m03/README.md` | 46 | "Choices for Jeff" item 2: stay at 3 districts or redraw with 7? | Stale. Later in the same file (line 91) Jeff already picked 3. Record that the ui03 seven-district mock is what must change, not the board |
| 72 | `art-drafts/phase2/m02/README.md` | 7, 47 | "rules text is being rewritten"; "Rules text pending rewrite"; mock shows `[rules text pending]` | Record the polished text as decided |
| 73 | `art-drafts/phase2/m02/work/cards.py` | 125 | `('sig_halloway','exhaustonce','CARBON COPY','[rules text pending]')` | The polished rules, when that mock is next rebuilt |

---

## Other design drafts — not applied this pass (6 entries)

These supporting drafts were **not edited** in this pass. The live lines were superseded in `design/Compliance-Design-Document.md` (Update 2). Apply the same notes here only if the draft is still being read.

| # | File | Line | Current | Replacement |
|---|---|---|---|---|
| 12 | `design-drafts/phase2-section.md` | 193, 196, 199 | Vera Halloway; Inspector Bram Kessler; Lio Fennick, courier | Same superseded notes as the doc, if this draft is still read |
| 27 | `design-drafts/events-section.md` | 112, 119 | same two titles | Same replacements (this draft is still live) |
| 53 | `design-drafts/events-section.md` | 93 | `4 Watched, 7 Under Review, 10 Recall` | Same as 50 |
| 54 | `design-drafts/phase2-section.md` | 243 | `4 Watched, 7 Under Review, 10 Recall` | Same as 50 |
| 64 | `design-drafts/events-section.md` | 83 | same `An Old Debt` example | Same replacement |
| 76 | `design-drafts/phase2-section.md` | 142 | card `Protective Custody` | Same as 74 |

---

## Counts

| Owner | Numbered entries | Status |
|---|---:|---|
| Grok Bot / design doc | 19 | Applied in Update 2 |
| Grok Bot / phase2c append.md | 4 | Superseded notes applied |
| Code Monkey 1 | 4 | Handoff only |
| UI Bot | 44 | Handoff only |
| 2D Game Artist Bot | 7 | Handoff only |
| Other design drafts | 6 | Not applied (outside the live design doc) |
| **Total** | **84** | |

Unclassified: 0.
