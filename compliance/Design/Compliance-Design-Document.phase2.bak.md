# Compliance  
**Design Document**  
*Top-down tabletop-style web game (Three.js + Bootstrap)*  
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
- Wording is always procedural; the satire lives in the gap between the language and the outcome.
- No option is ever labelled “attack,” “shoot,” or “kill” in the player-facing text.

---

## 4. Political Capital & Meters

Three interlocking meters drive every mission. All are tracked openly on the tabletop board (or Bootstrap side panel). Changes are applied immediately in the Resolution Phase and checked at the end of every turn.

### Political Capital (PC)
The faction’s internal standing for this operation.  
**Starting value**: 12 (standard mission). Special Operative Classes may reduce the starting value by 1–2.  
**Floor / Ceiling**: 0–20. At 0 the faction’s cover is blown—all High-risk options disappear and external regime scrutiny begins.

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
District-wide tension. Four states:  
**Calm → Elevated Tension → Visible Disturbance → External Intervention**

- Most Low-risk successes leave it unchanged.
- Moderate failures or visible Enforcer/Sanitation actions raise it one step.
- High-risk failures or any undocumented body raise it one step (or two if witnesses remain).
- Certain Liaison or Talker successes can lower it one step.
- Reaching **Visible Disturbance** immediately costs 3 PC and triggers Failure if not reduced before the next turn ends.
- **External Intervention** is automatic mission failure.

### Compliance (per location)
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
- These limits make Scout observation, Paper duplication, and radio use meaningful instead of automatic.

---

## 8. UI / Presentation Notes

The interface is a clean top-down digital tabletop. The board occupies the main canvas (Three.js). All controls, information, and choice menus live in Bootstrap panels so the layout stays logical, scannable, and professional. Nothing is decorative; every element either shows state or accepts a decision.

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
