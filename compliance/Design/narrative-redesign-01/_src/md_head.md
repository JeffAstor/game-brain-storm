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
