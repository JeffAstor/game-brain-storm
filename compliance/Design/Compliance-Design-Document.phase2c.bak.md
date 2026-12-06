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

**Pitfalls to check in simulation:**
- Death spirals. The brakes are Control decay, the Unrest drop from Persuasion wins, and event warnings.
- Turtling with Lie Low.
- A late-game snowball at high Control.
- Too many inputs to any one meter.

### 2.11 Events (to be discussed next)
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

Public Order and Political Capital are costs and payments on the cards, not event tracks of their own. Starting Public Order still comes from district Unrest (2.10).

### 2b.10 Example events

*Minor:*
- **Tea Ration Revised** (City): every operative has -1 world MP today, unless you pay 1 PC "for morale".
- **Typewriter Ribbon Shortage** (Location): Paper cards cost +1 PC this mission. Countered by Requisition. Escalates to *Stationery Embargo*: no Forge or Duplicate cards for 2 days.
- **Queue Discipline Improves** (good, District): Unrest -1. "Residents now wait in silence."
- **The Clerk Takes Lunch** (Location): the clerk leaves the desk for 1 turn. You can't talk to them, but the desk and cabinet are unwatched.

*Major:*
- **Surprise Inspection, Sector 4** (City, 1-day warning): an Inspector arrives in your highest-Control district. Operatives there must Lie Low or Heat rises by 1, and any mission there gets an extra watcher. Countered by Audit Trail.
- **Petition Circulates** (District, the escalated back of *Murmurs in the Bread Line*): Unrest +1 per day until a Talker makes an Official Statement there, or an Enforcer confiscates it (which also adds +1 Heat).
- **Defector in the Ministry Canteen** (good): either take a Leverage token now, or get a free operative for 1 mission (+1 Heat if discovered).
- **Shift Change** (Location, scripted or known): the guard patrol doubles for 1 turn and every door relocks.

*Crisis:*
- **Committee of Inquiry** (Heat 10): either suspend one operative for 3 days or lose 5 PC, and the quota rises by 1 either way. "The Committee thanks you for your continued cooperation."
- **General Strike, District 3** (Unrest 5): the district is blocked and adjacent districts get a curfew, until a Persuasion-route mission there succeeds.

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
