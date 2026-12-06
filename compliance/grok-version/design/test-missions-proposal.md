# Compliance: proposed test-mission suite (Board-game-designer, 6 Dec 2026)

These are first-pass placeholders. NPC stat lines read Compliance % / Resolve / Tags. Each mission keeps the Persuasion, Documentation and Pressure routes unless noted.

## m01 – Form 14-B: Request for Voluntary Enthusiasm (Phase 2.1: NPC stats and Alert)
- **Premise:** The tenants of Block 7 must declare their enthusiasm for the new heating schedule (off) in writing, by Friday.
- **Site:** Municipal Housing Office on an 8×6 grid. The lobby has a queue rope, the service counter splits the room, the records room is behind it, the supervisor's office is in a corner, and a stairwell leads to the exit.
- **NPCs:**
  - Clerk Ostrova: 40 / L / Housing, Gossip
  - Supervisor Draskovic: 20 / H / Party. A Leverage token sits in his desk (an unpaid ration-debt ledger).
  - Tenant rep Hanna Vey (the organiser): 10 / M / Tenants, Influence 2
  - Guard: 60 / M / Security
- **Starting Alert:** 1
- **Win routes:**
  - Persuasion: site Compliance reaches 70%.
  - Documentation: Register 9-C countersigned by Draskovic.
  - Pressure: use the ledger as Leverage to make Draskovic order the declaration.
- **Tests:**
  - Observe revealing Resolve (Draskovic looks easy until he's Observed).
  - Risk-ladder shifts from Resolve and Leverage.
  - Alert rising through all three bands on failed actions.
  - Condition: a failed Pressure becomes a stairwell scuffle and the operative is Hurt.
  - Tags: Gossip spreads a failed action to adjacent NPCs.
- **Script:**
  - T1: the notice is posted.
  - T3: Draskovic goes to lunch, leaving his office unattended for 1 turn.
  - T5: a tenants' meeting convenes, giving Vey +1 Influence and lowering site Compliance by 10.
  - T6: the end.
- **Art:**
  - Portraits: Ostrova, Draskovic, Vey.
  - Props: rubber stamp, ration ledger, notice board.
  - Tiles: queue rope, service counter, filing cabinets.
  - Icons: the Alert bands (Calm, Suspicious, Alarmed).

## m02 – The Annual Wellness Inspection (Phase 2.2: cards and operatives)
- **Premise:** Mill No. 4 has recorded too much wellness in its canteen, and its union is the suspected cause.
- **Site:** State Textile Mill No. 4 canteen on a 10×8 grid. The canteen floor is in the centre, the kitchen is to the north (with the soup cauldron), the foreman's booth is up on a raised tile, the locker room is east, and the loading door is south.
- **Setup:** Pick 2 of the 3 hired operatives (Halloway, Kessler, Fennick; names are still placeholders). Each brings 2 role defaults, a signature card and 2 slots, and their wages are charged.
- **NPCs:**
  - Union organiser Petra Lind: 15 / H / Union, Influence 3
  - Cook: 50 / L / Kitchen, Gossip. The cook has access to the soup.
  - Foreman: 45 / M / Management
  - Two workers: 30 / L and 30 / M / Union
  - Guard: 60 / M / Security
- **Starting Alert:** 0
- **Win routes:**
  - Persuasion: win the canteen vote.
  - Documentation: a hygiene-violation report, signed by the cook.
  - Pressure: Detain Petra before her speech.
- **Poison:** Using the soup counts as a covert Pressure route. Petra becomes Hospitalised at the start of the next turn. At mission end there's a Discovery roll on the risk ladder (Mod); if she's discovered, Heat +3 later.
- **Tests:**
  - Choosing a loadout at setup.
  - Reusable, Exhaust and Single-use cards.
  - The limit of one card per operative.
  - Signature cards.
  - Poison's delayed effect.
  - Detain's Alert cost (+2).
  - The Hospitalised tag.
- **Script:**
  - T2: the lunch bell rings and all NPCs move to the canteen.
  - T4: Petra's speech lowers site Compliance by 15 unless she's interrupted, Detained or Hospitalised.
  - T6: shift change ends the mission.
- **Art:**
  - Portraits and signature card art for the 3 operatives.
  - Portraits: Petra, the cook, the foreman.
  - Props: soup cauldron, tannoy, time clock.
  - Tiles: canteen tables, loom-floor edge.
  - Card art: Poison, Detain, Observe, plus a card frame for each type (Reusable, Exhaust, Single-use).

## m03 – Quarterly Reallocation of Optimism (Phase 2.3: world map)
- **Premise:** The city's optimism quota has risen by 10%, and the Directorate expects it to be redistributed by Thursday.
- **World map:** 3 districts over 5 days.
  - Dockside: Unrest 3, Neutral
  - Civic Centre: Unrest 0, Cooperative
  - Tenement Row: Unrest 2, Hostile
- **Setup:** Starting wallet 18 PC, Heat 3.
- **Goal:** By day 5, have one more district at Cooperative while keeping Heat below 7.
- **Site mission (day 4):** Dockside Warehouse 3 on an 8×8 grid of crates and aisles, with a crane, an office and a quay edge. Starting Public Order is 4 (from Unrest 3), and starting Alert follows the Heat band.
  - Dock foreman: 35 / M / Dockers, Influence 2
  - Smuggler: 20 / L / Black Market. He holds a contraband ledger, which works as Leverage over the foreman.
  - Guard: 60 / M
- **Tests:**
  - Travel and squad assembly.
  - Every shared and specialist macro action.
  - Heat decay and Lie Low.
  - Unrest setting starting Public Order.
  - Control income and the Heat tax.
  - Wages and the Directorate loan.
  - Moving PC from the wallet into the mission budget at deployment.
- **Script:**
  - Day 1: the Directive "Optimism quota raised" is announced.
  - Day 3: the "Dock strike rumour" event. Dockside Unrest rises by 1 unless someone uses Patrol District or Cultivate Contact there.
  - Day 4: the forced deployment.
  - Day 5: tally.
- **Art:**
  - City map board and 3 district tiles.
  - Operative map tokens.
  - Trackers for Heat, Unrest and Control.
  - A PC wallet icon.
  - Warehouse tiles: crates, crane, quay.
  - Portraits: the foreman, the smuggler.

## m04 – Lost Property (Phase 2.4: event decks and a crisis)
- **Premise:** A classified dossier has been handed in to Lost Property. Reclaiming it would mean admitting it exists.
- **Site:** The Central Station concourse plus the Lost Property office, on a 12×8 grid. Ticket barriers split the map, the departures board runs along the north wall, the platforms are east, and the office has a hatch counter.
- **Setup:** Heat starts at 8, so the Inquiry warning is already live. If Heat hits 10, the Committee of Inquiry crisis fires mid-mission and the objective changes to "Remove the file before the Committee arrives (2 turns)".
- **NPCs:**
  - Lost Property clerk: 55 / L / Transit, Gossip
  - Stationmaster: 40 / H / Transit, Party, Influence 2
  - Foreign journalist (the organiser): 0 / H / Foreign. Detaining her costs +3 Heat.
  - Transport police (the guard): 70 / M / Security
  - Commuter crowd tokens
- **Starting Alert:** 2 (Suspicious)
- **Win routes:**
  - Persuasion: the stationmaster declares the dossier "never received".
  - Documentation: a forged claim ticket plus Register 9-C.
  - Pressure: Detain the journalist, at a heavy Heat cost.
- **Location deck (Transit):** 8 cards, including 2 blanks. They're drawn at Opposition and take effect next turn.
  - Delayed Train
  - Ticket Inspection
  - Pickpocket
  - Platform Change
  - Pigeon in the Rafters
  - Suspicious Package, a double-sided escalation card that becomes Station Lockdown if it's ignored
- **City deck:** 1 draw seeded by Heat (the Watched and Scrutinised cards).
- **Tests:** All three event layers, escalation, blank cards, Misfile and peek, and a crisis with its warning.
- **Script:**
  - T1: a train arrives, the crowd floods the concourse and Vision drops by 1.
  - T3: the tannoy calls "Will the owner of a brown briefcase…", raising Alert by 1 unless Paper has pre-filed.
  - T5: the journalist's train departs, so she leaves and her route closes.
  - T6: the end.
- **Art:**
  - Tiles: concourse, platforms.
  - Props: ticket barrier, departures board, briefcase.
  - Portraits: the journalist, the stationmaster, the transport police.
  - Event card frames: Minor/Major (double-sided) and Crisis.
  - Committee of Inquiry crisis art.
  - Card backs for the Transit and City decks.

## m05 – Exit Interview (Phase 2.5: consequence and personal cards)
- **Premise:** After 37 years of faithful filing, a retiring clerk remembers too much, and the Directorate would like to wish him farewell.
- **Site:** The Ministry staff social club during a retirement party, on a 9×7 grid. The function room is in the centre (with a banner and cake), the bar is west, then the cloakroom, the manager's office, and a back-alley exit.
- **Carry-over:** Earlier results seed the decks.
  - If Petra was Poisoned in m02, "Unanswered Questions" is added.
  - If the journalist was Detained in m04, "Foreign Press Enquiry" is added.
  - The wallet and Heat carry in from the campaign state.
- **Personal card:** Kessler's "Old Debts". The retiree was his first supervisor. If Kessler is chosen to act against Ivo, roll on the risk ladder (Resolve M). On a failure he refuses, and his card is exhausted for the mission.
- **NPCs:**
  - Retiree Ivo Marek: 25 / H / Ministry. He holds Leverage, because he knows the operatives' names.
  - His wife: 50 / L / Family
  - Ministry deputy: 60 / M / Party, Influence 2
  - Bartender: 40 / L / Gossip, Informant
  - Guard: 60 / M
- **Starting Alert:** 1
- **Win routes:**
  - Persuasion: Ivo signs a voluntary memory-relinquishment affidavit.
  - Documentation: Register 9-C reclassifies his transfer as "deceased, administrative error".
  - Pressure: Detain him, or use Sanitation, which gives the Disappeared tag and adds a heavy consequence card to the campaign.
- **Tests:**
  - Consequence cards from earlier choices entering the decks.
  - A personal operative card firing.
  - An operative refusing.
  - Sanitation and the Disappeared tag.
  - Full campaign carry-over.
- **Script:**
  - T1: the toast pulls everyone into the function room.
  - T3: Ivo's speech. Each turn he keeps talking raises Alert by 1 as he hints at names.
  - T5: his taxi arrives. If nothing is resolved, he leaves and the mission fails.
- **Art:**
  - Social club tiles.
  - A banner reading "37 Years of Faithful Filing".
  - Props: cake, taxi.
  - Portraits: Ivo, his wife, the deputy, the bartender.
  - Kessler's personal card art.
  - The consequence card frame.
  - A Disappeared tag icon.

## Coverage
- NPC stats, Observe, Leverage and Tags: m01, reused in all later missions.
- Condition: m01 (Hurt) and m02 (Hospitalised).
- Alert bands and the risk ladder: m01, then every mission.
- Loadout and signature cards: m02.
- Poison and Detain: m02, with Detain's Heat cost again in m04.
- World map, wallet and wages: m03.
- All three event layers plus a crisis: m04.
- Consequence and personal cards, plus Sanitation: m05.

The violent cards stay retired. Harm only happens through Poison, Detain and Sanitation.

**Suggestion:** Run m03–m05 as a mini-campaign, so that Phase 2.5's carry-over is tested with real saved state instead of faked flags.

## Consolidated art list (m01–m05, de-duplicated)

**Portraits (operatives):** Halloway (Talker), Kessler (Enforcer), Fennick (Scout). Their signature card art is listed under card art.

**Portraits (NPCs):**
- Clerk Ostrova
- Supervisor Draskovic
- Tenant rep Hanna Vey
- Union organiser Petra Lind
- Cook
- Mill foreman
- Dock foreman
- Smuggler
- Lost Property clerk
- Stationmaster
- Foreign journalist
- Retiree Ivo Marek
- Ivo's wife
- Ministry deputy
- Bartender

Generic guard types, reused across missions:
- Site guard
- Transport police

Generic crowd figures:
- Worker (×2 variants)
- Commuter crowd token

**Props:**
- Rubber stamp
- Ration-debt ledger
- Notice board
- Soup cauldron
- Tannoy
- Time clock
- Contraband ledger
- Brown briefcase / dossier
- Departures board
- Ticket barrier
- Retirement cake
- "37 Years of Faithful Filing" banner
- Taxi

**Tiles:**
- Housing office: queue rope, service counter, filing cabinets, stairwell
- Mill canteen: tables, kitchen, raised foreman's booth, loom-floor edge, loading door
- Warehouse: crates, aisles, crane, quay edge, office
- Station: concourse, platforms, Lost Property hatch counter
- Social club: function room, bar, cloakroom, back alley
- World map: city board plus 3 district tiles (Dockside, Civic Centre, Tenement Row)

**Card art:**
- Action cards: Poison, Detain, Observe, and Sanitation
- The 3 operatives' signature cards
- Kessler's personal card "Old Debts"
- Card frames:
  - Action card frames: Reusable, Exhaust, Single-use
  - Event card frames: Minor/Major (double-sided) and Crisis
  - Consequence card frame
- Committee of Inquiry crisis art
- Card backs: Transit location deck and City deck
- Event illustrations, which can come later:
  - Suspicious Package / Station Lockdown
  - Dock Strike Rumour
  - Unanswered Questions
  - Foreign Press Enquiry

**Icons:**
- Alert bands: Calm, Suspicious, Alarmed
- Heat, Unrest and Control trackers
- PC wallet
- Operative map tokens
- Status tags: Hurt, Hospitalised, Disappeared
- Leverage token
