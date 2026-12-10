# UI gaps art batch (drafts)

Drafts only. Nothing was written to `grok-version/assets/`. Source list: `ui-mockups/phase2/README.md`, section "Art placeholders for 2D Game Artist Bot (v3)" (rows at lines 180-187). Card names and text come from `design/Compliance-Design-Document.md` (including Update 2, U2.3, U2.5, U2.6) and `narrative/canon-note-01.md`. No superseded names are used ("Surprise Inspection, Sector 4", "General Strike, District 3", "An Old Debt" are not used). No name clashes with existing files in assets or in the m01-m04 drafts (checked by filename).

Conventions: portraits 720x960; tokens 256 with the cream ring (1024 masters in work/); card art 440x330; card backs 500x700. Painted, ink-outlined, muted palette, no baked-in text. The only insignia is the red star inside a gear (see weak spots). The new back has no footer or any words.

## New files
| File | Size | UI Bot list entry (UI README line) |
|---|---|---|
| portraits/op-solt-portrait.png | 720x960 | 182 "Portraits and tokens for Irena Solt and Mira Voss" (screen 02). Irena Solt, Paper clerk (U2.5, bgd-overlap 1.1): small woman, navy blouse, grey-green cardigan, hair pinned, spectacles on a chain, fountain pen she does not lend, forms with pencilled margin corrections. |
| portraits/op-voss-portrait.png | 720x960 | Same entry. Mira Voss, Paper forger (1.2): thin woman, worn brown jacket, ink-stained fingers, jeweller's loupe on a cord, unlit cigarette, one small tin. |
| tokens/op-solt.png | 256x256 RGBA, circular alpha | Same entry. Naming follows the existing `op-*` tokens in assets (for example `op-halloway.png`, `op-paper.png`). 1024 master: `work/tok_op-solt_1024.png`. |
| tokens/op-voss.png | 256x256 RGBA | Same entry. Master: `work/tok_op-voss_1024.png`. |
| cards/card_back_warehouse_deck.png | 500x700 | 184 "m03 Warehouse / site location deck back". Same builder as the m04 City/Transit backs (cream stock, zig-zag border, rivets, ring roundel); ochre-amber, with a dockside warehouse and gantry-crane roundel. Not a duplicate of Transit: Warehouse 3 is the m03 site, Transit is m04. |
| cards/card_art_tea_ration_revised.png | 440x330 | 183 "Tea Ration" = *Tea Ration Revised* (City, Minor, doc 2b.10). Canteen hatch, thin tea, two sugar lumps, a morale tin. |
| cards/card_art_petition_to_the_ministry.png | 440x330 | 183 *Petition to the Ministry* (Civic Centre, U2.3). Long petition of identical tidy squiggles on a Ministry desk. |
| cards/card_art_general_strike_dockside.png | 440x330 | 183 "General Strike" = *General Strike, Dockside* (Crisis; in-world "Unscheduled Rest Period"). Still cranes, chained gate, dockers idle. |
| cards/card_art_surprise_inspection_civic_centre.png | 440x330 | 183 "Surprise Inspection" = *Surprise Inspection, Civic Centre* (Major). Two inspectors at the door, clerks hiding files. |
| cards/card_art_dock_strike_rumour.png | 440x330 | 183 *Dock Strike Rumour* (Dockside protest, U2.3). Quiet huddle, folded note, foreman watching. |
| cards/card_art_heating_schedule_query.png | 440x330 | 183 *Heating Schedule Query* (Tenement Row). Cold radiator, caretaker's hatch with a contributions tin. |
| cards/card_art_a_favour_outstanding.png | 440x330 | 183 *A Favour Outstanding* (personal event, U2.6; replaces An Old Debt). Kitchen table laid for two, empty chair with a camel jacket, silent telephone. |
| cards/card_art_defector_in_the_ministry_canteen.png | 440x330 | 183 "Defector" = *Defector in the Ministry Canteen* (Major, good). Nervous official, folder under his tray. |
| cards/card_art_clerk_takes_lunch.png | 440x330 | 183 "Clerk Takes Lunch" = *The Clerk Takes Lunch* (Location, Minor). Empty chair, sandwich, open filing drawer. |
| cards/card_art_queue_discipline_improves.png | 440x330 | 183 "Queue Discipline" = *Queue Discipline Improves* (good, District: "Residents now wait in silence"). Silent, evenly spaced queue and a warden. |
| cards/card_art_radio_report.png | 440x330 | 186 m03 card art: *Radio Report* (Scout, Both). Scout on a rooftop with a field radio, three areas of the city in view. The only one of the five m03 cards that was missing. |
| contact_sheet.png | 2000x2120 | Everything above. |

## Skipped: already exist (UI Bot's README has not caught up)
| UI Bot list entry | Existing file | Note |
|---|---|---|
| 187 `npc-guard-portrait.png` 720x960 | `grok-version/assets/portraits/npc-guard-portrait.png` (720x960); draft `art-drafts/phase2/m03/npc-guard-portrait.png` | Byte-identical. Not repainted. |
| 185 Action card back (exhausted pile) 500x700 | `grok-version/assets/cards/card_back_action.png` (500x700); draft `m03/card_back_action.png` | Byte-identical. Olive back, red star in a gear. Not repainted. |
| 186 Present Directive | `grok-version/assets/cards/card_art_present_directive.png` | In assets. |
| 186 Reassure the Queue | `grok-version/assets/cards/card_art_reassure_the_queue.png` | In assets. |
| 186 Offer Stipend | `grok-version/assets/cards/card_art_offer_stipend.png` | In assets. |
| 186 Call in a Favour | `grok-version/assets/cards/card_art_call_in_a_favour.png` | In assets. |
| 183 exceptions: Committee of Inquiry, Suspicious Package, Station Lockdown | `art-drafts/phase2/m04/cards/card_art_committee_of_inquiry.png`, `card_art_suspicious_package.png`, `card_art_station_lockdown.png` | UI Bot already excludes these. m04 drafts. |
| City and Transit backs | `art-drafts/phase2/m04/cards/card_back_city_deck.png`, `card_back_transit_deck.png` | m04 drafts. Neither replaces the Warehouse back. |
| Also in the table, not requested: NPC portrait (Draskovic) 76x76; board map art | `grok-version/assets/portraits/npc-draskovic-portrait.png` (720x960; the 76x76 is the UI's crop); `art-drafts/phase2/m03/board_optionA.png` / `board_optionB.png` | Nothing to paint. |

## Grok Bot's own calls
- Operatives are named `op-solt` / `op-voss` (tokens) and `op-solt-portrait` / `op-voss-portrait` (portraits). Existing operative concept art is `op-*-full.png` at 720x1280; I made 720x960 portraits because UI Bot's list asks for that size, and did not make 720x1280 concept files.
- The Warehouse back is a new third-colour (ochre-amber) member of the family; the emblem roundel was painted to match the City/Transit emblems and run through the same card-back builder.
- Card art file names use the full doc names with the district where U2.3 requires it (for example `general_strike_dockside`).
- Defector, Dock Strike Rumour, Queue Discipline Improves and A Favour Outstanding were each painted twice: the first versions had a dark rounded vignette frame, a plain red-star cap badge and a smiling man (the favour card). The second versions fixed those. First versions are kept only as raws in `work/raw/` (`*_try1*`).

## Weak spots and questions
- Solt's forms and some seals show pseudo-handwriting squiggles and a small red round seal. None of it is legible, but the seal is a ring with a star-like mark rather than a clear star in a gear. Same for the petition's signature rows.
- Voss's loupe reads a little like small binoculars, and her tin is an open round tin rather than a flat stamp tin.
- Several event faces (inspection, favour, defector, canteen worker) share the same painted moustache-and-hair model as Halloway; this is the house style of the existing card art.
- Radio Report's scout wears a parka and carries a camera, so a reader may take her for a named operative; she is not labelled.
- Footers: none of these files has a footer. If frames are placed over the card art, the reprinted frames in `m04/frames_renamed/` already say "Directorate of Harmonious Outcomes".
- Question: should the Warehouse deck back be named by site type (`card_back_warehouse_deck`) or by deck (location)? The Transit back from m04 is named by deck colour/site, so the same pattern was used.

## Rebuild
From this folder: `python3 work/build.py` (portraits, tokens, card art, warehouse back), `python3 work/contact.py`. Raw generations are in `work/raw/`.
