# m04 "Lost Property" art batch (drafts)

Drafts only. Nothing was written to `grok-version/assets/`. No filename clashes with existing assets (checked by name across all asset folders).

## What m04 needs (from design/test-missions-proposal.md, m04 section, and UI Bot's m03 mocks)
- Site (grid updated in update 4): Central Station concourse + Lost Property office on a **12x9** grid (was 12x8; a ninth track row was added so the 2x5 carriage plus 2x4 locomotive sit fully on the board). Ticket barriers split the map, the departures board is on the north wall, platforms are east, the office has a hatch counter.
- NPCs: Lost Property clerk, stationmaster, foreign journalist (organiser), transport police (guard), commuter crowd tokens.
- Art list in the doc: tiles (concourse, platforms), props (ticket barrier, departures board, briefcase), portraits (journalist, stationmaster, transport police), event card frames (Minor/Major double-sided, Crisis), Committee of Inquiry crisis art, card backs for the Transit and City decks.
- Also needed by the script and win routes: Suspicious Package / Station Lockdown (double-sided) art, a forged claim ticket and Register 9-C (Documentation route), the clerk (portrait + token) and a crowd token.
- No icons or world-map pieces are named for m04, so none were made.
- No m04 level data exists in `grok-version/` yet (only the tutorial mission), so the layout in `preview_layout.png` is my proposal.

## Conventions followed
Portraits 720x960; tokens 256 with cream ring (1024 masters in work/); props 192; tiles at 128 per cell; 3/4 pieces bottom-aligned and at most 161 px tall (33 px overhang); card art 440x330; card backs/frames 500x700. No baked-in text in generated art, only the fictional red star in a gear. Frames carry printed words only where the m02 action frames already do.

## Placement notes for UI Bot
- UI Bot's board scales the 128 art to 64 px/cell, with tile art as absolutely positioned images and 3/4 props bottom-anchored with z-index by row. These tiles follow that: flat pieces fill the cell, 3/4 pieces anchor to the bottom of their cell.
- Wall pieces run pilaster-centre to pilaster-centre, so plain/window/lamp/doors can be placed in any order and snap. The north wall row overhangs 33 px above the board (the preview adds that margin).
- Floors are seamless (concourse/platform/office 256, repeat as a CSS background); the platform edge has the track on its right.
- Ticket barrier line is vertical (N-S, col 6 in the preview): rail_v pieces plus transparent gates (closed/open).
- Hatch counter = existing service_counter end_left + hatch 2x1 + existing end_right.


## Grid (for Code Monkey 1) — current, 12x9, walls in option C (update 4)
**Retired in update 4** (moved to `old_34/`, not deleted): all `tile_partition_*`, all `tile_station_wall_*` and `tile_departures_board_3x1`. Table rows further down that describe them are history; the final set is in "Update 4".
- **Cells:** 12 columns × 9 rows, 128 px per cell. Column 0 / row 0 is the north-west corner. **Row 0 is now a floor row** (the station wall is an edge wall on the north edge of row 0), so every object that stood on old row r (r ≥ 1) now stands on row r-1; the 9th row (row 8) is extra concourse/platform floor and the barrier line was extended to it. Train, track and platform columns are unchanged.
- **Canvas:** 1536×1196 = 12×128 wide, 9×128 + **44 px** top margin (the station wall band, 30 px cap lift + half its 26 px thickness, hangs 43 px above the north edge). UI Bot scales to 64 px/cell: playable 768×576 plus a 22 px top margin.
- **Walls (all edge walls, centre line on the cell edge, see "Wall-edge note" in Update 4):**
  - North edge of row 0, cols 0–9: station band. Plain at cols 0, 3, 4, 5; window at 1, 2, 6, 7, 9; closed street double doors at col 8. Free east end (post) at x = 1280. Nothing over the track (cols 10–11).
  - East edge of col 3 (x = 512), rows 0–2: partition. Row 0 wall (ends in a south end face), row 1 side door (opens west into the office), row 2 wall.
  - South edge of row 2 (y = 3·128), cols 0–3: partition. Col 0 door (opens south), cols 1–2 hatch band, col 3 plain, corner post at the SE (x = 512).
  - No wall on the west (board edge) or around the concourse.
- **Furniture/cells:** departures board is a freestanding 2×1 prop on cols 4–5, row 0 (blocks those 2 cells). Shelves 4×1 on cols 0–3, row 0. Hatch counter on row 2 (hatch 2×1 on cols 1–2, existing `service_counter_end_right` on col 3; col 0 is the door cell).
- **Office (parquet):** cols 0–3, rows 0–2.
- **Concourse floor:** cols 0–6 (except the office), rows 0–8. **Ticket barrier:** col 6, rows 0–8 (`end_top` at row 0, `end` at row 8). Ticket booth col 5, row 5.
- **Platform floor:** cols 7–8, rows 0–8. **Platform edge:** col 9, rows 0–8 (track on its right). **Track bed:** cols 10–11, rows 0–8.
- **Train:** carriage cols 10–11, rows 0–4 (2×5, 256×640); locomotive cols 10–11, rows 5–8 (2×4, 256×512); they couple at the row 4/5 boundary.

## Files
| File | Size | Purpose |
|---|---|---|
| portraits/npc-journalist-portrait.png | 720x960 | Foreign journalist (the organiser, 0/H, Foreign). Trench coat, camera, mustard scarf, blank press badge. |
| portraits/npc-lost-property-clerk-portrait.png | 720x960 | Lost Property clerk (55/L, Transit, Gossip). Bald, glasses pushed up, umbrella with a blank tag, finger by his nose. |
| portraits/npc-stationmaster-portrait.png | 720x960 | Stationmaster (40/H, Transit, Party, Influence 2). Green double-breasted uniform, red-band cap with star-in-gear badge, signal paddle. |
| portraits/npc-transport-police-portrait.png | 720x960 | Transport police (the guard, 70/M, Security). Blue-band cap, greatcoat, white cross-belt, truncheon, whistle. |
| tokens/npc-commuters.png | 256x256 | "Commuter crowd" token: three commuters (flat cap + suitcase, headscarf + shopping bag, fur hat + newspaper). Distinct from the existing npc-group. |
| tokens/npc-journalist.png | 256x256 | Map token. |
| tokens/npc-lost-property-clerk.png | 256x256 | Map token, cream ring (1024 master in work/). |
| tokens/npc-stationmaster.png | 256x256 | Map token. |
| tokens/npc-transport-police.png | 256x256 | Map token. |
| props/brown_briefcase.png | 192x192 | The dossier briefcase (tannoy call, Suspicious Package). Wax seal shows only the star-in-gear. |
| props/claim_ticket.png | 192x192 | Claim ticket for the Documentation route (no writing; star-in-gear stamp). |
| props/departures_board.png | 192x192 | Departures board, blank amber slots (UI/game prints destinations). Hanging, chains. |
| props/register_9c.png | 192x192 | Register 9-C ledger, blank label plate for the game to label. |
| props/ticket_barrier.png | 192x192 | Ticket barrier gate (turnstile pair), 3/4 view. Prop/icon use; the tile versions are tile_ticket_gate_*. |
| tiles/tile_barrier_rail_h_plain.png | 128x128 | Horizontal railing section, front-on. |
| tiles/tile_barrier_rail_h_post_left.png | 128x128 | Horizontal railing with lamp post on the left end. |
| tiles/tile_barrier_rail_h_post_right.png | 128x128 | Horizontal railing with lamp post on the right end. |
| tiles/tile_bench_2x1.png | 256x128 | Waiting-hall bench, 2 cells wide. |
| tiles/tile_departures_board_3x1.png | 384x161 | Departures board hung on three plain wall cells (wall piece 3x1). |
| tiles/tile_floor_office.png | 256x256 | Seamless Lost Property office parquet, 2x2 cells. |
| tiles/tile_floor_platform.png | 256x256 | Seamless platform concrete slabs, 2x2 cells. |
| tiles/tile_hatch_counter_4x1.png | 512x128 | Assembled hatch counter: existing service_counter end_left + new hatch 2x1 + existing end_right (the two end pieces are copied from assets for the preview only; do not re-import them). |
| tiles/tile_hatch_counter_hatch_2x1.png | 256x128 | Lost Property hatch: roller-grille opening, bell, claim-slip spike. Same camera and scale as the service counter. |
| tiles/tile_litter_bin.png | 128x128 | Litter bin. |
| tiles/tile_luggage_pile_1.png | 128x128 | Abandoned luggage: stacked suitcases + coat. |
| tiles/tile_luggage_pile_2.png | 128x128 | Cabin trunk + hatbox. |
| tiles/tile_luggage_pile_3.png | 128x132 | Newspapers, parcels, rucksack. |
| tiles/tile_luggage_pile_4.png | 128x128 | Box, string bag with loaf, basket, thermos. |
| tiles/tile_luggage_trolley.png | 128x158 | Luggage trolley. |
| tiles/tile_platform_edge.png | 128x128 | Platform edge: slab + worn yellow safety band + coping shadow. Track is on the RIGHT of the tile; rotate for other directions. |
| tiles/tile_station_wall_doors.png | 128x161 | Station wall with double doors (platform / street access). |
| tiles/tile_station_wall_plain.png | 128x161 | Station wall mid piece (3/4, opaque, pilaster centre to pilaster centre so any order snaps). |
| tiles/tile_station_wall_window_a.png | 128x161 | Station wall with arched window. |
| tiles/tile_station_wall_window_b.png | 128x161 | Station wall with arched window (second variant). |
| tiles/tile_station_wall_window_lamp.png | 128x161 | Station wall with window and a lamp on its left pilaster. |
| tiles/tile_ticket_booth.png | 128x161 | Ticket inspector booth, 3/4. |
| tiles/tile_track_bed_2x2.png | 256x256 | Track bed (2 cells wide), repeats vertically (6 sleepers per tile). |
| cards/card_art_committee_of_inquiry.png | 440x330 | Crisis art: three identical officials, central band holds the faces (UI crops to a ~234x70 strip). Not baked text. |
| cards/card_art_station_lockdown.png | 440x330 | Back of the double-sided escalation card (Major). A stray poster on the left wall was painted out. |
| cards/card_art_suspicious_package.png | 440x330 | Front of the double-sided escalation card (Minor). |
| cards/card_back_city_deck.png | 500x700 | City deck back: brick red, skyline roundel, no words. |
| cards/card_back_transit_deck.png | 500x700 | Transit (location) deck back: slate blue, locomotive wheel roundel, no words. |
| cards/card_frame_event_crisis.png | 500x700 | Event frame, Crisis (brick, hazard-stripe border). |
| cards/card_frame_event_major.png | 500x700 | Event frame, Major (amber). |
| cards/card_frame_event_minor.png | 500x700 | Event frame, Minor (grey). Same layout and art window as the action frames (440x330 at 30,96). |
| mock_event_cards.png | 1560x700 | Frames + art composited (mock only). |

## Update 1 (Jeff's feedback on the first drafts) - still drafts, nothing in grok-version/assets
Replaced files keep the old version as `*_v1.png`. Event card frames (Minor/Major/Crisis) and `npc-commuters` are unchanged, as asked.

| File | Size | Purpose |
|---|---|---|
| tiles/tile_train_carriage_2x5.png | 256x640 | Passenger carriage roof, top-down, 2 wide x 5 long, transparent: flat roof with central walkway, panel seams, rivet lines, 3 mushroom ventilators, gutters and pipe runs. Olive/cream/red livery edges. Built from two crops of one painting, cross-faded, about 8% shorter than natural. |
| tiles/tile_train_locomotive_2x3.png | 256x384 | SUPERSEDED in update 2 by `tile_train_locomotive_2x4.png`; the 2x3 is NOT part of the final set (kept as `tile_train_locomotive_2x3_v2.png` for reference). |
| tiles/tile_barrier_rail_v_plain.png | 128x128 | Barrier rail, vertical (N-S), thicker (34 px wide, was 14): brass handrail, steel cross-bars and tie plates, post caps. REPLACES v1. |
| tiles/tile_barrier_rail_v_end.png | 128x128 | Barrier rail end, lamp at the bottom end. REPLACES v1. |
| tiles/tile_barrier_rail_v_end_top.png | 128x128 | NEW: barrier rail end, lamp at the top end (no more flipping). |
| tiles/tile_ticket_gate_closed.png | 128x160 | Ticket gate, closed: just the two pillars and flaps with a soft shadow on a transparent background, so it sits on any floor. 128x160 (32 px overhang). REPLACES v1 (which carried a grey lane). |
| tiles/tile_ticket_gate_open.png | 128x160 | Ticket gate, open. REPLACES v1. |
| tiles/tile_floor_concourse.png | 384x384 | Concourse floor, lower contrast (contrast cut to ~40%), 6x6 squares so it repeats every 3 cells instead of 2, still seamless on the joints. 384x384. REPLACES v1 (256). |
| tiles/tile_lost_shelves_1.png | 128x161 | Shelving 1, natural proportions (no squashing), 110x161 inside a 128 cell. REPLACES v1. |
| tiles/tile_lost_shelves_2.png | 128x161 | Shelving 2, natural proportions. REPLACES v1. |
| tiles/tile_lost_shelves_3.png | 128x161 | Shelving 3, natural proportions. REPLACES v1. |
| tiles/tile_lost_shelves_4.png | 128x161 | Shelving 4, natural proportions. REPLACES v1. |
| tiles/tile_lost_shelves_4x1.png | 512x161 | SUPERSEDED in update 2 (gap-free continuous run); this row describes the v2 file. |
| tiles/tile_partition_h_straight.png | 128x157 | Office partition, straight horizontal run: dark wood dado, frosted pale-green glass, wood mullions, moulded cap. Same 3/4 camera and bottom-aligned convention as the station walls. |
| tiles/tile_partition_h_end_left.png | 128x157 | Partition run end (finished end face on the LEFT). |
| tiles/tile_partition_h_end_right.png | 128x157 | Partition run end (finished end face on the RIGHT). |
| tiles/tile_partition_door.png | 128x157 | Partition with a framed door (frosted pane, brass handle, lintel) and glass side panels. |
| tiles/tile_partition_v_straight.png | 128x157 | SUPERSEDED in update 2 (the stacked-post column is kept as `_v2`). |
| tiles/tile_partition_corner_se.png | 128x157 | Corner: the run comes from the WEST and the wall continues NORTH (south-east corner of a room). |
| tiles/tile_partition_corner_sw.png | 128x157 | Corner: the run goes EAST and the wall continues NORTH (south-west corner). |
| tiles/tile_partition_t_north.png | 128x157 | RETIRED in update 2 (kept as `tile_partition_t_north_v2.png`; a T needs no piece because the horizontal wall hides the vertical stub). |
| cards/card_face_blank_transit.png | 500x700 | Painted blank face for the Transit deck: deck-blue frame, locomotive roundel faded on a paper wash, ribbon NO EVENT, empty name plate and rules box. GROK BOT CALL. |
| cards/card_face_blank_city.png | 500x700 | Painted blank face for the City deck, same family in brick red (did not exist). GROK BOT CALL. |
| preview_layout.png | 1536x1057 | REFRESHED: 12x8 station with the new pieces. Office bounded by the station wall (north), partition column on col 4, SE corner and a framed door on the south run next to the hatch counter; carriage rows 0-4 and locomotive rows 5-7 coupled on the track (cols 10-11). |
| preview_layout_no_train.png | 1536x1057 | Refreshed, train gone. |
| contact_sheet_update.png | 2000x3703 | Changed and new pieces only, new beside v1. |
| contact_sheet.png | 2000x4856 | Regenerated: everything current. |
| tiles/tile_barrier_rail_v_end_v1.png | 128x128 | Previous version, kept for reference. |
| tiles/tile_barrier_rail_v_plain_v1.png | 128x128 | Previous version, kept for reference. |
| tiles/tile_floor_concourse_v1.png | 256x256 | Previous version, kept for reference. |
| tiles/tile_lost_shelves_1_v1.png | 128x161 | Previous version, kept for reference. |
| tiles/tile_lost_shelves_2_v1.png | 128x161 | Previous version, kept for reference. |
| tiles/tile_lost_shelves_3_v1.png | 128x161 | Previous version, kept for reference. |
| tiles/tile_lost_shelves_4_v1.png | 128x161 | Previous version, kept for reference. |
| tiles/tile_lost_shelves_4x1_v1.png | 512x161 | Previous version, kept for reference. |
| tiles/tile_ticket_gate_closed_v1.png | 128x160 | Previous version, kept for reference. |
| tiles/tile_ticket_gate_open_v1.png | 128x160 | Previous version, kept for reference. |
| tiles/tile_train_carriage_2x7_v1.png | 256x896 | Previous version, kept for reference. |
| preview_layout_v1.png | 1536x1057 | Previous version, kept for reference. |
| preview_layout_no_train_v1.png | 1536x1057 | Previous version, kept for reference. |
| contact_sheet_v1.png | 2000x4451 | Previous version, kept for reference. |

### Grok Bot's own calls (for Jeff to confirm)
- Barrier line stays at column 6 in the preview.
- Blank card faces: `card_face_blank_transit.png` (500x700) made to match the City deck's painted style, and `card_face_blank_city.png` added because none existed. They use the event-frame layout with the deck colour and a faded deck roundel; the ribbon reads NO EVENT (printed word, like the frames).
- Partition door sits in the south run next to the hatch counter, (update 1 built the vertical east wall from stacked end-on column pieces; replaced in update 2 by the continuous vertical wall).


## Update 2 (Jeff's answers on the m04 fixes) - still drafts, nothing in grok-version/assets
Replaced files keep the old version as `*_v2.png`. Accepted by Jeff and unchanged: barrier line at column 6, NO EVENT blank faces.

| File | Size | Purpose |
|---|---|---|
| tiles/tile_train_locomotive_2x4.png | 256x512 | NEW. Locomotive roof, top-down, 2x4, at natural length: uniform scale 0.79 from the painted body (cab, hood/fan and nose sections cross-faded), no squeeze. Replaces the 2x3, which is dropped from the final set. |
| tiles/tile_partition_v_straight.png | 128x157 | NEW (replaces the stacked-post column): vertical N-S partition run, seen as a wall-top cap strip (X 36-50) with the west (office) face beside it (X 50-94), 128 long so it joins edge to edge with no seams. |
| tiles/tile_partition_v_door.png | 128x157 | NEW: side door in the vertical wall (door piece, same projection). |
| tiles/tile_partition_v_end_south.png | 128x157 | NEW: free south end with an end strip. |
| tiles/tile_partition_v_end_north.png | 128x157 | NEW: free north end with an end strip. |
| tiles/tile_partition_corner_se.png | 128x157 | REPLACED: horizontal run from the west ends in a right post at X 80-94, flush with the vertical wall's east edge. |
| tiles/tile_partition_corner_sw.png | 128x157 | REPLACED: a left post at X 36-50 with the run continuing east. |
| tiles/tile_lost_shelves_4x1.png | 512x161 | REPLACED: one continuous painted run of four bays with shared uprights and a continuous top plate, no gaps. |
| tiles/tile_lost_shelves_1..4.png | 128x161 | REPLACED: now the four quarters of that run, so single units butt together without gaps too. |
| tiles/tile_hatch_counter_hatch_2x1.png | 256x128 | REPLACED: strip rows 26-101 like the existing end pieces (was ~4 px taller) and brightness gain 0.80 (mean RGB 64,52,43 / 57,46,38 against 60,47,38 / 56,43,34 on the existing ends). |
| tiles/tile_hatch_counter_4x1.png | 512x128 | REPLACED: rebuilt with the new hatch. |
| cards/card_art_station_lockdown.png | 440x330 | REPLACED: the rectangular wall patch on the left is gone; the poster is repainted out of the original generation with a smooth fill plus matching wall grain (and the small sign on the right is filled too). |
| cards/card_frame_event_{minor,major,crisis}.png | 500x700 | REPRINTED with footer `DIRECTORATE OF HARMONIOUS OUTCOMES  .  EVENT BULLETIN` (old: `_v2`). |
| cards/card_face_blank_{city,transit}.png | 500x700 | REPRINTED the same way (they carry the same footer; old: `_v2`). |
| frames_renamed/ | 500x700 | All ten reprinted frames/faces under their original filenames: 5 action frames (the m02 sources, which are also in assets/cards, were NOT touched), 3 event frames, 2 blank faces; plus `mock_card_sig_halloway.png` with the decided Carbon Copy rules text. |
| frames_before_after.png | 2560x948 | Each reprinted frame old beside new, with a zoom on the footer. |
| mock_event_cards.png | 1560x700 | Rebuilt with the new frames and lockdown art (old: `mock_event_cards_v2.png`). |
| check_sheet_update2.png | 2000x4970 | Only the changed pieces, each next to the old version, plus the Halloway mock and previews. |
| preview_layout.png / preview_layout_no_train.png | 1536x1057 | REFRESHED (old: `_v2`). |
| contact_sheet.png | 2000x4856 | Regenerated (old: `contact_sheet_v2.png`). |

Old versions kept: `tile_train_locomotive_2x3_v2`, `tile_lost_shelves_1..4_v2`, `tile_lost_shelves_4x1_v2`, `tile_hatch_counter_hatch_2x1_v2`, `tile_hatch_counter_4x1_v2`, `tile_partition_v_straight_v2`, `tile_partition_corner_se_v2`, `tile_partition_corner_sw_v2`, `tile_partition_t_north_v2`, `card_art_station_lockdown_v2`, `card_frame_event_*_v2`, `card_face_blank_*_v2`, `mock_event_cards_v2`, `preview_layout_v2`, `preview_layout_no_train_v2`, `contact_sheet_v2`.

### Footer rename (Directorate of Harmonious Outcomes)
The frames were re-rendered from the ORIGINAL builder (`../m02/work/cards.py` head, plus the `work/blank.py` event patches, collected in `work/frames_rename.py`). Before changing the text, the script rebuilt all ten files from code and they matched the existing PNGs pixel for pixel (the Crisis hazard border was rebuilt from measured stripe geometry), so only the footer string differs. The new name fits the same footer at the same size and tracking (it ends at x=451 of a 470 px box), no scaling needed. `../m02/work/cards.py` now carries the new footer and the decided Carbon Copy text.

### Grok Bot's own calls in update 2 (for Jeff to confirm)
- Train fit: a 2x5 carriage plus 2x4 locomotive is 9 rows on an 8-row board. In the preview the locomotive sits on rows 4-7 (nose at the south edge) and the carriage runs off the NORTH edge of the board (rows -1 to 3, clipped by the canvas); they couple at the row 3/4 boundary. The track bed already runs to the top. Alternative: add a ninth track row.
- Vertical partition: a north-south wall is edge-on in a strict 3/4 view, so the office side wall is drawn "unfolded": the front elevation turned 90 degrees and squeezed to 44 px, beside a wall-top cap strip. It is a drawing cheat, not a true projection. The office side door is the door piece in the same projection.
- The T junction was retired (not needed); corners are composed from the straight piece plus a post.
- Shelf run: closed the gaps by painting one continuous run. Its bays are about 7% wider than the old single units (stretched to the 512x161 cell), which is the only distortion.
- The blank card faces carry the same footer as the frames, so they were reprinted too (10 files rather than 8).



## Update 3 (Jeff's answers on the m04 check batch) - still drafts, nothing in grok-version/assets
m04 is **not finalised**. Jeff wants to compare wall styles first; a separate job in `art-drafts/phase2/walls/` is handling that, so the station wall design in this folder is unchanged.

| File | Size | Purpose |
|---|---|---|
| preview_layout.png | 1536x1185 | REFRESHED: 12x9 station. Ninth track row added so the 2x5 carriage + 2x4 locomotive sit fully on the board, coupled, with nothing clipped. Previous 12x8 preview kept as `preview_layout_v3.png`. |
| preview_layout_no_train.png | 1536x1185 | Same grid, train gone. Previous kept as `preview_layout_no_train_v3.png`. |
| cards/card_art_station_lockdown.png | 440x330 | The faint horizontal grain seam (~100 px above the policeman's cap, from mirrored grain tiling) is removed. Rebuilt from the original generation with a soft-edged inpaint and non-repeating grain. Previous kept as `card_art_station_lockdown_v3.png` (the rectangular-patch version remains `_v2`). |
| mock_event_cards.png | 1560x700 | Rebuilt with the seam-free lockdown art. Previous kept as `mock_event_cards_v3.png`. |
| contact_sheet.png | (regenerated) | Includes the 12x9 preview. Previous kept as `contact_sheet_v3.png`. |

**Frame reprint, approved but not copied:** Jeff approved replacing the five action frames in `grok-version/assets/cards/` (`card_frame_exhaust.png`, `card_frame_exhaust_once_per_mission.png`, `card_frame_exhaust_recharge3.png`, `card_frame_reusable.png`, `card_frame_single.png`) with the renamed versions in `frames_renamed/` when m04 is finalised. They have **not** been copied yet.

**Partition join:** the top of the vertical partition no longer covers the station wall base at row 0. The north cell is `tile_partition_v_end_north`, and the preview clips any partition paint to the row 0/1 cell line so the wall butts the station wall instead of sitting in front of it. The partition's drawing style itself is unchanged (Jeff is comparing wall styles separately).

### Notes for UI Bot
- Gates are now transparent sprites 128x160 (32 px overhang, bottom-aligned). Rails are 128x128 with a 34 px wide body, centred.
- Train pieces are flat top-down sprites that butt end to end: carriage 256x640 then locomotive 256x512 (update 2; was 256x384), cab end of the locomotive touching the carriage. The board is 12x9; the 9-row train (carriage rows 0-4, locomotive rows 5-8) sits fully on the track (cols 10-11, rows 0-8). The north wall is not drawn over cols 10-11. See **Grid (for Code Monkey 1)** above.
- Concourse floor is now a 384 repeat (3x3 cells) in the preview; use 384 as the CSS background-size.
- Partition pieces are 128x157, bottom-aligned, z-order by row like the station walls.

## Update 4: walls in option C (Jeff's pick) - still drafts, nothing in grok-version/assets
Jeff chose option C (low raised walls). Option B (top-down) is cancelled; no top-down conversions were made. m04 is **not finalised** until Jeff OKs the new preview and `check_sheet_walls_c.png`.

| File | Size | Purpose |
|---|---|---|
| tiles/tile_wall_low_station_h.png | 128x56 | Station band, plain: stone cap (26) + green-tiled dado face (30). |
| tiles/tile_wall_low_station_window_h.png | 128x56 | Station band with a glass strip in the cap. |
| tiles/tile_wall_low_station_door_double_h.png | 128x56 | Station band with closed double oak doors painted into the face (street entrance). Replaces the old open-gap draft. |
| tiles/tile_wall_low_station_post.png | 26x56 | Free end of the station band (east end at x = 1280). |
| tiles/tile_wall_low_partition_h.png | 128x48 | Partition band, E-W: wood cap (18) + glazed dado face (30). |
| tiles/tile_wall_low_partition_hatch_h.png | 128x48 | Partition band over the hatch counter (cap slightly lighter, 7% only). |
| tiles/tile_wall_low_partition_v.png | 18x128 | Partition, N-S, plain cap. |
| tiles/tile_wall_low_partition_v_end_s.png | 18x128 | Partition, N-S, with the 30 px south end face in its last rows (use where a run ends in open space or at a door). |
| tiles/tile_wall_low_partition_post.png | 18x48 | Corner / free-end post (cap square + end face). |
| tiles/tile_wall_low_door_h_open_south.png | 128x176 | Door in an E-W partition: terrazzo threshold, dashed swing arc on the floor and a panelled oak leaf ajar at 55 degrees (top, broad face, knob). Hinge west jamb. |
| tiles/tile_wall_low_door_v_open_west.png | 139x158 | Door in a N-S partition: same leaf ajar at 68 degrees, hinge on the north jamb, swings west. |
| tiles/tile_departures_board_stand_2x1.png | 256x158 | NEW prop: freestanding departures board (the painted amber-slot panel on two steel legs, top lip, feet, soft shadow). Blank slots, only the star in a gear. 2 cells wide, bottom-aligned to its row. Replaces the wall-hung 3x1. |
| preview_layout.png | 1536x1196 | REFRESHED: 12x9, walls in C, row 0 is floor. Old: `preview_layout_v4.png`. |
| preview_layout_no_train.png | 1536x1196 | Same, train gone. Old: `preview_layout_no_train_v4.png`. |
| check_sheet_walls_c.png | 1900x2431 | New wall pieces, departures board prop, doors, and before/after of the two weak spots. |
| old_34/ | | 21 retired files: `tile_partition_*` (16), `tile_station_wall_*` (5), `tile_departures_board_3x1`. |

`props/departures_board.png` (192x192, hung with chains) stays only as an icon; it no longer matches the in-world board and is not in the finalise list.

### Wall-edge note for Code Monkey 1 (and UI Bot)
- **Band:** every wall is a low band **30 px tall** (the same on all walls, ~1/4 cell). **Thickness:** station 26 px, partition 18 px. Painted cap + (for E-W walls) a 30 px south face. Cast shadow falls south-east.
- **Edges:** walls sit on cell **edges**, never in a cell. The band's centre line is the edge, the footprint straddles it by ±t/2. Store each edge once as the **N edge** or **W edge** of a cell (the S edge of (c,r) = N edge of (c,r+1); the E edge of (c,r) = W edge of (c+1,r)). Edge coordinates: N edge of row r is y = r·128; W edge of col c is x = c·128. A wall blocks movement and sight across its edge; a door edge is passable; a window blocks movement.
- **Pieces and anchors** (canvas top-left on screen, (X,Y) = edge position in canvas px, t = thickness):
  - E-W run piece (128 wide, `_h`): `(c·128, Y - t/2 - 30)`; piece height is t+30 so its bottom sits on Y + t/2. Station: `Y-43`, partition: `Y-39`.
  - N-S run piece (`_v`, t × 128): `(X - t/2, r·128)`. **No lift**: the cap is drawn exactly over the footprint, so a door gap matches its floor arc. Use `_v_end_s` for the last cell of a run that ends in open space or at a door (its last 30 px are the end face).
  - Post (corner, free end): `tile_wall_low_partition_post` at `(X - 9, Y - 39)`, `tile_wall_low_station_post` at `(X - 13, Y - 43)`.
  - E-W door (a whole cell wide, replaces the wall piece): `(c·128, Y - 39)`. N-S door: `(X - 128, r·128 - 30)`.
  - Station double door is a wall piece (closed): same anchor as the station band.
- **Door:** a door is one whole cell of the edge: threshold, floor arc and leaf. The E-W door hinges on the west jamb and opens south; the N-S door hinges on the north jamb and opens west. The leaf is drawn ajar so it shows a face, the dashed arc is the full 90 degree swing.
- **Ends and corners:** a wall that meets another wall needs no piece (draw the E-W wall after the N-S one and it covers the join). A free end gets a post. An N-S run that stops in the open uses `_v_end_s`.
- **Draw order:** floors, cast shadows, station wall, furniture sorted by bottom y, partition walls and doors, props, tokens. Walls are lower than a token, so tokens always draw on top.
- **m04 edges:** north edge of row 0, cols 0-9 (station band; windows at 1, 2, 6, 7, 9; double door at 8; post at x = 1280); west edge of col 4, rows 0-2 (partition: row 0 `_v_end_s`, row 1 door, row 2 `_v`); north edge of row 3, cols 0-3 (partition: col 0 door, cols 1-2 hatch, col 3 plain; post at the corner). No other edges.
- **Grid change:** still 12x9. Row 0 is floor; everything that stood on old row r now stands on r-1 and the extra row 8 is floor (barrier extended).

## Weak spots (current)
- Walls (update 4): the N-S caps are drawn on the footprint, not 30 px up, so they are slightly 'too low' against true oblique projection; the north end of a N-S run has no lift either. The old unfolded partition cheat is retired (old_34/). The hatch band over the counter hides the lower ~40 px of the hatch counter front, as in the option C mock.
- Doors: the E-W door is ajar at 55 degrees and the N-S one at 68 degrees, so each shows a face; in the closed state the leaf would be flush in the gap. Street entrance is a closed painted double door (no swing).
- Departures board is 2x1 (was 3x1) and now blocks cols 4-5 of row 0. Shelves still overlap the station wall base (they stand in front of it).
- Shelf run is stretched about 7% horizontally to fit 512x161 (continuous painting, so bays and uprights stay aligned).
- Train: the 2x5 carriage was already squeezed about 8%; the locomotive now has no squeeze. Roofs have no buffers or couplers, so coupled pieces simply touch. The 9-row train now sits fully on the 12x9 board.
- Lockdown card: the tiled grain seam is gone (update 3). At full resolution the inpainted plaster is still a little smoother than the wall around it; this is much less visible at the delivered 440x330.
- Gate and rail pieces are thin (34-52 px wide) next to a 128 cell and were stretched 20-30% wide for readability.
- Unused in the preview (delivered anyway): partition h_straight, h_end_left/right, v_straight, v_end_south, corner_sw, barrier_rail_h_*.
- Old images that still show "Directorate of Compliance": see the end of this README.

## Open questions for Jeff (current)
1. Event frames and blank faces are painted PNGs, but UI Bot builds event cards in CSS. Keep both, or CSS only?
2. Is the new grid mapping OK (row 0 is floor, objects moved up one row, 9th row added)? It is a one-constant change in `work/preview.py` if Jeff would rather keep the old row numbers.

**Resolved in update 3:** the train now sits fully on a 12x9 board (ninth track row). Jeff approved replacing the five action frames in `grok-version/assets/cards/` with `frames_renamed/` when m04 is finalised; they have not been copied yet.

## Rebuild
Update 4: `python3 work/walls_c_pieces.py` (wall bands, doors), `python3 work/board_stand.py`, `python3 work/preview.py` (and `NOTRAIN=1`), `python3 work/check_sheet_walls_c.py`. The pre-C preview script is `work/preview_v4.py` (needs the files in `old_34/` moved back).
Older: run from this folder: `python3 work/p1.py` (portraits, tokens, props, card art, card backs), `work/p2.py` (tiles), `work/preview.py` (and `NOTRAIN=1 python3 work/preview.py`), `work/contact.py`, `work/contact_update.py`, then for update 2 `work/p4.py` (locomotive 2x4, shelf run, hatch, lockdown), `work/p5.py` (vertical partition set), `work/frames_rename.py frames_renamed 'Directorate of Harmonious Outcomes'` (frame reprint), `work/halloway_mock.py`, `work/contact_update2.py`, then for update 3 `work/p6_lockdown.py` (lockdown seam) and `work/preview.py` (12x9 grid; `NOTRAIN=1` for the no-train preview). Run p2 before p3, and p3 before p4/p5 (p3 overwrites the replaced tiles). Raw generations are in work/raw/.

## Images that still say "Directorate of Compliance" (old versions and mocks, left as they are)
`contact_sheet_v1.png`, `contact_sheet_v2.png`, `contact_sheet_v3.png`, `contact_sheet_update.png`, `mock_event_cards_v2.png`, `mock_event_cards_v3.png`, `frames_before_after.png` (old side, on purpose), the `_v2` event frames and blank faces in `cards/`, and the files under `work/` that show them. In m02: the five frames in `../m02/cards/` and `grok-version/assets/cards/` (not touched), `../m02/cards/mock_card_*.png` and the m02 contact sheets. Not reprinted by this batch because the brief limited it to frames and the Halloway card.
