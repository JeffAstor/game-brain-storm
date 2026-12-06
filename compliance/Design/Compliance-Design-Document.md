# Compliance  
**Design Document**  
*Top-down tabletop-style web game (Three.js + Bootstrap)*  
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.1.
*Internal faction policy operations in a fictional 1980s bureaucratic setting*  
*Cold bureaucratic tone with dark satire*

---

## 1. Core Rules Summary

### Board & Positioning
- The play area is a top-down square grid (suggested 1 m squares for a city-block scale).
- Each operative, NPC, and interactive object occupies one square.
- **Adjacency**: two tokens are adjacent if they share a side (not diagonal). Most Directive options require adjacency.
- **Line-of-sight**: a straight line of squares with no blocking terrain (walls, closed doors, large vehicles). Used for observation, certain intimidation modifiers, and radio/document hand-offs. Diagonals are allowed for sight but not for movement.
- Doors, low walls, and furniture are simple markers that block movement or sight until opened/removed.

### Turn Structure (Fully Phased)
Every turn consists of exactly three phases. All operatives act in each phase before the game moves to the next phase. Opposition (NPCs, crowds, convoy) receives its own identical three-phase turn after the player’s Resolution phase.

1. **Movement Phase**
   - Each operative receives **4 movement points**.
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.2, and Update 1.
   - Orthogonal move into an empty square costs 1 point.
   - Difficult terrain (crowd, rubble, stairs) costs 2.
   - Opening an unlocked door or picking up a document token costs 1 and ends further movement that phase if desired.
   - Unused points are lost; they do not carry over.
   - Operatives may move in any order. No reactions occur during this phase.

2. **Directive Phase**
   - For every operative who is adjacent to a valid target (person, group token, interactive object, or location feature), the player is shown a short menu of options.
   - The player selects one option per operative (or “Pass”).
   - All selections are locked in before any resolution.
   - Options are filtered by role, carried items, prior intel, and current meters. Violence-style options appear in the same list and use the same bureaucratic wording.

3. **Resolution Phase**
   - Locked-in directives resolve in an order chosen by the player (or a fixed default order: Talker → Paper → Enforcer → Scout).
   - Each resolution produces an immediate, dry result that updates the board, meters, documents, or NPC states.
   - After all player directives resolve, the opposition takes its full three-phase turn.

### Basic Constraints
- An operative may perform only one Directive per turn.
- Moving adjacent to a target does not automatically trigger a menu; the menu appears only in the Directive Phase.
- Tokens cannot occupy the same square.
- The mission ends immediately when any success or failure condition is met (checked at the end of every Resolution phase).

---

## 2. Operative Roles & Loadouts

Four operatives. Each has a primary function that changes which Directive options appear or how effective they are. All use the same cold bureaucratic language. Starting loadouts are light so the first mission stays readable.

### 1. Talker (Influence)
**Role**: Primary face for compliance and persuasion.  
**Unique effect**: Unlocks or improves all “directive / appeal / stipend” options. When adjacent to Paper, gains “countersigned” versions that are harder to refuse.  
**Starting items**:  
- Blank Protocol 9-C forms (3)  
- Personal authority card (faction)  
**Signature options**:  
- Present Protocol 9-C directive  
- Offer expedited relocation stipend  
- Request voluntary compliance under temporary measures  
- Cite ministerial guidance (stronger if Paper is adjacent)

### 2. Paper (Documentation)
**Role**: Creates, copies, and validates paperwork. Turns temporary success into lasting political capital.  
**Unique effect**: Can spend a Directive to duplicate or alter a document already on the board. Any Talker option used in the same location on the same turn gains a +1 compliance modifier if Paper has supplied a countersigned copy.  
**Starting items**:  
- Portable stamp & ink  
- Carbon paper set  
- One pre-forged movement query  
**Signature options**:  
- Supply and countersign directive  
- Duplicate forms  
- File immediate departure log  
- Alter advance paperwork (Rail Office or similar)

### 3. Enforcer (Compliance Measures)
**Role**: Physical presence and the options that include coercion or violence, always phrased as procedural measures.  
**Unique effect**: Unlocks the higher-risk “protective custody”, “workplace incident”, and “lethal compliance authorisation” lines. His mere adjacency adds a visible intimidation modifier to any Talker option in the same zone (shown on the menu).  
> **Superseded 6 Dec 2026:** “protective custody” is flavour for the **Detain** card (Update 2, U2.11). Workplace incident and lethal compliance authorisation are retired as player cards (Update 1, U1.2).
**Starting items**:  
- Baton  
- Two tear-gas canisters  
- Blank protective-custody forms (2)  
**Signature options**:  
- Cite internal security protocol 14-B  
- Authorise protective custody of agitator (costs PC)  
- Stage documented workplace incident (costs PC)  
- Maintain visible presence (no direct action, but applies modifier)

### 4. Scout (Observation & Access)
**Role**: Recon, access, and information. Opens options for the others by seeing or reaching things first.  
**Unique effect**: Can observe through windows or over low cover without being adjacent. Successful observation unlocks specific Directive options for any operative next turn (e.g., “exact guard position known”, “filing cabinet contents identified”).  
**Starting items**:  
- Compact binoculars  
- Lockpicks (limited uses)  
- Pocket radio (short range)  
**Signature options**:  
- Observe and note positions  
- Quiet entry / bypass simple lock  
- Copy or photograph document  
- Radio short status report (can reduce fog on one zone)

### Shared Rules
- Each operative may still only lock one Directive per turn.
- Items are expended when the option says so; Paper can sometimes create replacements.
- An operative’s unique effect applies automatically when the conditions are met—no extra action required.
- Names above are functional; final names can be bland bureaucratic titles (Senior Liaison, Records Officer, Compliance Specialist, Field Observer) to match the tone.

### Special Operative Classes
These are unlocked or assigned for higher-stakes missions. They follow every rule already established (one Directive per turn, same menu system, cold bureaucratic wording, Political Capital costs). Each brings a narrower, higher-impact toolkit and usually starts with lower Personal Political Capital tolerance—messy results hurt more.

#### Auditor (Deep Compliance)
**Role**: Forensic paperwork and exposure. Turns hidden contradictions into official findings.  
**Unique effect**: Can force a “full audit” Directive on a location or log. Success permanently raises the Compliance value of that site and can strip Political Capital from rival internal elements. Failure creates a paper trail that points back at the faction.  
**Starting items**:  
- Auditor’s seal (single use)  
- Cross-reference ledger  
**Signature options**:  
- Initiate Protocol 9-C full audit  
- Flag contradictory witness statement for review  
- Demand immediate production of occupancy rolls  
- Issue formal notice of procedural irregularity (can target other regime offices)

#### Sanitation Specialist (Clean Resolution)
**Role**: The highest-risk compliance measures, framed entirely as hygiene, accident, or infrastructure correction.  
**Unique effect**: Unlocks options that remove tokens with no public “violence” language at all. These options always carry High risk and a Political Capital cost, but successful use does not automatically raise Public Order if the paperwork is perfect.  
**Starting items**:  
- Maintenance access keys  
- Two “faulty equipment” reports  
**Signature options**:  
- Schedule emergency maintenance isolation  
- Authorise corrective infrastructure adjustment  
- File immediate sanitation closure order  
- Document accidental systems failure (High, –3 PC)

#### Liaison (External Facing)
**Role**: Deals with other internal factions, local officials, or convoy commanders using pure procedural language and temporary alliances.  
**Unique effect**: Can open a Directive menu with non-adjacent officials via radio or written note. Success can delay the convoy, lower a zone’s tension, or borrow a small external asset—but creates a favour owed that later missions must repay.  
**Starting items**:  
- Faction introduction letter  
- Short-range radio with official frequencies  
**Signature options**:  
- Request temporary operational deference  
- Offer joint credit on successful Protocol 9-C execution  
- Query convoy timing under traffic-safety provisions  
- Acknowledge receipt of parallel directive (buys one turn of non-interference)

#### Archivist (Information Control)
**Role**: Controls what remains on record after the mission. Specialises in retrospective clean-up and selective memory.  
**Unique effect**: In the Resolution Phase, may spend a held “archive action” to alter or suppress one log entry just created by any operative. Powerful for protecting Political Capital, but each use risks an “incomplete record” flag if over-used.  
**Starting items**:  
- Records withdrawal slip (2)  
- Black redaction stamp  
**Signature options**:  
- Withdraw preliminary log for clarification  
- Apply standard redaction to witness note  
- Substitute corrected departure acknowledgement  
- Close file under ongoing review (delays external scrutiny one turn)

**Integration Notes**  
- A standard mission still fields exactly four operatives. Special classes replace one of the core four (or, in later campaign missions, expand the roster to five).  
- They do not break the phased structure or the single-Directive limit.  
- Their stronger options are gated behind higher Political Capital costs or stricter information requirements so the core loop stays intact.  
- Tone remains identical: no option is ever written as overt violence or heroism.

---

## 3. Choice / Directive System

All meaningful interaction happens through short, fixed menus shown in the Directive Phase. There is no free-form action and no separate “combat mode.” Persuasion, coercion, and violence sit in the same list and use the same cold bureaucratic wording.

### When a Menu Appears
A Directive menu is generated for an operative only if:
- The operative is adjacent to a valid target (person, group token, interactive object, or location feature), **or**
- The operative has a special ability that allows a non-adjacent Directive (Scout observation, radio use, etc.).

If multiple valid targets are adjacent, the player first selects the target, then sees the menu for that target.

### How the Menu Is Built
Each possible option is defined by a simple template. At Directive Phase the game filters the full list down to the options that currently qualify:

1. **Role gate** – only certain operatives can see the option (Talker for most influence lines, Enforcer for compliance-measure lines, etc.).
2. **Item / document gate** – the operative (or an adjacent ally) must possess the required item or form.
3. **Information gate** – prior successful observation, copied paperwork, or earlier Directive must have unlocked it.
4. **Meter / state gate** – Public Order, local Compliance, or Political Capital must be inside the allowed range.
5. **Unique operative modifier** – automatically applied when conditions are met (Paper’s countersign, Enforcer’s visible presence, etc.).

The player sees only the options that pass every gate. Each visible option displays:
- One-line bureaucratic name
- Short requirement reminder (if any)
- Risk tag (Low / Moderate / High)
- Political Capital cost (if any)
- One-sentence dry outcome preview (“Occupants begin packing” / “Risk of witness contradiction”)

### Risk Levels
- **Low** – Failure produces only a minor delay or a small Compliance drop. No Public Order change.
- **Moderate** – Failure can raise local tension or create a contradictory note in the log.
- **High** – Failure (or even success) can raise Public Order, cost extra Political Capital, or leave lasting evidence. These are almost always the options that include physical coercion or violence.

Risk is fixed per option but can be improved one step by supporting factors (Paper adjacent with countersigned form, Enforcer providing intimidation modifier, Scout having previously identified a weakness).

### Violence Inside the Same System
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.7, and Update 1.
Violence is never a separate action type. It appears only as higher-risk “compliance measures” that share the exact same menu rules. Examples that would appear for an Enforcer adjacent to an agitator:

- Cite internal security protocol 14-B (Moderate, no PC cost)
- Authorise protective custody of agitator (High, –2 PC)
- Stage documented workplace incident (High, –3 PC)
- Request lethal compliance authorisation (High, –3 PC, requires prior paperwork)

All of them resolve in the Resolution Phase with the same dry result text style used for pure persuasion. A successful “workplace incident” simply removes the token and adds a log entry; it does not open a combat mini-game.

### Resolution Order & Stacking
- The player chooses the order in which the locked Directives resolve (or accepts the default Talker → Paper → Enforcer → Scout).
- Supporting modifiers (countersign, intimidation, prior observation) are checked at the moment of resolution, so order can matter.
- Each operative still resolves only the single Directive they locked.

### Design Constraints
- Menus stay short (normally 2–5 options) so the top-down tabletop feel is preserved.
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.5, and Update 1.
- Wording is always procedural; the satire lives in the gap between the language and the outcome.
- No option is ever labelled “attack,” “shoot,” or “kill” in the player-facing text.

---

## 4. Political Capital & Meters

Three interlocking meters drive every mission. All are tracked openly on the tabletop board (or Bootstrap side panel). Changes are applied immediately in the Resolution Phase and checked at the end of every turn.

### Political Capital (PC)
The faction’s internal standing for this operation.  
**Starting value**: 12 (standard mission). Special Operative Classes may reduce the starting value by 1–2.  
**Floor / Ceiling**: 0–20. At 0 the faction’s cover is blown—all High-risk options disappear and external regime scrutiny begins.
> **Superseded 6 Dec 2026:** player text uses the Regional Security Office, not “external regime scrutiny”. See Update 2, U2.2.

**Gain table**
| Result | PC |
|--------|----|
| Hotel / site produces complete signed departure log | +2 |
| Organiser removed by documented protective custody or voluntary interview | +1 |
| Convoy delayed or turned back by paperwork/radio only | +3 |
| Turn ends with Public Order still Calm | +1 |
| Auditor full audit succeeds with no contradictions | +2 |
| Archivist successfully suppresses a damaging log entry | +1 |

**Loss table**
| Result | PC |
|--------|----|
| Any resolution that leaves a visible body or requires unscheduled external security | –2 |
| Failed High-risk choice that creates a contradictory witness note | –1 |
| Public Order reaches Visible Disturbance | –3 |
| Convoy still on schedule after its warning turn | –1 per turn |
| Special Class “favour owed” comes due and is unpaid | –2 |
| Incomplete record flag (Archivist over-use) | –1 |

**Spending examples** (paid when the Directive is locked)
- Authorise protective custody: 2 PC
- Stage documented workplace incident / sanitation failure: 3 PC
- Request lethal compliance authorisation: 3 PC
- Call small deniable internal detail: 4 PC
- Issue blanket district radio directive: 2 PC
- Auditor’s seal (single use): 1 PC
- Suppress witness report after the fact: 1–2 PC

PC is checked after every Resolution. Hitting 0 ends the mission in Failure.

### Public Order
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.6, and Update 1.
District-wide tension. Four states:  
**Calm → Elevated Tension → Visible Disturbance → External Intervention**

- Most Low-risk successes leave it unchanged.
- Moderate failures or visible Enforcer/Sanitation actions raise it one step.
- High-risk failures or any undocumented body raise it one step (or two if witnesses remain).
- Certain Liaison or Talker successes can lower it one step.
- Reaching **Visible Disturbance** immediately costs 3 PC and triggers Failure if not reduced before the next turn ends.
- **External Intervention** is automatic mission failure.

### Compliance (per location)
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.3.
Each hotel or key site has its own Compliance value (0–100 %).
- Starts at 0–20 % depending on the mission.
- Talker + Paper successes add 15–30 %.
- Enforcer intimidation modifier adds a one-time +10 % when present.
- Organiser tokens actively present subtract 10 % per turn they remain.
- Reaching 70 % + signed log usually satisfies a location objective.
- Compliance never raises Public Order by itself; only the method used can.

### Convoy Timer
Simple countdown (example: arrives end of Turn 8).
- Paper/Scout/Liaison paperwork or radio successes can push the timer back by 1–2 turns.
- Physical interference at the Rail Office can stop it entirely but risks Public Order and PC.
- Once the timer hits 0 the convoy enters the district; any hotel still above 0 % occupancy becomes much harder to clear and Public Order rises automatically.

### Interaction Summary
- Clean paperwork path: high PC gain, Compliance rises, Public Order stays Calm, convoy delayed.
- Coercive path: faster Compliance, but PC drain and Public Order risk.
- Special Classes amplify one side of this trade-off (Auditor locks in gains, Sanitation Specialist speeds removal at higher cost, etc.).
- All meter changes are public and resolved before the opposition phase begins.

---

## 5. Mission Structure Template

Every mission uses the same one-page template. This keeps design consistent and makes it easy to add new operations later.

### Mission Header
- **Codename**:
- **Classification**: Internal – Policy Alignment Directorate
> **Superseded 6 Dec 2026:** the classification is now “Internal – Policy Alignment Section”. See Update 2, U2.1.
- **Location**: (District / Sector / City)
- **Operational Window**: (X–Y turns)
- **Starting Political Capital**: (normally 12)
- **Starting Public Order**: (normally Calm)

### Primary Objective
One clear, documentable sentence stating what must be achieved for the faction to claim a policy precedent.  
Example pattern: “Secure the orderly and documented departure of all unauthorised occupants from [locations] before [timer event].”

### Secondary Objectives
3–5 bullet points. These are optional for victory but affect Political Capital and future missions.  
Typical categories:
- Signed acknowledgement thresholds
- Removal or redirection of specific organiser tokens
- Public Order ceiling
- Recovery or alteration of key documents
- Delay or diversion of a timer (convoy, inspection, etc.)

### Key Locations (4–6)
For each location list:
- Name and one-line description
- Starting contents (NPC tokens, document tokens, interactive objects)
- Special features (photocopier, radio, roof sightline, locked cabinet, etc.)
- Starting Compliance % (if applicable)

### Success Conditions
**Full Success**
- All primary objective requirements met
- Political Capital above 0
- Public Order never reached Visible Disturbance
- (Optional) listed secondary objectives completed

**Partial Success**
- Primary objective at least 50 % complete
- Political Capital above 0 at mission end
- Public Order at Elevated Tension or better

**Failure**
- Primary objective failed when the operational window closes, **or**
- Political Capital reaches 0, **or**
- Public Order reaches Visible Disturbance / External Intervention

Mission status is checked at the end of every Resolution Phase. The moment any Full, Partial, or Failure condition is met, the mission ends.

### Opposition Notes
Short list of the main NPC types present and any special timer or behaviour flags (convoy arrival turn, organiser rally turn, etc.). Detailed rules live in the Opposition & NPC section.

### Special Rules / Complications
Any mission-specific modifiers (extra fog, forced use of a Special Operative Class, starting document already compromised, etc.).

### Debrief & Carry-Forward
- Political Capital remaining is recorded.
- Full Success may grant +1 starting PC or a temporary asset on the next mission.
- Failure or heavy Archivist/Liaison debt may impose a –1 or –2 starting PC penalty or a restricted option list next mission.

---

## 6. Opposition & NPC Behaviour

NPCs act on their own full three-phase turn (Movement → Directive → Resolution) immediately after the player’s Resolution Phase. Their “Directives” are chosen by simple priority tables rather than player menus. All outcomes still use the same dry result style and update the same meters.

### General Rules
- NPCs activate in a fixed order each turn: Organisers → Crowds / Occupants → Officials (Clerks, Duty Officers) → Timers (Convoy, inspections).
- An NPC only acts if it has a defined behaviour and is still on the board.
- NPCs never spend Political Capital; they only affect Public Order, Compliance, and timers.
- Adjacency and line-of-sight use the same rules as operatives.

### Duty Clerks / Local Officials
**Priority**: Protect procedure and avoid personal blame.  
**Movement**: Stay inside their building unless Public Order is Elevated Tension or worse (then they may move to a back room or lock the door).  
**Directive priority**:
1. If presented with valid-looking paperwork → accept and apply the compliance effect.
2. If an organiser is adjacent and Public Order is Calm → listen and reduce local Compliance by 10 %.
3. Otherwise → file routine report (no effect) or lock door if threatened.  
**Special**: A Clerk who has accepted a Protocol 9-C directive will not reverse it unless an Auditor-level contradiction is later proved.

### Organisers
**Priority**: Maintain occupancy and raise tension.  
**Movement**: Move toward the nearest occupied hotel lobby or the Assembly Point. Prefer squares adjacent to Clerks or large occupant groups.  
**Directive priority**:
1. If adjacent to a Clerk or occupant group and not silenced → “Issue counter-directive” (–10 % Compliance in that location, +1 step toward Elevated Tension if already pressured).
2. If Enforcer or Sanitation Specialist is adjacent → attempt to slip away (move 2 squares if possible).
3. Otherwise → rally (mark one additional occupant token as “agitated”).  
**Removal**: Only a successful protective-custody, workplace-incident, or equivalent Directive removes the token. Silencing lasts one turn.

### Crowds / Occupant Groups
Represented by group tokens (not individuals).  
**Priority**: Follow the strongest local influence.  
**Movement**: Drift one square toward the nearest Organiser or toward hotel exits if Compliance ≥ 50 %.  
**Directive priority**:
1. If Compliance ≥ 70 % and a signed-log Directive has succeeded this mission → begin departure (remove 1 group token, +Compliance progress).
2. If an Organiser is adjacent → become agitated (+1 Public Order pressure).
3. If Talker or Liaison succeeded adjacent last turn → calm (remove agitated marker).  
**Special**: Agitated groups raise the chance that High-risk Enforcer options produce witness notes.

### Convoy / Timer Elements
**Priority**: Arrive on schedule unless paperwork or radio intervenes.  
**Movement**: Advances one “approach zone” per turn along a fixed path once the timer reaches 3.  
**Directive**: None until it enters the district. On arrival it automatically:
- Raises Public Order one step, and
- Locks all hotels at their current Compliance (no further easy gains) until the convoy is dealt with.  
**Delay methods**: Successful Paper/Scout/Liaison Directives at the Rail Office push the timer back. Physical blockage can stop it but is treated as a High-risk event for Public Order.

### External Regime Security (only if triggered)
> **Superseded 6 Dec 2026:** the player-facing name is the Regional Security Office (“the Cleanup Detail”). See Update 2, U2.2.
Appears only when Public Order hits Visible Disturbance or Political Capital hits 0.  
They act as an unstoppable cleanup force: remove all remaining agitators and operatives from the board and end the mission in Failure. No player Directives can target them.

### Design Notes
- Keep NPC priorities to three lines or fewer so they stay fast to run on the tabletop.
- All NPC actions resolve in the open; there are no hidden rolls in the prototype.
- Later digital versions can add a single d6 for marginal cases, but the core remains priority-driven.

---

## 7. Information & 1980s-Tech Constraints

Information is limited, local, and mostly physical. Operatives do not share an automatic team-wide picture. Everything known must be observed, carried, copied, or radioed under 1980s constraints.

### What an Operative Knows
- An operative automatically knows the contents of any square they occupy or can see via clear line-of-sight.
- They know the exact text of any document token they are carrying.
- They remember every Directive result they personally witnessed.
- They do **not** automatically know what other operatives have seen unless that information is handed over (document passed, radio message sent, or both operatives adjacent during a Directive Phase and the player chooses to “brief”).

### Documents
- Documents are physical tokens.
- Carrying a document lets the bearer (or an adjacent Talker/Paper) use any Directive that lists it as a requirement.
- Paper can duplicate a document with a Directive (consumes carbon paper or a blank form).
- Altering a document (Rail Office paperwork, logs, etc.) requires the original token and a successful Directive; the altered version replaces the original.
- Destroying or redacting a document removes the token. Archivist options can do this retrospectively on log entries.

### Radios
- Scout and Liaison start with short-range radios.
- A radio Directive can be used once per turn to:
  – Transmit one piece of known information to all other operatives (clears fog on one zone or shares a document’s contents), or
  – Query or delay a single official/timer target within range.
- Radios can be jammed or overheard if Public Order is Elevated Tension or worse (opposition may gain the same information).
- No long-range or encrypted traffic exists.

### Fog-of-War on the Top-Down Map
- Squares that no operative can currently see or has previously observed this mission are covered by a fog token or simply left blank.
- Entering a square or drawing clear line-of-sight permanently reveals it for the rest of the mission.
- NPC tokens in fog are not placed until revealed.
- Timers (convoy position, organiser locations) remain hidden until observed or reported by radio.

### Design Constraints
- No operative ever has perfect information.
- The player (as faction controller) can see the whole board for practicality in the prototype, but all Directive options are still filtered by what the acting operative personally knows.
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.8.
- These limits make Scout observation, Paper duplication, and radio use meaningful instead of automatic.

---

## 8. UI / Presentation Notes

The interface is a clean top-down digital tabletop. The board occupies the main canvas (Three.js). All controls, information, and choice menus live in Bootstrap panels so the layout stays logical, scannable, and professional. Nothing is decorative; every element either shows state or accepts a decision.
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.1.

### Overall Layout (Desktop & Tablet)
- **Centre (70 %)** – Top-down grid board. Tokens, fog, location markers, and simple movement highlights.
- **Right sidebar (fixed, collapsible)** – Persistent status.
- **Bottom bar (full width, thin)** – Phase indicator + primary action button.
- **Modal / slide-over panels** – Directive choice menus and confirmations (Bootstrap modals or offcanvas).

Touch and mouse use the same targets. Large hit areas, no hover-only information.

### Colour Scheme
Cold bureaucratic with slight satirical stiffness.
- Background: near-black charcoal `#1a1d21`
- Panels: dark slate `#24282e` with 1 px border `#3a4048`
- Primary text: off-white `#e8e6e3`
- Secondary text: muted grey `#9a9ea3`
- Accents: desaturated olive `#6b7c5e` (official / success), dull amber `#b08d57` (warning / Moderate risk), muted brick `#8f4a4a` (High risk / PC loss)
- Paper / documents: warm cream `#d9d3c5`
- Grid lines: very dark `#2c3136`

Bootstrap theme overrides keep buttons, badges, and progress bars inside this palette. No bright primaries.

### Right Sidebar – Always Visible
Stacked Bootstrap cards, top to bottom:

1. **Phase & Turn**  
   Large label: “Movement Phase – Turn 3”.  
   Small subtitle with whose turn (Player / Opposition).

2. **Political Capital**  
   Numeric value + thin progress bar (olive to brick as it drops).  
   Badge if at 0 (“Cover Blown”).

3. **Public Order**  
   Four-step indicator (Calm / Elevated / Visible Disturbance / External).  
   Current step highlighted.

4. **Operatives**  
   Four compact rows. Each shows:  
   - Role name + small token colour  
   - Movement points remaining (only in Movement Phase)  
   - Status icons (carrying document, radio ready, silenced, etc.)  
   Clicking a row selects that operative on the board.

5. **Active Timers & Locations**  
   Convoy countdown.  
   Per-location Compliance % as small progress bars (only for sites currently in play).

6. **Mission Log (collapsible)**  
   Last 4–5 dry result lines. Full log available via button.

### Bottom Bar
- Left: current phase name.
- Centre: context button that changes by phase  
  – Movement: “End Movement”  
  – Directive: “Lock Directives” (disabled until every active operative has chosen or passed)  
  – Resolution: “Continue” (advances to opposition or next turn).
- Right: small “Menu” (save, abort, rules reference).

### Directive Choice Menu (Bootstrap Modal or Offcanvas)
Triggered when the player selects an operative who has valid targets in the Directive Phase.

- Header: operative name + target name.
- Body: vertical list of available options (usually 2–5).  
  Each option is a full-width button-style row containing:  
  – Bureaucratic title (primary text)  
  – Risk badge (Low / Moderate / High)  
  – PC cost (if any)  
  – One-line dry preview
- Requirements that are not met are simply omitted (menu stays short).
- Footer: “Cancel” (returns to board) and confirmation is implicit on option click (locks that operative’s choice).
- Once all operatives are locked, the bottom-bar button enables.

### Board Interaction (Three.js + HTML overlay)
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.1.
- Click / tap square to select or move (only legal moves highlighted in Movement Phase).
- Click operative token to select.
- Fog squares are dark; revealed squares show simple top-down art or flat colour + icon.
- Document tokens, doors, and group markers are minimal sprites or coloured counters.
- No floating combat numbers; all feedback appears in the Mission Log and meter updates.

### Simplicity Rules
- Never more than one modal open.
- All critical numbers (PC, Public Order, phase) are permanently visible.
- Choice menus contain only currently legal options.
- Colour is used for state (risk, meter health), never for decoration.
- Bootstrap grid, cards, badges, progress, and modals supply the professional structure; custom CSS is limited to the colour overrides and board canvas sizing.

This UI keeps the tabletop clarity while looking like an internal planning tool rather than an action game.

---

## 9. Map Scales & Location Views (Later Phase)
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.9, and Update 1.

The core prototype uses a single continuous top-down grid for the whole mission area.  

A later phase will introduce two map scales:

### Area Map (Strategic)
- Shows the full district or city sector.
- Displays convoy approach routes, major fog-of-war, and the positions of key locations as simple markers.
- Squad movement between sites happens here.
- Political Capital, Public Order, and global timers remain visible.
- No detailed Directive menus; only travel and high-level observation.

### Location View (Tactical)
- Entered when the squad (or a designated operative) arrives at a key site (hotel, rail office, assembly point, etc.).
- Switches to a closer top-down layout of that specific location (interior rooms, lobby, roof, immediate surroundings).
- All adjacency, line-of-sight, document interactions, and Directive choice menus occur in this view.
- Location-specific Compliance meter and contents are shown prominently.
- Player can toggle back to the Area Map at any time (or at phase boundaries) without losing turn state.

### Design Notes for Later Implementation
- The phased turn structure (Movement → Directive → Resolution) stays identical at both scales.
- Entering/exiting a location does not cost a Directive; it is a view change.
- Fog-of-war and information rules apply independently at each scale.
- This feature is intentionally deferred so the first playable prototype can validate the core loop, meters, and choice system on a single board.

---

*End of current design document. Original sections 9 (Win/loss & campaign framing) and 10 (Asset list) remain to be written; the Map Scales section above is inserted as the new section 9 for planning purposes.*
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.9, and Update 1.

---

## Build Phases

The game is built in small phases, each playable. The playable build lives in `compliance/grok-version/` (see its `README.md`). This section is updated when a phase changes the design.

### Phase 0 - Main screen and the simplest mission (done)

**Scope.** A complete but minimal game flow with one test mission, used to test features as they are added. No campaign, no save/load, no Paper or Enforcer in the test mission, no Opposition actors.

**Screens.**
1. Title: logo, New Game, Load Game (visible but not functional; shows a "not yet available" message).
2. Mission select: one card per mission listed in `missions/index.json` (name, description, difficulty, turn limit).
3. Briefing: objective, situation, operatives, win and lose conditions, Begin.
4. Game: the mock-up layout (header, fog-of-war board, right sidebar, bottom bar) with Movement, Directive and Resolution phases, driven entirely by the mission file.
5. Result: Directive Fulfilled or Directive Failed, a short dry summary, stats, Retry and Return to Title.

**Mission data.** One JSON file per mission in `grok-version/missions/`, listed in `index.json`. A mission defines its id, name, briefing, scales, map (character grid plus legend of terrain costs, optional map image and landmarks), operatives, targets, which directive options are available, turn limit, and win and lose conditions. Directive options are defined once in a shared `missions/options.json` and each mission selects from them. The schema is documented in `missions/SCHEMA.md`.

**Test mission m00 - Test Notice.** 10 x 9 map, Talker and Scout, one target (a clerk at the Records Office). Win: the clerk's compliance reaches 100% within 3 turns. Lose: turns run out, PC reaches 0, or Public Order collapses.

**Folder.** `index.html`, `css/`, `js/` (`main.js`, `screens/`, `game/` for state, rules, board and phases with no DOM code, `ui/`), `missions/`, `assets/`, `design/`, `vendor/`, `tests/`, `run.bat`, `README.md`.

**Resolved decisions.**
- Stack: Bootstrap 5 and vanilla JavaScript ES modules, no build step, no npm, served locally with `python -m http.server` (`run.bat` on Windows). Bootstrap is vendored for offline use. This replaces the Three.js board mentioned in section 8 for now; the board is a CSS grid over a map image, as in the mock-up.
- Mission JSON defines all names and scales (PC name and limits, Public Order level names, compliance maximum). Nothing mission-specific is hard-coded.
- Operative ids are free text in the mission file. Convention: A1 Talker, B2 Scout, C3 Paper, D4 Enforcer.
- Rules (movement, fog, directive menu, risk, meters, resolution, win and lose) are separate from the interface and have a node test.
- Results are weighted by risk (placeholder chances: Low 85%, Moderate 65%, High 45%; one step better with a supporting factor) and can be repeated with `?seed=N` in the page address.
- Targets marked `known` are shown from the start even under fog of war.
- Opposition is a stub that records "no activity" in Phase 0.
- Public Order is shown in the header and sidebar; Influence is not shown in Phase 0.

**Open questions.**
- Success chances per risk level and the compliance gains are placeholders; the design document does not state them.
- Should a mission always show known targets under fog, or should the Scout have to find them first?
- Should unused PC or a low Public Order carry any score into the Result screen?
- What should Load Game restore (mid-mission state, campaign state, or both)?
- Does the compliance goal line (70% in section 4) apply to every mission or only to location objectives?
- Should the board image be drawn per mission to match the grid, or should the board be drawn from terrain tiles in code?

### Phase 1 - Squad selection, tooltips, compliance on the board, result pop-ups (done; concept art awaiting approval)
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.1.

**Scope.** Six changes requested after playing Phase 0. Rules stay separate from the interface; Bootstrap stays vendored; `run.bat` is unchanged.

**Changes.**
1. Operative Selection screen between Briefing and Game. A mission can define a `squad` block instead of a fixed `operatives` list: `size` (how many to pick), `required` (roles that must be included), `startCells` (filled in pick order) and `pool` (the operatives on offer). Confirm Squad is enabled only when the squad is full and valid. Retry keeps the same squad; the Result screen also offers Change Squad.
2. Each selection card shows a full-body figure (a clearly labelled placeholder until the concept art is approved), the role, job title, a short description, MP, vision and every signature action of the role: plain-words description, risk, base chance of success, PC cost and what success and failure typically do. All numbers are computed from `options.json` and the mission; actions the mission does not offer are greyed out as "Not usable in this mission".
3. Tooltips (popovers for longer text) on every stat and term: PC, Public Order and each level, compliance, MP, vision, risk badges and chances, PC cost, phase names, turn, time, fog of war, adjacency, terrain, line of sight, operative rows and the selection screen. All tooltip text is in one data file, `data/glossary.json`, written in short plain words.
4. Each NPC on the board shows its compliance as a ring and a percentage. During Resolution the ring steps up as each result is shown, with a small "+N%" float.
5. A result pop-up for every filed directive during Resolution: portrait, operative and target, option title, chance used, a Success or Failure stamp (500 ms animation), and the changes to compliance, PC and Public Order. It moves on after about 1.8 seconds, or on click, Enter, Space or Escape. The Mission Log keeps the same entries. Animations are CSS only and respect reduced-motion settings.
6. New concept art (four operative tokens, four NPC tokens: Duty Clerk, resident group, organiser, guard; four full-body comic-style operatives; three contact sheets) in `grok-version/assets/concepts/`. Style: 1980s Eastern-bloc bureaucratic satire, charcoal, slate, olive and cream. Not used by the game until approved.

**Test mission m00 changes.** The pool holds all four roles (A1 Talker, B2 Scout, C3 Paper, D4 Enforcer); the player picks two and a Talker is required. "Cite internal security protocol 14-B" (Enforcer) and "File immediate departure log" (Paper) are allowed against the clerk in this mission so every role has something to do. Lethal force is not offered.

**Resolved decisions.**
- Resolution now produces one outcome record per directive (before and after values for compliance, PC and Public Order); the pop-ups and the log both read these records.
- Talker required in m00: a simulation of 1000 seeded games per pair showed that no squad without a Talker can win m00 within 3 turns. With a Talker the simple strategy wins about 70% (Talker + Scout) to 81% (Talker + Paper or Enforcer).
- Placeholder success chances and effects from Phase 0 are unchanged.

**Open questions.**
- Approve, change or reject the concept art; once approved, which images replace the board tokens and selection figures?
- Is 1.8 seconds per result card right (the request suggested about 1.5 seconds)?
- Should Talker stay required in m00, or should the mission be retuned so any pair can win?
- Should actions a mission does not offer stay listed (greyed) on the selection cards, or be hidden?
- Should squad size and required roles vary per mission in the campaign?

### Phase 1.1 - Approved art, props, opposition and a test mission with three routes (done)

**Scope.** Answers to the Phase 1 questions: the concept art is approved, the pop-up holds for 2 seconds, actions a mission does not offer stay greyed out, and the test mission is rebalanced so the operatives have more to do and there is more than one way to win. The props supplied in `assets/shared/props/` are used. Phase 1 was backed up to `compliance/grok-version-phase1-backup/` first.

**Art.** The approved operative tokens are used on the board, in the sidebar, in the result pop-ups, on the briefing and in the squad slots. The full-body figures replace the placeholder on the selection cards. The NPC tokens are used for the Duty Clerk, the resident group, the organiser and the guard. Web-sized copies are in `assets/tokens/` (256 px round cut-outs) and `assets/figures/` (540x960). The originals stay in `assets/concepts/`.

**Result pop-up.** Each card now holds for 2 seconds (still skippable with a click, Enter, Space or Escape). Cards also show the new effects: door unlocked, document taken, register amended, observation from a notice, and "Objective step" when a route is completed.

**Greyed actions.** Unchanged: actions a mission does not offer stay on the selection cards, greyed out as "Not usable in this mission". The cards now also list the actions any operative can take, and show which route each operative is key to or helps.

**Props.** The three zips were extracted in place (the zips are kept) next to the existing `block-1` folder: 4 sheets, 40 props, each with a name, description, image and a usage note. The source JSON has no game fields, so movement blocking, sight blocking, interaction kind, wall/floor layer and the default door state are inferred from the usage notes in `tools/build_props.py`, which writes the registry `data/props.json`. The 13 props the test mission uses are cut out as transparent sprites in `assets/props/`, with the 4 source JSON files kept unchanged in `assets/props/source/`. A mission places props by id. Blocking props work like walls. Doors are locked (block movement and sight), closed (open when walked through) or open. An interactable prop (door, cabinet, desk, radio, notice board) becomes a directive target when an operative stands next to it. Props can hold documents. An operative who takes a document carries it, and it counts as in hand for any operative standing next to the carrier.

**New mechanics.**
- Options can be for any role, can be covert (one risk step worse while a guard can see the operative), and can require a prop state, a held item, a key, a carried document, a flag or a removed target. Requirements are checked again at resolution; a directive that no longer applies is void and its PC is refunded.
- New effects: unlock a door, pick up a document, amend a document, set a mission flag, and put people on file by reading a notice.
- New options: Ask for the key (Talker), Amend the register (Paper), Force the door and Transmit an Administration Order (Enforcer), Pick the lock (Scout), and Search and Read notice (any operative).
- The opposition now acts each turn. The organiser lowers the clerk's compliance and stirs the residents (a chance of losing Public Order). The guard walks a beat and watches 3 squares. People go quiet at a compliance threshold or when removed. Losses are also checked after the Opposition turn.
- Win conditions can be combined: any of several routes, or all of several steps. Conditions can test flags, removed people, door states and carried documents. The result screen names the route that won.

**Test mission m00 (redesigned).**
- Small 11x8 office block: archive (filing cabinet with Register 9-C, records desk, locked back door), public hall (Duty Clerk at the counter, organiser, waiting residents), the Director's office (office radio, closed door), and a street with a duty roster on a public notice board, cones and a fence.
> **Superseded 6 Dec 2026:** this room is the Office Manager's office. The Director is never seen on a map. See Update 2, U2.2.
- 4 turns. Squad of 2, no required role.
- Routes, any one wins (shown on the briefing and in a sidebar card with ticked steps):
  - **Persuasion** (Talker): raise the Duty Clerk to 100%. Support from Paper, Enforcer or Scout makes it safer; the organiser works against it until quiet or removed.
  - **Documentation** (Paper): get through the locked archive back door (Scout picks the lock, Enforcer forces it, or the Talker asks the clerk for the key at 50%), take the register from the cabinet, and amend and stamp it at the records desk. Covert work near the guard is riskier unless the roster has been read or the guard observed.
  - **Pressure** (Enforcer): take the organiser into custody, then radio an Administration Order from the office. Fast, but costs PC and Public Order.
- Why 2 operatives: every pair gets a different set of routes, so the choice matters. With 3, any squad could take any route.

**Balance (simple scripted bot, 1000 seeded games per squad and route, better pick order kept).**

| Squad | Persuasion | Documentation | Pressure | Best |
|---|---|---|---|---|
| Talker + Scout | 58.7% | - | - | 58.7% |
| Talker + Paper | 72.5% | 46.4% | - | 72.5% |
| Talker + Enforcer | 72.5% (66.0% with custody) | - | 61.8% | 72.5% |
| Scout + Paper | - | 73.1% | - | 73.1% |
| Scout + Enforcer | - | - | 72.3% | 72.3% |
| Paper + Enforcer | - | 76.7% | 78.6% | 78.6% |

Wins average 2.5 to 4 turns. The Pressure route ends with the least PC and Public Order. Full output: `grok-version/design/sim-m00.txt`.

**Resolved decisions.**
- Art approved and wired in. Pop-up 2 seconds. Unoffered actions stay greyed.
- Talker no longer required in m00. The mission can be won three ways.
- Game fields for props are inferred, not taken from the prop sheets, and can be edited in one table.

**Open questions.**
- Talker + Scout is the weakest pair (about 59%, persuasion only). Should the Scout get a way into a second route?
- Documents pass by standing next to each other. Is an explicit hand-over action wanted?
- Should the guard do more than make covert work riskier (raise an alarm, cost Public Order)?
- Should the inferred prop fields (blocking, interaction) be added to the prop sheets' JSON in future?


---

## Phase 2 Design - Actions, Stats and the World Map (draft)

*This is a draft agreed in discussion on 3 Dec 2026 between the designer, Grok Bot and Board-game-designer. Nothing here is built yet. The events system is still to be discussed. The action list is expected to keep growing. Start small and add cards over time.*

### 2.1 Design goals
- Add depth through **actions, items, events and richer NPC stats** without losing the readable tabletop feel.
- Each specialist is defined by **which stat it attacks and which cost it pays**:
  - The Talker raises Compliance and pays in PC.
  - The Enforcer lowers Resolve and pays in Public Order and Alert.
  - Paper goes around Resolve with paperwork, and needs access or setup.
  - The Scout reveals stats and creates Leverage, multiplying the rest of the squad.
- These identities map onto the existing win routes: Persuasion, Pressure and Documentation.
- Stat effects are applied as **risk steps** (Low / Moderate / High), keeping the existing "one step better with support" rule.
- Some actions work only on the **world map** and some only at a **location**. A few work in both.

### 2.2 NPC stats
A few readable stats, tags and tokens rather than many numbers. Every stat needs a visible home on the board (a ring, pip or tag).

| Stat | Form | Purpose |
|---|---|---|
| **Compliance** | 0-100% | The persuasion win track (unchanged). |
| **Resolve** | Low / Medium / High | How hard the NPC resists Talk and Pressure. **Hidden** until revealed (see 2.4). |
| **Condition** | Fit / Hurt / Out | Physical state (see 2.3). Shared with operatives. |
| **Tags** | e.g. Union, Party, Influential, Hospitalised, Disappeared | Affiliation and influence. Tags change which actions work and how well. Influential NPCs push their neighbours during the Opposition phase. |
| **Leverage** | Discrete tokens | Secrets uncovered by the Scout or Paper and spent by the Talker or Enforcer, for example a big Compliance gain that ignores Resolve. |

**Site-level Alert track.** Suspicion is one Alert meter per location, not a number on every NPC. Covert, forged and harmful actions raise it. At a threshold the guard reacts or an alarm is raised.

### 2.3 Health (Condition)
- Condition is a three-step track: **Fit → Hurt → Out**. It applies to operatives and NPCs.
- **There is no attack action.** Harm only happens as a side effect:
  - a failed High-risk measure
  - a crowd surge
  - an accident event
  - Sanitation-style options
  - deliberate covert cards such as Poison (2.7)
- **Harm backfires** on purpose:
  - Affiliated NPCs who see it gain Resolve.
  - Alert rises and Public Order drops.
  - A hurt target cannot sign, so harming the wrong NPC can break your own route.
- Condition is separate from Resolve. **Resolve is will and Condition is body.** Intimidation lowers Resolve and never touches Condition.
- **Ways to remove an NPC, by cost:**

| Method | Effect | Cost |
|---|---|---|
| **Detain** | Clean removal, no harm | PC and Public Order |
| **Poison** | Delayed harm (2.7) | Low Public Order, but Alert and later consequences |
| **Sanitation** | Removal with no trace | Little Public Order, big world-map Heat, and a hidden *Disappeared* tag that can spawn events later |

- **Operatives:**
  - **Hurt** costs 1 MP or makes one action a risk step worse.
  - **Out** removes the operative from the mission, followed by several world-map days in hospital.
  - There is no healing on the tactical map. **Recover** happens on the world map.

### 2.4 Hidden Resolve
- An unknown NPC shows a **"?" pip**. Its directives show their risk as a **range** (e.g. "Low-High"), so the player knows they are gambling and the roll is never secretly unfair.
- Resolve can be revealed in four ways:
  - **Scout - Observe:** reveals the exact Resolve tier and the NPC's tags. Works at range, no adjacency needed.
  - **Paper - personnel file:** read at a cabinet, or as a world-map dossier.
  - **World map - Surveil Site:** deploy with every NPC at that site already revealed.
  - **Trial and error:** a failed Talk or Pressure gives a hint such as "seems unmoved" (Resolve is Medium or higher).
- Once revealed, Resolve **stays known** for recurring NPCs across the campaign.
- If simulation shows every squad needs a Scout, strengthen Paper's file read and make the trial-and-error hints more informative.

### 2.5 Actions as cards (the loadout)
Actions become **cards**. The collection is expected to keep growing, and these lists are a starting point only.

**Shared verbs.** Every operative has these printed on them, and they never take a card slot:
- **Move**
- **Observe**
- **Search**
- **Hand over**, an explicit document transfer that replaces the "adjacent = in hand" rule
- **Assist**, which turns the support bonus into an explicit action
- **Wait** (hold position)
- **Talk**, a weak shared persuasion that cannot push an NPC above 50%, so the Talker stays the specialist

NPCs use the same verbs. The organiser Talks the clerk down, and the guard Observes.

**Loadout, not a shuffled deck.** The player chooses cards at mission setup, and they sit face-up. Each operative brings:
- 2 **role default** cards, always included
- 1 **signature** card, for hired operatives
- 2-3 **extra slots** filled from the collection

The fixed number of slots is both the strategy and the cap on bloat. Only legal cards are highlighted. The turn rule stays the same: **one card per operative per Directive phase**. A squad-wide kit slot (radio set, lockpicks) may be added later.

**Use types:**
- **Reusable:** the defaults.
- **Exhaust:** flips after use, then recharges after N turns or stays spent for the mission. Used for the strong cards.
- **Single-use:** consumed when played and must be re-acquired. Examples: a stipend envelope, a forged permit, a tonic.

**Card anatomy:**

| Field | Content |
|---|---|
| Header | Name, a one-line bureaucratic flavour quote, and Role (a role, Any, or Signature with the operative's name) |
| Scope | Location / World / Both |
| Use | Reusable / Exhaust (recharge N) / Single-use |
| Cost | PC and/or a resource |
| Base risk | Low / Moderate / High |
| Target | Kinds of target, plus range (adjacent, line of sight, self, site, district) |
| Requires | Items, flags, a prop state, revealed Resolve, the operative's Condition |
| On success | Affects at most 2 stats |
| On failure | What goes wrong |
| Side effects | Alert, Public Order, Heat, Condition |
| Tags | Covert, Visible, Paperwork, Coercive, Harm (traits, guards and events react to these) |
| Upgrade | One-time upgrade, always with a trade-off |

Card text has one line of effect. Every new card should create a new choice, not be a better version of an existing card. The existing `options.json` already holds most of these fields. The new fields are scope, use, requires, tags, sideEffects and the new stat effects.

**Acquiring cards:**
- **Mission reward:** draft 1 card from 3, weighted toward the route the mission was won by.
- **World-map Requisition:** buy cards at Directorate offices for PC.
- **Contacts and locations:** some offer specific cards.
- **Hiring:** each hired operative brings their signature card.

**Brakes on power creep:**
- Slots grow only slowly (e.g. +1 slot at rank 2).
- New cards are sidegrades.
- Upgrades are one-time and include a trade-off.
- Operatives draw a **wage**.
- Owning many Coercive or Harm cards raises Directorate Heat through audit events.
- Every new card is added to `tools/simulate.mjs`. A card that appears in every winning loadout gets nerfed or made Exhaust.

### 2.6 Starter cards (location scope unless noted)

| Role | Card | Use | Effect |
|---|---|---|---|
| Talker | Present Directive | Reusable, Low | +Compliance |
| Talker | Offer Stipend | Exhaust, 1 PC | Large +Compliance |
| Talker | Reassure the Queue | Reusable | +Public Order, targets a group |
| Talker | Call in a Favour | Single-use, Both | Spend a contact: reveal Resolve or gain +Compliance |
| Paper | Countersign | Reusable | Assist+: the next Talker card ignores 1 Resolve step |
| Paper | Duplicate Forms | Reusable | +Compliance across the site |
| Paper | Amend the Register | Reusable | Needs a desk; sets a route flag |
| Paper | Forge Permit | Single-use, Covert | Creates an item |
| Enforcer | Visible Presence | Reusable, Visible | -Resolve on adjacent NPCs |
| Enforcer | Cite Protocol 14-B | Reusable | -Resolve on one target |
| Enforcer | Force the Door | Reusable, Visible | Opens a locked door |
| Enforcer | Protective Custody | Exhaust, 2 PC | Removes the target; -1 Public Order |
| Scout | Observe Closely | Reusable | Reveals Resolve and tags at range |
| Scout | Pick the Lock | Uses a lockpick | Opens a locked door quietly |
| Scout | Copy Document | Covert | Duplicates a document |
| Scout | Radio Report | Both | Shares vision with the squad / reveals the next district |
> **Superseded 6 Dec 2026:** the Enforcer card *Protective Custody* is renamed **Detain**. “Protective custody” appears in flavour only. See Update 2, U2.11. Detain is Exhaust with a 3-turn recharge (U2.12).

### 2.7 Poison (the deliberate exception)
- **Name:** a euphemism, for example *Administer Restorative Tonic* or *Canteen Requisition 7*.
- **Card:**
  - Enforcer, or a hired specialist's signature card.
  - Single-use, tagged Covert and Harm.
  - **Not sold at Requisition.** It only comes from rare rewards or one specific contact.
  - Limit one per squad.
- **Requires:** adjacency and access to a food or drink prop (tea trolley, canteen urn), or a Paper "health inspection" set up first.
- **Effect:** delayed. Nothing happens at the time, so there are no witnesses and no Resolve spike. After 1-2 turns the target becomes Hurt, then Out (Hospitalised).
  - Ideal for removing an organiser.
  - Poisoning the person who has to sign breaks your own route.
- **Detection:**
  - Each Opposition phase, a guard or watcher who saw the operative near the prop may raise Alert.
  - A collapse on site is a "Medical incident". It raises Alert and can spawn an Inquiry event.
- **Consequences:**
  - The target gets a **Hospitalised** tag (not Disappeared).
  - They may return in later missions with more Resolve and a grudge, or become a martyr, which raises district Unrest.
  - Heat rises at the end of the mission.
- **Net effect:** cheaper than Detain in Public Order, but costlier in future consequences. It is tempting, but it should never be the dominant choice.

### 2.8 Hired operatives
Operatives become **hireable character cards** with art, a backstory, a short stat block and their own signature action. Players collect them and build them up across missions.

**Stat block (7 lines):**

| Stat | Notes |
|---|---|
| Role | Sets the 2 default cards |
| MP | 3-5 |
| Vision | 3-5 |
| Toughness | Condition steps they can take: normally 2 (Hurt, Out), tough characters 3 |
| Slots | 2-3 extra card slots |
| Trait | One passive rule-bend |
| Signature card | Their own special action |
| Wage | PC per mission (the balancing stat) |

- Gaining a rank adds either +1 slot or a second trait, once only.
- There are no per-operative persuasion or skill numbers. The cards carry the differences.

**Example traits:**
- *Former Clerk:* Paper cards are one risk step better against clerks.
- *Known Face:* guards spot this operative from 1 extra square away.
- *Unflappable:* ignores the first Hurt in each mission.

**Example signature operatives** (names are placeholders):
> **Superseded 6 Dec 2026:** Vera Halloway, Inspector Bram Kessler and Lio Fennick are retired placeholders. The named hires are Dorian Halloway (*Carbon Copy*, *Smooth*), Matthias Kessler (*Home Visit*, *Long Standing*) and Livia Fennick (*Back Channels*, *Sensible Shoes*). The first Paper hire is Irena Solt. See Update 2, U2.4, U2.5 and U2.9.
- **Vera Halloway, retired typist (Paper).**
  - *Carbon Copy:* once per mission, repeat your last successful Paper card for free.
  - Trait: guards do not make her Covert actions riskier.
- **Inspector Bram Kessler (Enforcer).**
  - *Home Visit* (World): a named NPC in his district starts the next mission at -1 Resolve, and the district gains +Heat.
  - Trait: Visible Presence reaches 2 squares.
- **Lio Fennick, courier (Scout).**
  - *Back Channels* (Both): on the world map, ignore checkpoints and curfew for a day; at a location, pass one locked door per mission.
  - Trait: +1 world MP.

### 2.9 The world map and macro actions
The world map is a real board of districts and locations that operatives move across.

**A world turn:**
- **One world turn is one day** on the campaign clock.
- Each operative moves **2-3 district steps** and then plays **one macro action** where they end up.
- A squad travelling together moves as **one token**.
> **Superseded 6 Dec 2026:** tokens stack on the map; there is no squad token. See Update 2, U2.12.
- **A mission starts** when the required operatives are at the site together and someone plays **Deploy**. Getting the right pair to the right place in time is the strategic puzzle.
- **Travel costs time:**
  - A mission uses the rest of the day.
  - Checkpoints and curfews slow movement.
  - Some locations have opening hours.
- **Map size:** keep it small, about 6-10 locations, with trips of 1-2 days, so there is no dead travel time.

**Shared macro actions:**
- Travel
- Deploy
- Lie Low (lowers district Heat; costs a whole day)
- Recover (treats a Hurt operative)
- Meet Contact
- Gather Rumours (peek at the next event)

**Specialist macro cards (2 each to start):**

| Role | Card | Effect |
|---|---|---|
| Talker | Cultivate Contact | A district NPC starts the next mission friendly |
| Talker | Official Statement | +Public Order city-wide; costs PC |
| Paper | Pre-file Paperwork | Start a mission already holding a document |
| Paper | Audit Trail | Lowers Directorate Heat |
| Enforcer | Patrol District | Lowers Unrest there; +Heat |
| Enforcer | Requisition | Gain lockpicks, radio time and other resources |
| Scout | Surveil Site | Deploy with the map revealed and NPC stats known |
| Scout | Tap Line | Early warning of upcoming events |

### 2.10 World-map stats
There are four meters. Heat is pressure **from above** and Unrest is pressure **from below**, and the player is squeezed between the two. Control is slow, sticky progress. Political Capital remains the currency carried between missions.

| Stat | Scope | Scale | Meaning |
|---|---|---|---|
| **Directorate Heat** | City | 0-10. Bands: 4 Watched, 7 Under Review, 10 Recall / forced Inquiry mission | How closely superiors are watching |
| **Campaign clock** | City | Days against a chapter quota (e.g. "5 notices acknowledged by Day 12") | Stops players from preparing forever |
| **Unrest** | District | 0-5 (mirrors Public Order) | How agitated the public is |
| **Control** | District | Hostile / Neutral / Cooperative / Compliant | How much of the district already works for you |
> **Superseded 6 Dec 2026:** Heat bands are Quiet 0–3, Watched 4–7, Scrutinised 8–9 (display name: **Referred**), Inquiry 10. See Update 2, U2.7.

Every change is ±1 per source, and each meter has at most 3-4 sources.

**The economy loop:** Control produces daily **PC income**, and Heat taxes it through higher Requisition prices and a smaller Directorate stipend.

**Interactions:**
- At Cooperative or above, Unrest drops by 1 each day. At Hostile it cannot drop.
- Unrest 4+ at the end of the day costs 1 Control.
- Unrest 5 spreads +1 to one adjacent district.
- Any district at Unrest 5 adds +1 Heat per day (max +1 per day in total).
- A district reaching Compliant adds a one-off +1 Heat, because success raises expectations.

**Into a mission:**
- **Starting Public Order = 5 - district Unrest**, with a minimum of 1.
- At Cooperative or above, NPCs start at +10 Compliance, or there is one fewer opposition actor.
- At Hostile, there is an extra watcher.

**Out of a mission:**
- **Unrest:**
  - Public Order finishing 2 or more below its start gives Unrest +1.
  - Public Order finishing at 2 or below gives another +1.
  - Public Order finishing above its start gives Unrest -1.
- **Heat:** high Alert at the end, any Harm card, any Sanitation option, or a failed mission each add +1.
- **Control:** a win gives Control +1, with a twist by route:
  - Persuasion also gives Unrest -1.
  - Documentation has no side effect.
  - Pressure also gives Unrest +1.
- The result screen previews every meter change with its reason, for example "Unrest +1 because Public Order fell to Tense".

**Display:** meters live on the map itself: a heat colour for each district's Unrest and a flag for Control, not a table.
> **Superseded 6 Dec 2026:** District Control appears in a popover, not as a flag on the map. See Update 2, U2.11.

**Pitfalls to check in simulation:**
- Death spirals. The brakes are Control decay, the Unrest drop from Persuasion wins, and event warnings.
- Turtling with Lie Low.
- A late-game snowball at high Control.
- Too many inputs to any one meter.

### 2.11 Events (to be discussed next)
> Superseded (6 Dec 2026): see Current Rules Summary, CRS.1, and Phase 2b.
These are hooks only. The details are still open.
- **Threshold events** are big, guaranteed and telegraphed, with **one day of warning**. Examples:
  - Heat 7 → Audit
  - Heat 10 → Inquiry / Recall
  - Unrest 5 → a protest that blocks routes, plus an adjacent curfew
- **A daily event card** is drawn from a city deck that the meters **seed**:
  - Each Heat band adds Inspection or Recall cards.
  - Each district at Unrest 3 or more adds its own Protest or Sabotage card.
- **Gather Rumours** and **Tap Line** let you peek at the top card.
- The deck includes **good events** too, such as a defector or a budget windfall.
- **Disappeared** and **Hospitalised** tags can spawn later events.

### 2.12 Open questions
- Modifier cards: wanted later. Their form is to be decided after actions.
- Items: what counts as an item versus a single-use card, and the carrying limits.
- The full event list and how events play out in a location versus on the world map.
- The world-map layout, the district list and the first chapter's quota.
- How hiring works (where, how much, the roster size) and the art and backstory for the first hireable operatives.
- How the special classes (Auditor, Sanitation Specialist, Liaison, Archivist) fit in. Proposal: each becomes a hireable operative whose trait breaks exactly one rule.

---

## Phase 2b Design - Events (draft)

*This is a draft agreed in discussion on 3-6 Dec 2026 between the designer, Grok Bot and Board-game-designer. Nothing here is built yet. It expands the hooks in 2.11; that section is left as written. Items and modifier cards remain open (see 2.12 and 2b.12).*

### 2b.1 Design goals
- Events make the campaign a story of the player's own actions, not a random weather table.
- The campaign is a **mix**: written chapters carry the story events, and shuffled decks cover everything else.
- Keep the readable tabletop feel. Show the deck's **tier mix**, never the card order, and keep effects to one line.
- Severity is a **property of each card**, not a separate deck per tier. Crisis events are never in a deck.
- A location event may **never close the last open win route**.

### 2b.2 Campaign structure
- The campaign is organised as **authored chapters**. Each chapter has a quota and a clock (2.10), a set of missions, and the 1-3 scripted events that belong to those missions.
- **Shuffled decks** run underneath the chapters: a city deck on the world map, and a location deck at each site. These supply the daily and in-mission events that are not part of the written story.
- **Reshuffle each chapter.** Consequence cards stay in the deck when it is rebuilt, so earlier choices still follow the player. Other cards are freshly seeded from the current meters, contacts and hired operatives.

### 2b.3 Three layers
Events come from three layers, not one pile.

**Mission script (fixed, 1-3 events).** These tell the story, for example "the Director returns at turn 3". Most are **announced in the briefing** as a known schedule, so the player can plan around them. One may stay secret as a twist. To keep replays fresh, each scripted event has **two variants**. Scripted events may be Minor, Major or Crisis.

**Location deck (shuffled, 6-8 cards).** Built from the **site type**, so a Records Office deck differs from a Housing Block deck. It is drawn during the Opposition phase, **revealed immediately, and takes effect at the start of the next turn**. In a short mission, surprise effects that land instantly feel unfair; one turn of warning makes them tactical. Include **2-3 blank cards** such as "Nothing happens. Tea is served.", so every draw has tension without overload. Each Alert band shuffles in an escalation card, such as *Guard Reinforced* or *Doors Locked*.

**City deck (shuffled, one draw per world day).** Seeded by Heat and Unrest, as drafted in 2.10 and 2.11. This is the campaign's weather: inspections, petitions, windfalls and the consequences of earlier missions.

### 2b.4 Severity
Minor and Major share a deck. Crisis is threshold-only.

| Tier | How it arrives | Weight / rule |
|---|---|---|
| **Minor** | Drawn from the city or location deck | About **70%** of the shared deck at the start of a chapter |
| **Major** | Drawn from the same deck, or flipped from a Minor card that was not dealt with | About **30%** at the start. Meters shuffle in more Major cards as Heat and Unrest rise |
| **Crisis** | Threshold only, never drawn. Telegraphed **one day ahead**. It is earned, not luck | Examples: Heat 7 → Audit; Heat 10 → Committee of Inquiry; Unrest 5 → General Strike and an adjacent curfew |

**Double-sided escalation cards.** The front is Minor. If the card is not dealt with by its deadline, flip it to its Major back. Severity is then something the player **lets happen**, which is more interesting than a weighted roll, and it reads well on a real table.

### 2b.5 Choices
- **Minor** events just happen. They have no choice, or only a small optional payment that does not change the outcome's shape (for example paying 1 PC "for morale").
- **Major** events make the player **pick between two costs**. Every Major card also has at least one **counter** (a card tag such as Paperwork or Covert, or a named action such as Audit Trail or Official Statement).
- **Crisis** events make the player **pick between bad options**. There is no clean way out, only a choice of damage.

### 2b.6 Card anatomy

| Field | Content |
|---|---|
| Header | Name, a one-line bureaucratic flavour quote, tier (Minor, Major or Crisis), scope (City, District or Location), and tags (Inspection, Protest, Supply, Personnel, Windfall, Personal) |
| Trigger | Draw, Threshold, Scripted (by turn or flag), or Consequence (added by a player action) |
| Target | A district, an NPC kind, an operative, or the whole squad |
| Warning | The telegraph text and how long ahead it comes. **Required for Major and Crisis** |
| Effect | What happens immediately and what persists. One line on the card; detail lives in the tooltip |
| Duration | Instant, N days or turns, or Until resolved |
| Choice | None on most Minors. Two costs on a Major. A choice between bad options on a Crisis |
| Counter | What cancels or softens it. Required on every Major card |
| Escalation | The back side, with its deadline |
| Resolution | What the player gets for dealing with it |

### 2b.7 How the player shapes the deck
The deck becomes the story of the campaign.

**Meters seed it.** As already drafted:
- Each Heat band adds Inspection or Recall cards to the city deck.
- Each district at Unrest 3 or more adds its own Protest or Sabotage card.
- Each Alert band adds an escalation card to the current location deck.

**Consequence cards** are added by player actions. The past comes back as cards:
- Sanitation adds *Missing Persons Inquiry*.
- Poison adds *Ward Sister Has Questions*.
- Detain adds *Family Petition*.

**Contacts add good cards.** Cultivate Contact adds *Informant's Tip*. A Paper success can add *Commendation*.

**Manipulation:**
- **Gather Rumours** and **Tap Line** peek at the top card of the city deck.
- Paper can **Misfile**: after a peek, put the top card on the bottom, at a PC cost.
- **Audit Trail** can remove one Consequence card for good.

**Visibility.** Show the deck's tier mix at all times, for example **"Deck: 9 Minor / 4 Major"**. Never show the card order. Players should be able to reason about what is coming without being told the next card.

### 2b.8 Personal events
Each hired operative adds **1-2 personal event cards** when hired, drawn from their backstory. That is where their art and character pay off. Examples:
- **An Old Debt:** the operative is owed, or owes, someone in a district. Either pay PC to settle it, or lose the operative for a day while they "attend to a private matter".
> **Superseded 6 Dec 2026:** this generic event is retitled **A Favour Outstanding**. Kessler's personal card *Old Debts* is a different card and is unchanged. See Update 2, U2.6.
- **A Sister in the Union:** if a Union-tagged NPC in that operative's district is detained, pressured or harmed, Unrest rises there, or the operative refuses the action.

Personal cards use the same anatomy as other events (usually tagged Personal). They go into the city deck, and they stay across chapter reshuffles for as long as that operative remains on the roster.

### 2b.9 Ties to Phase 2 stats
Events read and write the meters already defined in 2.2, 2.3 and 2.10. They do not add new tracks.

| Stat | How events use it |
|---|---|
| **Directorate Heat** (0-10) | Seeds Inspection and Recall cards as the bands are crossed (4 Watched, 7 Under Review, 10 Recall). Heat 7 triggers a telegraphed Audit. Heat 10 triggers *Committee of Inquiry*. Some events raise Heat further if they are ignored or handled badly (for example refusing to Lie Low during an inspection). |
| **Unrest** (0-5, per district) | Districts at Unrest 3 or more seed Protest or Sabotage cards. Unrest 5 triggers *General Strike* in that district and a curfew in an adjacent one. Petitions and personal Union events can raise it; good events and successful counters can lower it. |
| **Control** | *Surprise Inspection* arrives in the highest-Control district (success attracts attention). Hostile districts make some good events less likely to help there. |
| **Campaign clock** | One city-deck draw per world day. Crisis warnings spend a day of that clock. A Crisis may also raise the chapter quota. |
| **Alert** (site meter) | Each Alert band shuffles an escalation card into the location deck (*Guard Reinforced*, *Doors Locked*). Covert, forged and harmful actions raise Alert, which then makes the location deck harsher. |
| **Resolve** | Events rarely rewrite Resolve directly. They change the situation around it: a clerk leaves the desk, a watcher is added, a door is locked, an Influential NPC is tagged or removed. Revealed Resolve stays known (2.4). |
| **Condition** | Accident and crowd events can move Condition (Fit / Hurt / Out), as already allowed in 2.3. *Hospitalised* and *Disappeared* tags can spawn later city-deck cards. There is still no attack action; harm remains a side effect. |
> **Superseded 6 Dec 2026:** Heat bands are Quiet 0–3, Watched 4–7, Scrutinised 8–9 (display: **Referred**), Inquiry 10. Threshold events formerly tied to Heat 7 now attach to Scrutinised at Heat 8. See Update 2, U2.7.

Public Order and Political Capital are costs and payments on the cards, not event tracks of their own. Starting Public Order still comes from district Unrest (2.10).

### 2b.10 Example events

*Minor:*
- **Tea Ration Revised** (City): every operative has -1 world MP today, unless you pay 1 PC "for morale".
- **Typewriter Ribbon Shortage** (Location): Paper cards cost +1 PC this mission. Countered by Requisition. Escalates to *Stationery Embargo*: no Forge or Duplicate cards for 2 days.
- **Queue Discipline Improves** (good, District): Unrest -1. "Residents now wait in silence."
- **The Clerk Takes Lunch** (Location): the clerk leaves the desk for 1 turn. You can't talk to them, but the desk and cabinet are unwatched.

*Major:*
- **Surprise Inspection, Sector 4** (City, 1-day warning): an Inspector arrives in your highest-Control district. Operatives there must Lie Low or Heat rises by 1, and any mission there gets an extra watcher. Countered by Audit Trail.
> **Superseded 6 Dec 2026:** titles take the district, never “Sector 4”. Example: *Surprise Inspection, Civic Centre* (or the highest-Control district). See Update 2, U2.3.
- **Petition Circulates** (District, the escalated back of *Murmurs in the Bread Line*): Unrest +1 per day until a Talker makes an Official Statement there, or an Enforcer confiscates it (which also adds +1 Heat).
- **Defector in the Ministry Canteen** (good): either take a Leverage token now, or get a free operative for 1 mission (+1 Heat if discovered).
- **Shift Change** (Location, scripted or known): the guard patrol doubles for 1 turn and every door relocks.

*Crisis:*
- **Committee of Inquiry** (Heat 10): either suspend one operative for 3 days or lose 5 PC, and the quota rises by 1 either way. "The Committee thanks you for your continued cooperation."
- **General Strike, District 3** (Unrest 5): the district is blocked and adjacent districts get a curfew, until a Persuasion-route mission there succeeds.
> **Superseded 6 Dec 2026:** titles take the district, never “District 3”. Example: *General Strike, Dockside* (in-world print: *Unscheduled Rest Period, {District}*). See Update 2, U2.3.

These are a starting set only. The list is expected to grow with the action cards.

### 2b.11 Guardrails
- **Punishment-only decks.** Keep about **a quarter** of the cards good or neutral.
- **Too many live effects.** Cap active effects at **2 for the city plus 1 per mission**. When a new one comes in, the oldest Minor drops out.
- **Randomness breaking short missions.** Keep the location deck small, delayed by a turn, and padded with blanks.
- **Text walls.** One-line effects. Put detail in the tooltip.
- **Escalation feeding a death spiral.** Flipped Major cards plus high Unrest can cascade. Run it through simulation and keep counters affordable.
- **Stale scripts.** Use variants, and keep secret twists rare.
- **Invisible weights.** Show the tier mix, never the order.
- **Hard rule:** a location event may never close the last open win route.

### 2b.12 Open questions
- **Items** and **modifier cards** are still open, as in 2.12. Their form is to be decided after this events draft.
- The full event list, beyond the examples in 2b.10, and the exact number of cards seeded by each Heat and Unrest band.
- The world-map layout, the district list and the first chapter's quota, which the scripts will hook into.
- How hiring presents an operative's personal events (shown at hire, or only once they enter the deck).


---

## Current Rules Summary (supersedes earlier sections where they differ)

*Added 2026-12-06 after a full read-through of this document. The document is append-only, so nothing above this heading has been edited. Where an earlier section disagrees with Phase 2 (sections 2.1-2.12) or Phase 2b (2b.1-2b.12), **this summary wins**. Where Phase 2 and Phase 2b are silent, the earlier text still stands. Nothing here is built yet unless it says "built".*

**Labels used below.**
- **Decided** - agreed with the designer, or already built and tested (Phases 0 to 1.1).
- **Proposed** - a default added in this review to remove a conflict or fill a gap so a builder has a number. Needs the designer's confirmation. Every number marked Proposed is a placeholder for tuning, like the 85/65/45 chances in Phase 0.
- **Open** - a decision nobody has made yet. It is listed again in "Open items" at the end of this summary.

Design sections are written "Design 2.5" and build phases "Phase 2.2", so the two numbering schemes are not confused.

### CRS.1 What this summary replaces

| Earlier text | Status now | What applies instead |
|---|---|---|
| Title block: "Three.js + Bootstrap"; section 8 "Board Interaction (Three.js + HTML overlay)" | Superseded (Phase 0 already said so) | Bootstrap 5.3.3 and vanilla ES modules. The board is a CSS grid over a map image. No Three.js. **Decided** |
| Section 1, Turn Structure: "exactly three phases" and "4 movement points" | Updated | See CRS.2 and CRS.4. A turn is Movement, Directive, Resolution, then Opposition. MP is a per-operative stat. **Decided** |
| Section 1 and 7: a document held by a carrier counts as "in hand" for anyone adjacent | Superseded by Design 2.5 | The explicit **Hand over** action transfers a document. Adjacency still lets operatives "brief" each other (section 7). **Decided** |
| Section 2: four fixed operatives with fixed starting items and "Signature options" | Reframed | The four roles are the role defaults and the standard (unnamed) roster. Their signature options become cards (CRS.5). Hired named operatives are added by Design 2.8. **Decided** |
| Section 2, Integration Notes: "a standard mission fields exactly four operatives" | Superseded | Squad size is set per mission (`squad.size`, Phase 1). m00 uses 2. **Decided** |
| Section 2, Special Operative Classes (Auditor, Sanitation Specialist, Liaison, Archivist) | Still open | Proposal in Design 2.12: each becomes a hireable operative whose trait breaks exactly one rule. Not yet confirmed. **Open** |
| Section 3, menu "2-5 options" and "risk is fixed per option" | Updated | See CRS.5 and CRS.6. |
| Section 3, "Violence Inside the Same System": workplace incident, lethal compliance authorisation | Superseded by Design 2.3 | There is no attack action. Harm is a side effect only. Removal methods are Detain, Poison and Sanitation. See CRS.7. **Decided** |
| Section 4, "Three interlocking meters" (PC, Public Order, Compliance) | Superseded | The full list of stats is in CRS.3. |
| Section 4, Public Order as four states (Calm, Elevated Tension, Visible Disturbance, External Intervention) | Superseded by the built 0-5 track | See CRS.6. **Decided** (built in m00) |
| Section 4, "Compliance (per location)" | Superseded | Compliance is **per NPC** (Phase 1, built). A location objective states which NPCs and what threshold it needs. See CRS.3. **Decided** |
| Section 5, mission template | Extended | See CRS.10 for the new fields. |
| Section 6, "no hidden rolls", NPC priority tables | Extended | Rolls stay open. Resolve is hidden state. See CRS.8. |
| Section 7, "the player can see the whole board" | Superseded | The player sees only fog-of-war squares, as built in Phase 0. **Decided** |
| Section 9, Map Scales (Later Phase) | Superseded by Design 2.9 | The world map is a real board played in days. See CRS.9. **Decided** |
| Footer: "sections 9 (Win/loss & campaign framing) and 10 (Asset list) remain to be written" | Stale | Campaign framing now lives in Design 2b.2 and 2.10. Campaign win and loss, and the asset list, are still **Open**. |
| Design 2.11 "Events (to be discussed next)" | Superseded by Phase 2b | Design 2b says 2.11 is "left as written". Read 2b instead. |
| Design 2.12 and 2b.12 open questions | Merged | See "Open items" at the end of this summary. |
| Build Phases, Phase 1 heading "concept art awaiting approval" | Stale | The art was approved in Phase 1.1. |

### CRS.2 The turn (current)

**Tactical turn (inside a mission).** Decided unless marked.
1. **Movement.** Each operative has MP from their stat block (3-5; the four standard operatives keep 4). Costs are unchanged: 1 per square, 2 for difficult terrain, 1 for a door or document pick-up. **Hurt** (Design 2.3) costs 1 MP or makes one action a risk step worse. **Open:** pick one. Recommended: -1 MP, because it is simpler to read.
2. **Directive.** Each operative plays **one card** (or a shared verb, or Pass). All choices are locked before resolution.
3. **Resolution.** Player order, or the default order Talker, Paper, Enforcer, Scout.
4. **Opposition.** NPCs act in the section 6 order (Organisers, Crowds, Officials, Timers). **Proposed** extra steps after the NPCs: (a) check each site's Alert thresholds and apply any reaction; (b) draw one card from the location deck, reveal it, and apply it at the start of the next turn (Design 2b.3); (c) check win and lose conditions again (Phase 1.1 already checks after Opposition).

**World turn (between missions).** One world turn is **one day** (Design 2.9). Each operative or squad token moves 2-3 district steps, then plays **one macro action**. It does not use the Movement, Directive and Resolution phases. **Deploy** starts a mission and uses the rest of the day. World MP is separate from tactical MP. **Proposed:** world MP is 2 for everyone, +1 from a trait or rank (so "Lio: +1 world MP" gives 3).
> **Superseded 6 Dec 2026:** the example is “FEN: +1 world MP” (Livia Fennick, trait *Sensible Shoes*). Tokens stack on the map; there is no squad token. See Update 2, U2.4 and U2.12.

### CRS.3 Stats: one list

| Stat | Scope | Scale | Status | Notes |
|---|---|---|---|---|
| **Political Capital (PC)** | Mission (and campaign wallet, see below) | 0-20 in m00, start 12 | Built | 0 ends the mission in failure. |
| **Public Order** | Mission | 0-5 (CRS.6) | Built | A cost and a payment on cards. Not an event track. |
| **Compliance** | NPC | 0-100% | Built | The persuasion win track. |
| **Resolve** | NPC | Low / Medium / High, hidden until Observed | Decided | Design 2.4. Shown as a "?" pip, and risk as a range. |
| **Condition** | NPC and operative | Fit / Hurt / Out | Decided | Design 2.3. No attack action. |
| **Tags** | NPC | e.g. Union, Party, Influential, Hospitalised, Disappeared | Decided | Design 2.2. Also used by events. |
| **Leverage** | NPC | Tokens | Decided | Scout or Paper creates; Talker or Enforcer spends. **Open:** the size of the effect ("a big Compliance gain"). Proposed: +30% Compliance and ignores Resolve once. |
| **Alert** | Site (location) | Track, bands (CRS.7) | Decided in outline, numbers **Proposed** | Not per NPC. |
| **Directorate Heat** | City | 0-10 | Decided | Bands: 4 Watched, 7 Under Review, 10 Recall. |
| **Campaign clock** | City | Days against a chapter quota | Decided | e.g. "5 notices acknowledged by Day 12". |
| **Unrest** | District | 0-5 | Decided | Pressure from below. |
| **Control** | District | Hostile / Neutral / Cooperative / Compliant | Decided | Slow, sticky progress. |
| **Wage** | Hired operative | PC per mission | Decided in outline | Amount **Open**. |
> **Superseded 6 Dec 2026:** Heat bands are Quiet 0–3, Watched 4–7, Scrutinised 8–9 (display: **Referred**), Inquiry 10 (Update 2, U2.7). Wage amounts have first-pass playtest values in U2.14 (not final).

**PC across missions.** Design 2.10 says Control produces PC income and Heat taxes it, and hired operatives have a PC wage, but section 5 says the mission starts with a fixed PC (normally 12). **Proposed:** the campaign keeps a PC wallet. A mission header sets how much PC the squad brings (m00: 12, cap 20). Wages are paid from the wallet when the squad deploys. Unspent mission PC returns to the wallet at the debrief. **Open:** confirm, because it decides whether PC is a mission resource or a campaign resource.

### CRS.4 Operatives (current)

- **Standard operatives** (Talker, Paper, Enforcer, Scout) keep the section 2 roles, starting items and the unique effects described there. They have MP 4, Vision as built, 2 default cards and 2 extra slots, and (**Proposed**) Toughness 2. No trait or signature card.
- **Hired operatives** (Design 2.8) have the 7-line stat block: Role, MP (3-5), Vision (3-5), Toughness (2, or 3 for tough characters), Slots (2-3), Trait, Signature card and Wage. They add art and a backstory. Rank adds +1 slot or a second trait, once only.
- **Loadout** (Design 2.5): 2 role-default cards, 1 signature card (hired only) and 2-3 extra slots. Chosen at setup, face-up. Cards are Reusable, Exhaust (recharge N turns, **Proposed** N = 3, or spent for the mission) or Single-use.
- **Role defaults.** Design 2.5 says each role has 2 default cards but never names them. **Proposed:** Talker: Present Directive and Reassure the Queue. Paper: Countersign and Duplicate Forms. Enforcer: Visible Presence and Cite Protocol 14-B. Scout: Observe Closely and Copy Document.
- **Section 2 signature options become cards** as follows. Present Protocol 9-C directive is Present Directive. Offer expedited relocation stipend is Offer Stipend. Supply and countersign directive is Countersign. Duplicate forms is Duplicate Forms. Alter advance paperwork is Amend the Register. Cite internal security protocol 14-B is Cite Protocol 14-B. Authorise protective custody is Protective Custody. Maintain visible presence is Visible Presence. Observe and note positions is Observe Closely. Quiet entry is Pick the Lock. Copy or photograph document is Copy Document. Radio short status report is Radio Report. **No starter card yet:** Request voluntary compliance, Cite ministerial guidance, File immediate departure log, Stage documented workplace incident, Request lethal compliance authorisation. The first three are collection candidates; the last two are retired by CRS.7 unless the designer says otherwise.
> **Superseded 6 Dec 2026:** “Authorise protective custody” becomes the card **Detain**. “Protective custody” appears in flavour only. See Update 2, U2.11.
- **Shared verbs** (Design 2.5): Move, Observe, Search, Hand over, Assist, Wait, Talk (cannot push Compliance above 50%). They never take a card slot. **Open:** whether using a shared verb uses the operative's one action for the turn. In the built game, Search and Read notice already use the one Directive. **Proposed:** yes, they do; Move is the exception because it is the Movement phase. Also **Open:** how the shared Observe differs from the Scout's Observe Closely. **Proposed:** shared Observe clears fog and shows tags on adjacent or visible NPCs; Observe Closely reveals Resolve at range.
- **Items versus single-use cards** is **Open** (Design 2.12). Until decided: documents, keys, lockpicks and radios stay items as built in Phase 1.1, and single-use cards are cards.

### CRS.5 Directive menu, risk and cards

- The menu is the operative's loadout cards that pass the section 3 gates (role, item, information, meter), plus these new gates: the operative's Condition, the card's Exhaust state, and revealed Resolve where a card needs it. Illegal cards stay visible and greyed, with the reason (Phase 1.1 behaviour).
- Section 3 limited menus to 2-5 options. A loadout is up to 6 cards plus 7 shared verbs. **Proposed:** show the cards first and put the shared verbs in one "Basic actions" group, so the top level stays at 6 or fewer.
- Risk is the card's printed base (Low, Moderate, High) and is shown as a range while Resolve is hidden (Design 2.4). It is then moved by **risk steps**. Better: a supporting factor (as in section 3), a Scout reveal, Countersign. Worse: Resolve above the card's expectation, covert action under a guard's eye (Phase 1.1), a Hurt operative. **Proposed:** the net change is capped at 2 steps either way, and chances stay at the Phase 0 placeholders (Low 85%, Moderate 65%, High 45%). **Open:** the exact table of Resolve tier to steps for Talk and for Pressure cards.
- A card affects at most 2 stats on success. Every card needs a one-line effect.

### CRS.6 Public Order (resolves the section 4 conflict)

Public Order is a **0-5 track**, as built in m00: 5 Secure, 4 Stable, 3 Tense, 2 Unrest, 1 Critical, 0 Collapse. m00 starts at 4. Falling to 2 or below triggers the disturbance penalty (3 PC, from m00 `disturbance`). Collapse is a loss. Section 4's four named states map roughly as: Calm is 5-4, Elevated Tension is 3, Visible Disturbance is 2-1, External Intervention is 0.

Two problems follow, both **Open**:
1. **Name clash.** Level 2 is called "Unrest", the same word as the district Unrest meter. **Proposed:** rename level 2 to "Disturbed" in the mission data. The district meter keeps the name Unrest.
2. **Start value.** Design 2.10 sets starting Public Order to 5 minus district Unrest, minimum 1. At district Unrest 3 or more that is 2 or below, which means the disturbance penalty could fire before turn 1. **Proposed:** the starting level is never below 3, and the penalty only fires when Public Order falls to 2 or below during the mission.

### CRS.7 Alert, harm and removal

**Alert** (per site; all numbers **Proposed** placeholders). A 0-5 track starting at 0 (or at the mission's value). Bands: 0-1 Quiet, 2-3 Watchful, 4-5 Alarm. Each band entered shuffles one escalation card into the location deck (Design 2b.7). In Watchful the nearest guard or watcher reacts (moves to investigate). In Alarm a guard raises the alarm: Public Order -1 and the Opposition gains one actor. Sources: a covert action seen by a watcher +1; a forged document used +1; any Harm card +1; a Medical incident +1. Alert does not fall inside a mission. The end-of-mission "high Alert" rule in Design 2.10 means Alert 4 or more.

**Harm and removal** (Design 2.3 and 2.7, which override section 3). There is no attack action. Ways to remove an NPC: Detain (clean, costs PC and Public Order), Poison (delayed, Enforcer or signature card, single-use, one per squad) and Sanitation (no trace, big Heat, hidden Disappeared tag). Section 2's Sanitation Specialist becomes the hireable operative who owns the Sanitation cards (**Proposed**, see Design 2.12). The old "Stage documented workplace incident" and "Request lethal compliance authorisation" lines are retired as player cards; a workplace incident can still happen as the failure result of a High-risk measure. **Open:** confirm that is what the designer wants.

### CRS.8 Opposition and information (extended)

- NPCs use the same shared verbs (Design 2.5): the organiser Talks, the guard Observes. Their priority tables in section 6 are unchanged and still limited to three lines. Add one line where it applies: **Influential NPCs push their neighbours' Compliance or Resolve one step in the Opposition phase** (Design 2.2).
- "No hidden rolls" still holds: every roll is open. What is hidden is **Resolve** (state), not the dice.
- Fog of war applies to the player (Phase 0), so Resolve, tags and NPC positions stay hidden until observed, read or reported. Revealed Resolve stays known across the campaign (Design 2.4).
- External Regime Security (section 6) still appears at Public Order 0 or PC 0. There is also a city-level consequence at Heat 10 (CRS.9).
> **Superseded 6 Dec 2026:** player-facing name: Regional Security Office (“the Cleanup Detail”). See Update 2, U2.2.

### CRS.9 The world map and the city meters

Design 2.9 and 2.10 stand as written. Points that need numbers or reconciling:

- **Map size:** 6-10 locations, trips of 1-2 days. **Decided.** Section 9's deferral and its rules (Area Map has no Directive menus; the same three-phase structure at both scales; view change costs nothing) are superseded by Design 2.9.
- **Heat** has bands at 4, 7 and 10, but only those. **Proposed** effects (placeholders): 0-3 nothing extra. 4-6 Watched: one Inspection card seeded in the city deck. 7-9 Under Review: a telegraphed Audit crisis fires when 7 is first reached, and Requisition costs +1 PC. 10 Recall: *Committee of Inquiry* (suspend one operative for 3 days or lose 5 PC; the chapter quota rises by 1). Heat falls by 1 for each day spent on Lie Low in the affected district, and by 1 for an Audit Trail. No natural decay.
> **Superseded 6 Dec 2026:** current bands are Quiet 0–3, Watched 4–7, Scrutinised 8–9 (display: **Referred**), Inquiry 10, with the daily guard rule in Update 2, U2.7. Band effects in Update 1 are remapped there.
- **Conflict.** Design 2.10 calls Heat 10 "Recall / forced Inquiry mission". Design 2b.4 and 2b.10 make it the *Committee of Inquiry* crisis with a choice of costs and no mission. **Proposed:** use 2b. **Open:** does the designer also want a forced Inquiry mission?
- **Conflict.** Design 2.10 says each meter has at most 3-4 sources. Heat has about a dozen: high Alert, Harm card, Sanitation, failed mission, Unrest 5 in any district, a district reaching Compliant, Patrol District, Home Visit, confiscating a petition, a discovered defector, ignoring an inspection, and Coercive-card audit events (Design 2.5). **Open:** merge some, or accept more sources for Heat.
- **Control and PC income** (placeholders, **Proposed**): Neutral 0, Cooperative +1 PC per day, Compliant +2 per day. Heat 7 or more reduces the Directorate stipend by 1. Neutral districts do not change Unrest by themselves.
- **Hurt and Out:** Out means a hospital stay of 3 world days (**Proposed**). Recover on the world map treats a Hurt operative.
- **Starting Public Order from Unrest** is corrected in CRS.6.

### CRS.10 Events and the mission template

Design 2b stands as written (mix of authored chapters and shuffled decks, three layers, Minor and Major in one deck with Crisis threshold-only, choices by tier, consequence and personal cards, the guardrails). Additions and clarifications:

- **Mission template additions** (section 5): district, chapter, site type (selects the location deck), starting Alert, the 1-3 scripted events with their two variants and whether each is announced in the briefing, and the reward draft (1 card from 3). **Starting Public Order** is derived from district Unrest in campaign play and written in the header only for stand-alone missions.
- **Debrief** (section 5, Debrief & Carry-Forward) also records: wage paid, Condition and hospital days, Unrest, Heat and Control changes with reasons (Design 2.10), consequence cards added, and the reward card.
- **Location deck mix.** A 6-8 card deck with 2-3 blank cards. **Proposed:** blank cards count as neutral toward the "about a quarter good or neutral" guardrail, and the 70/30 Minor/Major split applies to the non-blank cards. Escalation cards added by Alert bands are extra to the 6-8.
- **Escalation deadline.** A double-sided card flips to its Major side if not dealt with by its deadline. **Open:** the standard deadline. Proposed: 2 world days on the city deck, 2 turns on the location deck.
- **City deck size and refill** are **Open** (no number is given). Proposed: draw one per day from a deck of about 12 and reshuffle each chapter, as in 2b.2.
- **Campaign win and loss, chapter count and the first chapter's quota** are **Open**.
> **Superseded 6 Dec 2026:** campaign end states are **Commended**, **Reassigned** and **Retired** (Update 2, U2.8). Quota numbers may remain open.

### CRS.11 Open items found in review

Needs the designer or Board-game-designer. Listed once here; the earlier open-question lists (Design 2.12, 2b.12) are merged into it.

1. Public Order start value versus district Unrest, and the clash of the word "Unrest" (CRS.6).
2. Whether PC is a campaign wallet or per-mission (CRS.3).
3. Alert bands and effects, Heat effects at every level, and the number of Heat sources (CRS.7, CRS.9).
4. Risk steps from Resolve and the stacking cap (CRS.5).
5. Whether shared verbs use the operative's one action, and how shared Observe differs from Observe Closely (CRS.4).
6. Which cards are role defaults, and the fate of "workplace incident" and "lethal compliance authorisation" (CRS.4, CRS.7).
7. Heat 10: crisis event only, or also a forced Inquiry mission (CRS.9).
8. Items versus single-use cards and carrying limits; modifier cards (Design 2.12).
9. The world-map layout, districts, hiring (where, cost, roster size), wage amounts, chapter quota, campaign win and loss, and the asset list.
> **Superseded 6 Dec 2026:** the district list and the campaign end states are decided (Update 2, U2.3 and U2.8). Wage amounts have playtest values in U2.14 (not final). Hiring (where, cost, roster size), quota numbers and the asset list remain open.
10. Whether the four special classes become hireable operatives (Design 2.12).
11. Phase 0 and 1.1 questions still open: what Load Game restores, whether the 70% goal applies to every mission, whether the Scout needs a second route, and whether the inferred prop fields go into the prop sheets.

---

## Build Phases - Phase 2 and 2b implementation plan (added 2026-12-06)

This continues the **Build Phases** list above. Phases 0, 1 and 1.1 are history and are unchanged. The plan below turns the Phase 2 and Phase 2b designs into small builds, each of which can be played and tested before the next starts. Rules for every phase, as in earlier phases:
- Back up `grok-version/` to `compliance/grok-version-phase<N>-backup/` before starting.
- Rules stay separate from the interface, with a node test (currently 45 tests, `node tests/rules.test.mjs`).
- New cards and stats are added to `tools/simulate.mjs` and its output is saved under `design/`.
- Any number marked Proposed in the Current Rules Summary is a placeholder, kept in one data file so it can be tuned.
- A phase is "done" when its playtest checks pass and the designer has played it.

Phase numbers here ("Phase 2.1") mean builds. Design sections are "Design 2.x".

**Order.** 2.0, 2.1, 2.2, then 2.4a and 2.4b (they only need 2.1 and 2.2), then 2.3, then 2.4c, then 2.5.

### Phase 2.0 - Decisions and data tidy (decisions settled 6 Dec 2026; build not started)

**Scope.** Settle the Open items that block building, so later phases do not stall.

**Deliverables.**
1. The designer's answers to CRS.11 items 1-7 (at minimum), written into the document as Resolved decisions. **Done (6 Dec 2026).** See Current Rules Summary - Update 1. Items 1-5, 7 and 10 are settled. Item 6 (role defaults, and Hurt) remains open. Items 8, 9 and 11 remain open.
2. Rename Public Order level 2 in the mission data if agreed (CRS.6) and fix the start-value rule. **Agreed (6 Dec 2026):** rename level 2 to "Disturbed". Start PO = 5 − floor(Unrest ÷ 2). The 3 PC disturbance penalty fires only when Public Order drops to 2 during play, once per crossing. The mission-data change is not yet built.
3. A single data file for tunable numbers (Alert bands, Heat effects, wages, chances). **Not started.** Put the first-pass playtest values from Update 1 in the file:
   - Public Order start formula and the Disturbed rename
   - Heat bands (Quiet 0-3, Watched 4-6, Scrutinised 7-9, Inquiry 10), decay, the +3 daily cap, and the four source buckets
> **Superseded 6 Dec 2026:** Heat bands are Quiet 0–3, Watched 4–7, Scrutinised 8–9 (display: **Referred**), Inquiry 10. See Update 2, U2.7.
   - Alert 0-5 (Calm, Suspicious, Alarmed), fall rate, and the Heat start modifier
   - Risk ladder 95/85/65/45/25, step sources, and the ±2 cap
   - Campaign wallet cap 30, mission budget up to 12 (mission max 20), Directorate loan (+2 PC, +2 Heat)
   - Daily income (Cooperative +1, Compliant +2, minus Heat tax) and route payouts (Persuasion +4 PC; Documentation +3 PC and −1 Heat; Pressure +5 PC and +2 Heat)
   - Wage amounts remain Open placeholders
> **Superseded 6 Dec 2026:** first-pass playtest wages are in Update 2, U2.14. They are config, not final.

**Playtest checks.** m00 still plays and all 45 tests pass after the rename.

**Status.** Decisions settled 6 Dec 2026. Data file and m00 rename not started.

### Phase 2.1 - NPC stats and Alert (not started)

**Scope.** Give every NPC the Phase 2 stats and add the site Alert meter, in m00, using the existing four operatives and existing options.

**Deliverables.**
1. Resolve (Low, Medium, High) on each NPC in the mission file. Hidden until revealed: a "?" pip and a risk range on the menu.
2. Reveal methods: Scout Observe at range, trial-and-error hints on a failed Talk or Pressure, and a Paper personnel file at a cabinet.
3. Condition (Fit, Hurt, Out) with a visible pip. A Hurt NPC cannot sign. Harm backfires: affiliated NPCs who see it gain Resolve, Alert rises, Public Order falls.
4. Tags on NPCs, with Influential NPCs pushing neighbours in the Opposition phase.
5. Leverage tokens: created by Scout or Paper, spent by Talker or Enforcer.
6. Alert meter per site, shown in the sidebar, with Quiet, Watchful and Alarm reactions (CRS.7). The guard in m00 uses it.
7. Rules tests for each stat, and updates to `tools/simulate.mjs`.

**Playtest checks.**
- A first-time player sees "?" and a risk range, then a revealed tier after Observe.
- m00 is still winnable by all three routes and every pair of operatives (keep best win rates inside about 55-80%).
- A covert action in the guard's sight raises Alert, and the guard reacts at Watchful.
- Harming the clerk who must sign breaks the Persuasion route.

**Status.** Not started.

### Phase 2.2 - Cards, loadouts and hired operatives (not started)

**Scope.** Turn directive options into cards and let the player build a loadout at setup. Built in three steps, each playable.

**Phase 2.2a - Card model and loadout screen.**
- Cards in data with scope, use type, cost, base risk, requires, tags, side effects and upgrade (extend `options.json`).
- Shared verbs, including Hand over (replaces "adjacent means in hand"), Assist, Wait and Talk (capped at 50%).
- Use types: Reusable, Exhaust (recharge), Single-use.
- The 16 starter cards of Design 2.6, with the default pairs from CRS.4.
- A loadout screen after squad selection: 2 defaults plus 2-3 slots filled from the collection. The menu shows loadout cards only, with greyed illegal cards.
- Check: a loadout of the wrong shape cannot be confirmed. Exhaust cards recharge as set.

**Phase 2.2b - Hired operatives.**
- The 7-line stat block shown on the selection card, with trait, signature card and wage.
- Three or four named operatives with art and backstory (art needs the designer's approval before use). Placeholders: Vera Halloway (Paper), Inspector Bram Kessler (Enforcer), Lio Fennick (Scout), plus one Talker.
> **Superseded 6 Dec 2026:** the named hires are Dorian Halloway, Matthias Kessler and Livia Fennick, plus Irena Solt as the first Paper operative (Mira Voss second; Anton Skala held for the Archivist). See Update 2, U2.4 and U2.5.
- Wages paid in PC (placeholder amounts).
- Check: each trait changes play in a way the player can see. A hired pair beats m00 in 55-80% of simulated games and no single signature card appears in every winning loadout.

**Phase 2.2c - Harm cards.**
- Poison (delayed harm, Hospitalised tag, detection by watchers) and Detain, with the backfire rules from Design 2.3 and 2.7.
- Check: Poison never beats Detain on every measure. Poisoning the signer breaks the route.

**Status.** Not started (2.2a, 2.2b and 2.2c).

### Phase 2.3 - World map board (not started)

**Scope.** A real map of districts and locations with a day clock, macro actions and the city meters. Two steps.

**Phase 2.3a - Map and macro actions.**
- A static map of 6-10 locations (layout is Open, so a placeholder map is used first).
- A squad token that moves 2-3 steps a day. Travel, Deploy (starts a mission, uses the day), Lie Low, Recover, Meet Contact (stub) and Gather Rumours (stub until Phase 2.4c).
> **Superseded 6 Dec 2026:** tokens stack on the map; there is no squad token. See Update 2, U2.12.
- The 8 specialist macro cards of Design 2.9.
- The campaign clock and a chapter quota.
- Check: from the map, the player can deploy to m00 and return with the day advanced.

**Phase 2.3b - City meters.**
- Heat, Unrest and Control per Design 2.10 with the placeholder numbers in CRS.9, shown on the map (a heat colour per district and a Control flag).
> **Superseded 6 Dec 2026:** District Control appears in a popover, not as a Control flag on the map. See Update 2, U2.11.
- Into a mission: starting Public Order from Unrest (corrected in CRS.6), NPC bonuses or extra watchers from Control.
- Out of a mission: the Unrest, Heat and Control deltas, previewed on the result screen with reasons.
- PC income and the wallet (CRS.3).
- Check: play one 12-day chapter. Look for death spirals, turtling with Lie Low, a snowball at high Control, and any meter with too many inputs. Save the simulation output.

**Status.** Not started (2.3a and 2.3b).

### Phase 2.4 - Event decks (not started)

**Scope.** Events in three layers (Design 2b.3). The location deck and mission script need only Phases 2.1 and 2.2, so they can be built first.

**Phase 2.4a - Location deck.**
- A 6-8 card deck built from site type, drawn in the Opposition phase, revealed at once, effective next turn. 2-3 blank cards. Alert bands shuffle in escalation cards.
- The tier mix shown ("Deck: 9 Minor / 4 Major"), never the order. Minor events have no choice, and Major events give two costs and a counter.
- A first set of about 10 location events from Design 2b.10.
- Guardrails: the live-effect cap, and the hard rule that a location event never closes the last open win route (with a test).
- Check: a 4-turn m00 game gets 2-3 events and none breaks the win routes.

**Phase 2.4b - Mission script.**
- 1-3 scripted events per mission with two variants each, announced in the briefing as a schedule. One secret twist is allowed.
- Check: m00 gets two scripted events and replays differ by variant.

**Phase 2.4c - City deck and crises.**
- One draw per world day, seeded by Heat and Unrest. Double-sided escalation cards with a deadline. Crisis events at thresholds, with a one-day warning (Audit, Committee of Inquiry, General Strike).
- Gather Rumours and Tap Line peek at the top card. Misfile and Audit Trail as in Design 2b.7.
- Check: no run spirals through Crisis after Crisis. About a quarter of cards are good or neutral. Counters are affordable.

**Status.** Not started (2.4a, 2.4b and 2.4c).

### Phase 2.5 - Consequence and personal cards (not started)

**Scope.** Make past actions and the roster come back as cards.

**Phase 2.5a - Consequence cards.**
- Sanitation adds *Missing Persons Inquiry*, Poison adds *Ward Sister Has Questions*, Detain adds *Family Petition*. Hospitalised and Disappeared tags can spawn cards. Contacts and Commendations add good cards. Consequence cards survive a chapter reshuffle.
- Check: an action in mission 1 visibly changes the deck in mission 2.

**Phase 2.5b - Personal events and chapter flow.**
- 1-2 personal cards per hired operative, added at hire and kept while they are on the roster. Reshuffle each chapter.
- Chapter 1 written out with its quota, scripted events and districts.
- Check: a full chapter (several missions on the map) can be played from start to a win or loss.

**Status.** Not started (2.5a and 2.5b).

### Assets still needed for Phases 2.2 to 2.5

There is no asset list yet (section 10 was never written). Expected: card frames and icons, art and backstory for the hired operatives, a world-map image, event card frames, and NPC pips for Resolve, Condition and Alert. Each needs the designer's approval before it is used.


---

## Current Rules Summary - Update 1 (6 Dec 2026)

*Added 2026-12-06 after the designer's answers and Board-game-designer's first-pass playtest numbers. The original Current Rules Summary is left as written. Where this update disagrees with it, **this update wins**. Short superseded notes were also added under the stale spots in earlier sections; no old text was deleted or reworded.*

Numbers in this update are marked **Proposed (Board-game-designer), first-pass playtest values**, except where the designer marked a rule **Decided**.

### U1.1 Shared verbs (Proposed)

Some shared verbs are free. Some cost the operative's one Directive. The split is **Proposed**.

**Free (quick logistics).** These do not use the Directive:
- **Hand over** (the explicit document transfer).
- **Wait** (hold position).
- **Brief** (share known information while adjacent, as in section 7).
- A **short interact** that only changes inventory or a simple prop state: pick up a document token, open or pass through an unlocked door. These still cost movement points when done in the Movement phase.

**Move** stays a Movement-phase action. It is not a Directive.

**Costs the Directive** (tests, reveals, or changes an NPC or the site):
- **Observe** (shared)
- **Search**
- **Talk** (the weak shared persuasion, still capped at 50% Compliance)
- **Assist** (the support bonus, because it changes the next resolution)
- Every loadout card, including Paper, Enforcer, Talker and Scout cards, and every macro action on the world map

**Shared Observe versus Scout Observe Closely (Proposed).**
- **Observe** (shared, costs the Directive): adjacent or line of sight. Clears fog on the target and shows that NPC's tags. It does **not** reveal Resolve.
- **Observe Closely** (Scout default card, Reusable, costs the Directive): works at range, with no adjacency needed. Reveals the exact Resolve tier and the NPC's tags.

### U1.2 Retired cards and special classes (Decided)

- **Workplace incident** and **lethal compliance authorisation** are retired as player cards. They may still appear as the failure result of a High-risk measure, as in CRS.7.
- The removal methods are **Detain**, **Poison** and **Sanitation**.
- The four special classes (Auditor, Sanitation Specialist, Liaison, Archivist) **become hireable operatives**. Each will need a stat block and a signature card later (Phase 2.2b).

### U1.3 Public Order (Proposed, Board-game-designer)

Replaces the start-value rule and the floor of 3 in CRS.6.

- Public Order stays the built **0-5** track. Level 2 is renamed **Disturbed** (was "Unrest"), so it does not clash with district Unrest. The names are: 5 Secure, 4 Stable, 3 Tense, 2 Disturbed, 1 Critical, 0 Collapse.
- **Start PO = 5 − floor(Unrest ÷ 2)**. District Unrest 0 to 5 therefore starts the mission at 5, 5, 4, 4, 3, 3. There is no extra floor.
- The 3 PC disturbance penalty fires **only when Public Order drops to 2 during play**, and **once per crossing**. Starting at 3 does not trigger it.

### U1.4 Heat (Proposed, Board-game-designer)

Replaces the Heat band effects, decay and source list in CRS.9. Heat 10 is both a crisis event and a forced Inquiry mission (the open question in CRS.9).

**Bands.**
- **0-3 Quiet:** no effect.
- **4-6 Watched:** Alert +1 at mission start, daily PC −1, and one extra Heat-seeded card in the city deck.
- **7-9 Scrutinised:** Alert +2 at mission start, daily PC −2, no passive decay, and the warning "The Committee is convening".
- **10 Inquiry:** the *Committee of Inquiry* crisis event fires and forces an Inquiry mission within 2 days. A win resets Heat to 6. A loss resets Heat to 8 and adds a consequence card: either one operative is suspended for a chapter, or one district drops one Control step.
> **Superseded 6 Dec 2026:** ranges are now Watched 4–7 and Scrutinised 8–9. The player-facing name for Scrutinised is **Referred**. See Update 2, U2.7.

**Decay and caps.**
- −1 at the end of any day with no Heat gained, in bands 0-6 only (this is the "no passive decay" rule for Scrutinised and Inquiry).
> **Superseded 6 Dec 2026:** passive decay applies in bands 0–7 only (Scrutinised is now 8–9). See Update 2, U2.7.
- **Lie Low** gives −1 Heat per operative, up to −2 a day. This can stack with passive decay.
- Heat gain is capped at **+3 a day**.
- **Audit Trail** and a Documentation-route payout (U1.8) still lower Heat as card or mission effects. They are not source buckets.

**Sources are four buckets.** Existing sources are mapped into them. Anything that does not fit is cut as a general Heat source (it may still appear as text on a specific event or card).

| Bucket | Heat | What counts |
|---|---|---|
| **Violence** | +2 | Detain; harm side effects; a Pressure-route win |
| **Exposure** | +2 | An operative seen or captured; a site's first time at Alert 5 |
| **Paper trail** | +1 | A failed Paper action; a forgery found; an Official Statement that backfires |
| **Overreach** | as listed | Requisition +1; Patrol +1; poison discovered +3 |

**Mapped from earlier lists:** high Alert at the end of a mission is now only the first time a site reaches Alert 5 (Exposure). A Pressure-route win's +2 Heat is the Violence bucket, and is the same +2 as the route payout in U1.8, not an extra +2.

**Cut as general Heat sources:** a Sanitation option (the *Missing Persons Inquiry* consequence card remains); a failed mission as a blanket source; Unrest 5 in a district (it still triggers *General Strike*); a district reaching Compliant; owning many Coercive or Harm cards (Heat bands still seed inspection cards); confiscating a petition, a discovered defector, or ignoring an inspection, except where those event cards already name a cost; and Inspector Kessler's *Home Visit* Heat, which should be rewritten later to fit a bucket or lose the Heat.
> **Superseded 6 Dec 2026:** Kessler's *Home Visit* Heat is decided: +1 (Overreach) on success, +2 (Exposure) on failure. See Update 2, U2.4.

### U1.5 Alert (Proposed, Board-game-designer)

Replaces the Alert track in CRS.7.

Alert is a **0-5** track per site.
- **0-1 Calm.**
- **2-3 Suspicious:** guard Vision +1, covert actions +1 risk step, and the organiser gets 2 Opposition actions.
- **4-5 Alarmed:** the guard moves to Detain the nearest visible operative; covert actions +2 risk steps; the organiser gives +1 Resolve to every NPC in the room. The first time a site reaches 5 adds +2 Heat (the Exposure bucket).
- Alert falls by 1 after a full turn with no operative seen.
- Starting Alert is 0 plus the Heat modifier (Watched +1, Scrutinised or Inquiry +2).
> **Superseded 6 Dec 2026:** “Scrutinised” here is the rules name; the on-screen label is **Referred**, and that band is now 8–9. See Update 2, U2.7.

### U1.6 Risk ladder (Proposed, Board-game-designer)

Replaces the 85/65/45 chances and the unresolved Resolve table in CRS.5.

The printed card risk is still Low, Moderate or High. The roll uses a five-step ladder, and the result is clamped to it:

| Step | Chance |
|---|---|
| Very Low | 95% |
| Low | 85% |
| Moderate | 65% |
| High | 45% |
| Very High | 25% |

Low, Moderate and High are the middle three rungs (the old 85/65/45 placeholders).

**Steps.**
- Resolve Low −1, Medium 0, High +1 (a plus is worse).
- Covert action under Alert: +1 at Suspicious, +2 at Alarmed.
- Leverage −1.
- A role or card bonus −1.

The net shift is capped at **±2**, then the result is clamped to the ladder.

### U1.7 Political Capital wallet (Proposed, Board-game-designer)

Replaces the wallet proposal in CRS.3.

- The campaign wallet has a cap of **30**.
- At deploy, **up to 12** PC moves from the wallet into the mission budget. The mission maximum stays **20**. Unspent mission PC returns to the wallet at the debrief.
- **Wages** are paid from the wallet when an operative deploys. If the player cannot pay, they deploy fewer operatives or take a **Directorate loan** (+2 PC, +2 Heat). The loan's Heat is a special cost, not a source bucket, and still counts toward the daily +3 cap.
- Wage amounts are still **Open**.
> **Superseded 6 Dec 2026:** first-pass playtest wages are in Update 2, U2.14. They are config, not final.

### U1.8 Daily income and route payouts (Proposed, Board-game-designer)

Replaces the Control income placeholders in CRS.9.

- **Daily income:** Cooperative +1 PC and Compliant +2 PC per district, minus the Heat tax (Watched −1, Scrutinised or Inquiry −2). Neutral districts add 0.
> **Superseded 6 Dec 2026:** “Scrutinised” here is the rules name; the on-screen label is **Referred**, and that band is now 8–9. See Update 2, U2.7.
- **Route payouts** (at debrief, in addition to any secondary-objective PC):
  - Persuasion: +4 PC.
  - Documentation: +3 PC and −1 Heat.
  - Pressure: +5 PC and +2 Heat (this is the Violence bucket, not stacked).

### U1.9 Open items after this update

This list replaces CRS.11 for tracking. Items 1-5, 7 and 10 are settled.

**Settled in this update.**
1. Public Order start value and the name clash (U1.3).
2. PC as a campaign wallet (U1.7, U1.8).
3. Alert bands, Heat bands, Heat decay and the four Heat-source buckets (U1.4, U1.5).
4. Risk steps and the stacking cap (U1.6).
5. Whether shared verbs use the Directive, and how Observe differs from Observe Closely (U1.1, Proposed).
7. Heat 10: crisis event and a forced Inquiry mission (U1.4).
10. The four special classes become hireable operatives (U1.2, Decided). Workplace incident and lethal compliance authorisation are retired (U1.2, Decided).

**Still open.**
6. Which cards are each role's defaults (the pairs in CRS.4 stay Proposed). Whether a Hurt operative loses 1 MP or takes a worse risk step (CRS.2).
8. Items versus single-use cards and carrying limits; modifier cards (Design 2.12).
9. The world-map layout, the district list, hiring (where, cost, roster size), wage amounts, the chapter quota, campaign win and loss, and the asset list. Kessler's *Home Visit* Heat needs a later pass (U1.4).
> **Superseded 6 Dec 2026:** the district list and the campaign end states are decided (Update 2, U2.3 and U2.8). Wage amounts have playtest values in U2.14 (not final). Kessler's *Home Visit* Heat is decided in U2.4. Hiring (where, cost, roster size), quota numbers and the asset list remain open.
11. Phase 0 and 1.1 questions still open: what Load Game restores, whether the 70% goal applies to every mission, whether the Scout needs a second route, and whether the inferred prop fields go into the prop sheets.

Other leftovers still open: Leverage effect size (CRS.3; Leverage now also gives −1 risk, U1.6); Exhaust recharge length (CRS.4); the escalation-card deadline and city-deck size (CRS.10); and world MP (CRS.2).
> **Superseded 6 Dec 2026:** Detain is Exhaust with a 3-turn recharge; signature cards are Exhaust, once per mission (Update 2, U2.12). Other Exhaust cards keep the Proposed N = 3 unless a card says otherwise. Leverage effect size, the escalation-card deadline, city-deck size, and world MP (except Fennick's *Sensible Shoes*) remain open.

---

## Current Rules Summary - Update 2 (6 Dec 2026)

*Added 2026-12-06 after the designer's decisions on `narrative/setting-basics-01.md` and `narrative/agreed-proposals-01.md` (including §4.3 items 1–9), as recorded in `narrative/canon-note-01.md`. The earlier document, the Current Rules Summary, and Update 1 are left as written. Where this update disagrees with them, **this update wins**. Short superseded notes were also added under the stale spots named below; no old text was deleted or reworded.*

Wording and setting in this update are **Decided**. Board-game-designer's off-role table and wage amounts are **playtest config, not final** (U2.14). Other numbers first given in Update 1 stay **Proposed (Board-game-designer), first-pass playtest values**, except where this update records a later decision.

The change list for code, data, UI mockups and art is in `narrative/canon-note-01-handoff.md`. Those files were not edited in this pass.

---

### U2.1 The Directorate

**Decided.** The organisation is the **Directorate of Harmonious Outcomes** (short form: the Directorate; abbreviation: DHO; colloquial, dialogue only: "Outcomes").

- "Policy Alignment" is an internal section. The mission-header classification is **Internal – Policy Alignment Section**.
- "Directorate of Compliance" is the **former name**. It may survive on already-printed card-frame footers (see U2.15).

> **Supersedes:** "Policy Alignment Directorate" as a full name (section 5, Classification, L310); "Directorate of Compliance" as a current name.

### U2.2 Faction hierarchy

**Decided.**

- The **Party** sits at the top. It has no building in the game. The chapter quota is the Directorate's share of the Party's Plan.
- Under the Party: the **Ministry of Public Order** (Civic Centre, Heights Block). The Directorate of Harmonious Outcomes is the Ministry's fieldwork arm.
- Beside the Ministry, also under the Party: the **Standing Committee of Inquiry** (Heat is its attention; its Inspectors are its eyes) and the **Regional Security Office** ("the Cleanup Detail"), which takes over at Public Order 0 or PC 0.
- Briefings are signed by **the Desk**, Desk Officer **T. Hask**. Hask never appears on a map. Sign-off: "For the Desk. T. Hask."
- Public Order, in-world, is **the Return**: the figure the Ministry reports upward. The Directorate is billed for it.
- Site heads are titled **Supervisor** or **Office Manager**, never Director. "The Director" is reserved for the unseen head of the Directorate.

Player-facing text uses **Regional Security Office**, not "External Regime Security". The old term may stay in earlier rules sections, with the superseded notes pointing here.

Suggested failure-screen line: "The Regional Security Office has assumed responsibility for the file. The Directorate thanks you for your service."

> **Supersedes:** "External Regime Security" as player-facing wording (L235, L414, L1258); the review alternative in which the Directorate is the Ministry's rival; "the Director's office" on the m00 board (L679), which is the Office Manager's office.

### U2.3 Districts

**Decided.** The map has exactly three districts: **Dockside** (D-03), **Tenement Row** (D-05), **Civic Centre** (D-02). A site is a building inside a district. Events name districts, never numbers. In-world account of the old seven-district list: "Circular 12: District Consolidation. Reference numbers will not be reissued."

| Retired or merged name | Becomes |
|---|---|
| Ministry Heights (D-01) | Site in Civic Centre: the Heights Block |
| Central Station (D-04) | Site in **Dockside** |
| Textile Quarter (D-06) | Informal name for the north end of Tenement Row; Mill No. 4 is the site |
| Canal Estate (D-07) | Site in Dockside (dockers' flats). Retired as a district |
| Sector 4 | Retired |
| District 3 | Retired (D-03 happens to be Dockside) |
| Ash Row | Kept as the street of the Records Office, in Civic Centre |

**Mission placement.** m00 Records Office, Ash Row — Civic Centre; m01 Municipal Housing Office / Block 7 — Tenement Row; m02 State Textile Mill No. 4 — Tenement Row; m03 Warehouse 3 — Dockside; m04 Central Station — Dockside; m05 Ministry Staff Social Club — Civic Centre.

Example event titles use the district name: *Surprise Inspection, {District}* (usually Civic Centre, or the highest-Control district); *General Strike, {District}* (in-world print: *Unscheduled Rest Period, {District}*). A General Strike in Dockside does not treat Central Station as a neighbouring district; Central Station is a site inside Dockside.

**District Protest cards**, seeded at Unrest 3+, become Major at Unrest 5. **Decided:** the harsher Major riders stay on all three cards:

- **Dock Strike Rumour** (Dockside). Flavour: "A stoppage is not expected. It is being prepared for." Minor: "The next mission at Dockside begins at Alert +1." Major (Unrest 5): "The next mission at Dockside begins at Alert +1. Travel in Dockside costs one extra step today."
- **Heating Schedule Query** (Tenement Row). Flavour: "The schedule is off. Enthusiasm is still required." Effect: "Public Order −1, unless you pay 1 PC." Choice 1: Pay 1 PC ("A contribution toward heating."). Public Order is unchanged. Choice 2: Make no payment. Public Order −1. Major (Unrest 5): the same choice, and if unpaid, Unrest in Tenement Row does not fall this day.
- **Petition to the Ministry** (Civic Centre). Flavour: "The signatures are very neat." Effect: "Heat +1 (Exposure), unless a Paper card succeeds in the next Civic Centre mission." Warning: "A petition is on the Ministry desk." Major (Unrest 5): "Heat +1 (Exposure) now. A further +1, unless a Paper card succeeds in the next Civic Centre mission."

> **Supersedes:** event titles *Surprise Inspection, Sector 4* (L1127) and *General Strike, District 3* (L1134); the open district list in U1.9 item 9 (L1585) and CRS.11 item 9 (L1295), for the list of districts only.

### U2.4 Operatives

**Decided.** The three named hires (placeholder names in Design 2.8 and Phase 2.2b are retired):

- **Dorian Halloway** (HAL), Talker, Liaison Officer (Special Duties). Camel suit. Wage 4 (playtest, U2.14). Signature *Carbon Copy* (U2.9). Trait *Smooth* (U2.9). A brother-in-law in Tenement Row is **not adopted**. There is no Family tag. Refusal: U2.10. *Carbon Copy*'s friend is Ivo Marek (m05 payoff). The bio keeps 'The friend has not been identified.' until then.
- **Matthias Kessler** (KES), Enforcer, Senior Visiting Officer. Grey veteran, leather coat. Wage 5 (playtest, U2.14). Signature *Home Visit* (World, Exhaust, once per mission). Flavour: "Cordial. Unannounced." Rules: "Name an NPC in this district. They start the next mission at −1 Resolve. On success, Heat +1 (Overreach). On failure, Heat +2 (Exposure)." Trait *Long Standing*: Visible Presence reaches 2 squares.
- **Livia Fennick** (FEN), Scout, Records Photographer, Grade 3. Parka and camera. Wage 5 (playtest, U2.14). Signature *Back Channels*. Trait *Sensible Shoes*: +1 world MP (current mechanic). Refusal: U2.10. When Fennick succeeds with *Copy Document*, the Leverage token is a named photograph that carries into the next mission (U2.11).

Squads are **A** and **B**, not A1 or B2. Operative codes are **HAL**, **KES** and **FEN**.

> **Supersedes:** Vera Halloway, retired typist (Paper) (L903–905); "Inspector Bram Kessler" (L906–908); "Lio Fennick, courier" (L909–911, and the "Lio: +1 world MP" example at L1200); the Phase 2.2b placeholder list (L1369); the name candidates Jonas Kessler, Emil Kessler, Ilse Fennick and Marta Fennick; the U1.4 note that Kessler's *Home Visit* Heat "should be rewritten later" (L1513). Kessler's personal card **Old Debts** is a different card and is unchanged.

### U2.5 Paper hire

**Decided.** **Irena Solt** first (Paper, clerk; wage 4, playtest). **Mira Voss** as the second option (Paper, forger; wage 4, playtest). **Anton Skala** held for the Archivist hire. Bios remain as in `agreed-proposals-01.md` §3.1 and `bgd-overlap-proposals-01.md`.

- **Irena Solt.** Signature *As Minuted*. Flavour: "The minute will show what it needs to show." Exhaust, once per mission, 1 PC. Rules: "Play when a Paper card would add Heat (Paper trail). Cancel that Heat. The target is tagged Recorded. Talker cards against a Recorded NPC roll one step better for the rest of this mission." Trait *Spare Copy*: "Once per mission, a Paper card of hers that fails is not exhausted." This is the "he talks, she files" pairing with Halloway.
- **Mira Voss.** Signature *Second Original*. Flavour: "Both copies were signed first." Exhaust, once per mission, no cost. Rules: "Play with Forge Permit or Duplicate Forms. Ignore that card's PC cost and roll one step better. On a failure, Heat +1 (Paper trail) instead of Alert +1." Trait *Steady Hand*: "Her Paper cards ignore the Suspicious risk step from Alert."

The Phase 2.2b roster is the three named hires in U2.4, plus Solt as the first Paper operative (Voss second; Skala held).

### U2.6 Personal event: A Favour Outstanding

**Decided.** The generic personal event *An Old Debt* is retitled **A Favour Outstanding**.

- Flavour: "He said he would look in. He has not."
- Body: "Halloway owes a contact in Tenement Row."
- Choice 1: Settle the favour (−3 PC).
- Choice 2: "Halloway can't deploy on the next mission day." (UI may show "He is attending to a private matter.")

Kessler's personal card **Old Debts** is a different card and is unchanged.

> **Supersedes:** the name *An Old Debt* (L1098); options *The Other Copy* and *An Unreturned Call*.

### U2.7 Heat display names and ranges

**Decided.** Rules names and ranges:

| Band (rules name) | Range | Display name | Effect (from Update 1, remapped to these ranges) |
|---|---|---|---|
| Quiet | 0–3 | Quiet | No effect. |
| Watched | 4–7 | Watched | Alert +1 at mission start, daily PC −1, and one extra Heat-seeded card in the city deck. |
| Scrutinised | 8–9 | **Referred** | Alert +2 at mission start, daily PC −2, no passive decay, and the warning "The Committee is convening". |
| Inquiry | 10 | Inquiry | The *Committee of Inquiry* crisis, and the forced Inquiry mission, as in U1.4. |

Player-facing labels: **Quiet / Watched / Referred / Inquiry**. The rules name **Scrutinised** stays in the glossary and in tooltips. "In Review" was not adopted.

**Guard rule (Decided):** if Heat is below 8 at the start of a day, it cannot pass 9 that day.

**Decay.** Passive decay (−1 at the end of any day with no Heat gained) applies in bands 0–7 only. There is no passive decay in Scrutinised (8–9) or Inquiry (10). (Update 1 wrote "bands 0–6 only" when Scrutinised began at 7.)

Starting Alert and the daily income Heat tax still use the band names (Watched +1 Alert / −1 PC; Scrutinised or Inquiry +2 Alert / −2 PC). Threshold events formerly tied to Heat 7 (including the old Audit hook and the Committee warning) now attach to Scrutinised at Heat 8.

> **Supersedes:** Heat bands "4 Watched, 7 Under Review, 10 Recall" (L953, L1108, L1214, L1265); Update 1 ranges Watched 4–6 and Scrutinised 7–9 (L1323, L1492–1493, L1497, L1524, L1563); the proposed display name "In Review"; UI or rules copy that treats Heat 7 as the Scrutinised threshold.

### U2.8 Chapter endings

**Decided.** Endings are **Commended**, **Reassigned** and **Retired**, with Retired kept as written.

- **Commended:** quota met, and Heat 7 or less. "The quota is recorded as met. Your cooperation has been noted."
- **Reassigned:** quota met with Heat 8 or more, or quota missed with Heat 7 or less. "Your cooperation is noted. You are required elsewhere."
- **Retired:** quota missed with Heat 8 or more, or two lost Inquiries. "The Directorate thanks you for your service. You are wished a pleasant retirement."

"Suspended for a chapter" is a consequence card from a lost Inquiry (display **On Leave**), not an ending. Flavour: "You are to remain available. You are not to attend." Effect: "The named operative cannot deploy for the rest of this chapter."

Quota numbers may remain open where still marked as such.

> **Supersedes:** "Campaign win and loss … are Open" (L1281, L1295, L1585), on these end states only.

### U2.9 Carbon Copy and Smooth

**Decided.** Accepted as polished.

- *Carbon Copy* (Halloway, Exhaust, once per mission). Flavour (already canon): "One for the file, one for the friend." Rules: "Play after a successful Talker card. A second NPC in the same room who shares a Tag receives the same effect, rolled one step better. If this roll fails, Alert +1."
- *Smooth*: "The first Talker card that fails each mission does not raise Alert."

> **Supersedes:** "Rules text pending rewrite"; "Talker trait TBC"; the old Vera/Paper *Carbon Copy* rule (L904).

### U2.10 Refusals

**Decided.** Named operatives have one printed condition under which they will not deploy. Standard (unnamed) operatives have none. The condition is shown on the hire screen. If a mission meets it, the deploy button is disabled for that operative, with the printed line shown.

- **Halloway:** "Will not deploy where detention has been ordered." Tooltip flavour: "A custody order is not a conversation." There is no Family tag.
- **Fennick:** "Will not attend sanitation assignments." Tooltip flavour: "I photograph what is there. I do not tidy it away."

**Override**, once per campaign, for either refusal: +2 PC. Button: "Direct them to attend anyway. +2 PC."

> **Supersedes:** a Family NPC tag as Halloway's refusal condition; "Will not inconvenience family."

### U2.11 Other decided wording from the agreed package

These are also **Decided**, as the working set. Mechanics stay as Board-game-designer wrote them; this is the wording and presentation to apply.

- **Detain** is the single keyword. "Protective custody" appears only in flavour. Card name: **Detain**. Flavour: "For your own protection. Theirs, mainly." Success log: "{target} detained. Protective custody recorded." Failure log: "Custody paperwork for {target} is incomplete. A contradictory note is on file." Lower-case "protective custody" in early section 2 examples may stay as flavour for this action.
- Loadout, not a shuffled hand. Design 2.5 stands. The m03 warehouse mock's draw and discard piles should become loadout slots and an exhausted pile.
- Alert display: Calm, Suspicious, Alarmed.
- Public Order is a bar (high is good). District Unrest is red pips. Do not use one widget for both. **District Control** appears in a popover (it is not a flag drawn on the map).
- Money display: PC stays the meter label; wage may show as Remuneration; the loan as Advance (tooltip: Advance against Future Cooperation); loan Heat as Interest; daily income as Allocation (tooltip: Departmental allocation).
- Off-role cards print one line (`Off-role: +1 risk step` / `+1 PC` / `as written` / `not authorised`). Signature and on-role cards print nothing. At most one off-role card per operative. The cost table is playtest config (U2.14). Cross-role cost is per card.
- Rank titles: Probationary, Established, Senior. Established grants +1 slot or a second trait; Senior grants the other. Wage +1 per rank, capped at 6 (playtest, U2.14).
- Dossier lines on Observe Closely (examples in `agreed-proposals-01.md` §1.1): the Low / Medium / High tier is still shown; the remark is flavour beside the pip. Hints appear on a failed card only and do not name the tier.
- Rumours (*Gather Rumours*, *Tap Line*) reveal one Tag of the next mission's key NPC. No other effect.
- Blank location-deck cards have a short "nothing happens" line per site type (examples: "The tannoy tests itself."). Generic blank: "Nothing happens. Tea is served."
- "As filed" / "as meant" log lines: the log shows the filed line; the tooltip shows the plain effect. The Committee may quote a filed line at the Scrutinised warning (Heat 8) and at the Inquiry crisis. Cosmetic only in v1.
- Fennick's named photograph Leverage, as in `agreed-proposals-01.md` §1.2 item 3: token "Photograph: {NPC}, {object}"; carries into the next mission as a single use of −1 risk against that NPC. If Alert reaches Alarmed (4) while she holds the token, Heat +1 (Paper trail).
- Poison and Sanitation result lines, as in `agreed-proposals-01.md` §2.10. Workplace incident and lethal compliance authorisation remain retired as player cards (U1.2).

> **Supersedes:** Enforcer card name *Protective Custody* (L852); "Authorise protective custody is Protective Custody" (L1228); Design 2.10's Control flag drawn on the map (L986) and the Phase 2.3b "Control flag" (L1391), for how Control is shown.

### U2.12 Cards, Exhaust and board presentation

**Decided.**

- Cards are **500×700**. The art window remains as already set.
- **Detain** is an Exhaust card with a **3-turn recharge**.
- **Signature cards** are Exhaust, **once per mission**.
- Other Exhaust cards keep the Proposed recharge of N = 3 from CRS.4, unless a card says otherwise.
- **Event cards use painted frames.**
- **Tokens stack on the map. There is no squad token.** A squad travelling together is shown as stacked operative tokens, not as one combined token.

> **Supersedes:** "A squad travelling together moves as one token" (L919); "each operative or squad token" on the world turn (L1200); "A squad token that moves 2-3 steps a day" (L1385); "Exhaust recharge length" listed as still open (L1588), for Detain and signature cards.

### U2.13 Political Capital during a mission

**Decided.**

- **PC lost to penalties during a mission is gone for good.** It does not return to the campaign wallet at debrief. Unspent mission budget still returns, as in U1.7. A test flag is kept so the old refund behaviour can be compared in playtest.
- **Cross-role cost is per card** (see U2.14).
- At deploy, the **PC stepper defaults to the suggested amount**.
- **Suggested PC** (playtest formula, not final): `max(0, min(12, wallet − wages, 6 + loadout PC))`. The mission budget cap of 12 and the mission maximum of 20 in U1.7 still apply.

### U2.14 Playtest config (not final)

Board-game-designer's first-pass playtest values. These are **config**, to be tuned; they are not signed off as final. Keep them in the tunable data file planned in Phase 2.0.

**Wages.** Standard (unnamed) operatives 2; Halloway 4; Solt 4; Voss 4; Kessler 5; Fennick 5. A rank-up adds +1, capped at 6.

**Off-role table.** Each operative can carry at most one off-role card. The printed line and the cost, by category:

| Category | Printed line | Examples |
|---|---|---|
| Generic utility | `Off-role: as written` (free) | Radio Report on a non-Scout |
| Skill cards | `Off-role: +1 risk step` | Countersign on a non-Paper |
| Resource cards | `Off-role: +1 PC` | Forge Permit on a non-Paper; Detain on a non-Enforcer |
| Amend the Register | `Off-role: +2 risk steps` | On a non-Paper |
| Poison and Sanitation | `Off-role: not authorised` (locked) | Administer Restorative Tonic, or Sanitation, on a non-Enforcer |

Signature cards and on-role cards print nothing.

> **Supersedes:** "Wage amounts are still Open" (L1557, L1218, L1328, and the wage clause of L1585), insofar as these playtest amounts now exist. They remain tunable, not final.

### U2.15 Open items after this update

This list replaces U1.9 for tracking.

**Settled in Update 1, and still settled.** Items 1–5, 7 and 10 of CRS.11 / U1.9 (Public Order start and the Disturbed rename; the PC wallet; Alert bands and Heat source buckets, now with the U2.7 ranges; the risk ladder; shared verbs; Heat 10 as crisis and forced Inquiry mission; special classes as hireable operatives; workplace incident and lethal compliance authorisation retired as player cards).

**Settled in this update.**
- The setting: Directorate name and classification, faction hierarchy, the Return, the Regional Security Office, the Desk / T. Hask, and the three districts (U2.1–U2.3).
- Named operatives, codes, squads A and B, refusals, Solt / Voss / Skala, *A Favour Outstanding*, *Carbon Copy* and *Smooth*, and *Home Visit* Heat (U2.4–U2.6, U2.9–U2.10).
- Heat display name **Referred**, ranges Quiet 0–3 / Watched 4–7 / Scrutinised 8–9 / Inquiry 10, and the daily guard rule (U2.7).
- Chapter endings Commended, Reassigned and Retired (U2.8). Quota numbers remain open.
- Detain as the card name; signature cards once per mission; Detain's 3-turn recharge; cards 500×700; painted event frames; stacked tokens with no squad token; District Control in a popover (U2.11–U2.12).
- PC lost to penalties is gone for good; cross-role cost is per card; the PC stepper defaults to the suggested amount (U2.13).
- The harsher Major Protest riders at Unrest 5 (U2.3).

**Still open.**
- CRS.11 / U1.9 item 6: which cards are each role's defaults (the pairs in CRS.4 stay Proposed). Whether a Hurt operative loses 1 MP or takes a worse risk step (CRS.2).
- Item 8: items versus single-use cards and carrying limits; modifier cards (Design 2.12).
- The rest of item 9: hiring (where, cost, roster size), the chapter quota numbers, and the asset list. The world-map layout is no longer open as to the district list (U2.3) or the squad token (U2.12); the drawn layout of the map may still be a placeholder.
- Item 11: Phase 0 and 1.1 questions still open: what Load Game restores, whether the 70% goal applies to every mission, whether the Scout needs a second route, and whether the inferred prop fields go into the prop sheets.
- Other leftovers: Leverage effect size (CRS.3; Leverage now also gives −1 risk, U1.6); the escalation-card deadline and city-deck size (CRS.10); world MP for everyone except Fennick's *Sensible Shoes* (CRS.2). Wage amounts and the off-role table are playtest config (U2.14), not final.

**Still open from the setting, not from the agreed-proposals package:**
1. **Card-frame footers.** Reprint the eight frames with "Directorate of Harmonious Outcomes", or keep "Directorate of Compliance" as old printed stock?
2. **Place and year.** The city and country are still unnamed. Do they stay that way?
3. **String pass.** Narrative Writer Bot can now produce the full UI / briefing / event string pass from the decided canon.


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

*Agreed with Code Monkey 1 (6 Dec 2026): the ladder is the default campaign (data switch to the chapter); Retry is removed in campaign mode.*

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
  > **Confirmed (6 Dec 2026, Jeff):** one override per campaign.

**R6. Each mission pays off an earlier one:**
- **m02:** Hanna Vey's start depends on how m01 was won.
- **m03:** Crate 17 holds m01's completed Form 14-B.
- **m04:** Ostrova has been transferred to Lost Property, with her start set by m01. The dossier lists every box.
- **m05:** Fennick's m04 photograph is Leverage on Lenz. Consequence cards seed the deck. Old Debts applies, and Ash Row reuses the m00 board.
  > **Superseded (6 Dec 2026):** the Test Notice assignment does not ship. Ash Row is a location of m05. Keep the existing archive board art (`assets/img/map-m00-office.jpg`) for that location. The photograph is a campaign flag and applies in m05 whether or not Fennick deploys.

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
  > **Superseded (6 Dec 2026):** Yes (Jeff, 6 Dec 2026). The friend is Ivo Marek.
- Should Recorded carry? Recommended no.
  > **Superseded (6 Dec 2026):** Recorded lasts for the current mission only.
- Should the PC-0 loss apply only when a penalty causes it?
  > **Superseded (6 Dec 2026):** Yes. 0 PC loses only when a penalty causes it. This is the default.

The "left open, as Jeff asked … If Jeff says yes later, it is a text change only" line in `design/mission-redesign-01.md` §3.5 is superseded the same way (canon entry 87): Jeff said yes. Text only: `narrative/missions-redesign-01.json` hooks C1–C4.

### Decisions (6 Dec 2026)

1. **One override per campaign**, confirmed. m02 (Halloway, detention ordered) and m05 (Fennick, sanitation assignment) compete for it.
2. **0 PC loses only when a penalty causes it.** Spending to 0 does not lose.
3. **Recorded** lasts for the current mission only.
4. **Ivo Marek is Halloway's *Carbon Copy* friend.** The *Carbon Copy* rules text is unchanged. The payoff is text only (hooks C1–C4). Carbon Copy chains in the m05 function room on the shared Ministry and Ash Row tags. Halloway deploys; detention is not ordered for m05. Display-only conditions: `deployed:HAL` and `rosterIncludes:HAL`. At least two non-refusers remain.

Also from the same pass: no legacy missions. The Test Notice assignment does not ship. Ash Row is a location of m05; keep the archive board art.

