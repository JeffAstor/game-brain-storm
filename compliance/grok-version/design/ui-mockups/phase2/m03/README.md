# m03 "Dockside" in-game mock-ups (v4, string pass 6 Dec 2026)

Phase 2 style (rounded corners, decluttered, reuses `../phase2.css`) at 1280x800, one screen each, no scrolling.

| Page | Screenshot(s) |
|---|---|
| `m03-world-map.html` (city board, Heat strip, side column, macro bar) | `m03-world-map-optionA-1280x800.png` (dusk), `m03-world-map-optionB-1280x800.png` (drizzle), `m03-world-map-optionA-squad-popover-1280x800.png` |
| `m03-warehouse.html` (Dockside Warehouse 3, 8x8 grid, loadout tray, action bar, NPC panel, Alert) | `m03-warehouse-1280x800.png`, `m03-warehouse-card-popover-1280x800.png` (Carbon Copy), `m03-warehouse-offrole-popover-1280x800.png` (Radio Report, off-role line), `m03-warehouse-exhausted-pile-popover-1280x800.png` |

**Locations.** Mission m03 has exactly one in-mission location: Dockside Warehouse 3 (`design/test-missions-proposal.md`, 8x8 grid of crates and aisles, crane, office, quay edge). Civic Centre and Tenement Row are districts on the world map only (no site mission), so there is no page for them.

## Boards and the swap
`board_optionA.png` (dusk) and `board_optionB.png` (drizzle) both exist and are used (1840x1080, blank plates, no tokens). The board is one `<img id="board-art">`; everything on top (plate labels, tracker pills, selection ring, squad stack) is positioned in % / cqw of the board, so it scales with the displayed size (a 144 px token on the 1840 px board is about 74 px at 952 px).

- Swap in the browser: open `m03-world-map.html?board=board_optionB.png` (any file in `art-drafts/phase2/m03/`). The default is `board_optionA.png` (`DEFAULT_BOARD` in `_src/m03.py`).
- Re-render the two options and the other screenshots: `cd /workspace/compliance-game/ui-mockups/_src && python3 m03.py && /home/box/pwenv/bin/python m03_shot.py`
- Render one more board (e.g. the final): `/home/box/pwenv/bin/python m03_shot.py --board board_final.png --suffix final` gives `m03-world-map-final-1280x800.png`.
- Contrast check: add `--axe` (needs `/tmp/axe.min.js`).
- If a final board moves a plate or panel, edit `PANELS` and `PLATES` in `_src/board3.py` (px on the 1840x1080 board; plates are 300x60 and are derived from `art-drafts/phase2/m03/work/board.py`).

## What changed in v4
The approved wording pass (`narrative/ui-string-pass-01.md`) and Jeff's five approved guesses are applied:

- Macro bar: **Attend Site** (tooltip names Deploy as the rules verb and notes that wages are paid), **Sick Leave**, **Close of day →**.
- Warehouse primary button: **File Directives →**. Phase label: **Directive**. Observe keeps its short name; the tooltip is **Observe Closely**.
- Banners and calendar use **Directed assignment** (tooltip short form "Directed today: Warehouse 3, Dockside."). Calendar: **Circular 41 announced.**
- Side-column and HUD meters: **PC** (not Wallet), **Levy** (not Heat tax). Interest is not used here.
- Objectives drop the workshop word "placeholder". The exhausted pile and site deck no longer show an **ART** caption on the player layout.

## What changed in v3
- **Loadout tray** (replaces the draw and discard piles): five loadout slots for HAL (Role, Role, Signature, Open 1, Open 2). Open 1 is empty (Offer Stipend is Exhausted and returns turn 5); Radio Report in Open 2 carries the pill **Off-role: as written**. On the right: the **exhausted pile** (Exhaust cards waiting to recharge, and once-per-mission cards already used) and the **site deck** (back, count 6, mix 3 Minor / 1 Major / 2 Blank).
- **Public Order** is a bar (4 / 5 Stable) and **Dockside Unrest** red pips (3) in the warehouse HUD and the world-map side column; the board plates carry Unrest pips plus a Control pill.
- **Codes and names:** HAL, KES, FEN; Squad A (HAL, KES, FEN) at Dockside; "Actions · HAL Talker"; "adjacent to HAL".
- **Heat strip:** Quiet 0-3, Watched 4-7, Referred 8-9, Inquiry 10; the Committee warning is at Heat 8.
- **Money labels:** Allocation (daily income popover), Remuneration, PC. **City deck** pile in the world-map side column (back, 13, 9 Minor / 4 Major).
- **Carbon Copy** shows the polished rules text and flavour.
- The painted board code now lives in `_src/board3.py` (shared with `03-world-map.html`); `PANELS` and `PLATES` are there, not in `m03.py`.

Plate labels are HTML (Courier stack, uppercase, letter-spaced, dark brown ink with a light emboss shadow) on a plate-coloured inset, so they stay readable on the dusk and the grey boards (about 10:1).

## Art used (all real, by relative path)
- `art-drafts/phase2/m03/`: `board_option{A,B}.png`, `icons/icon-map-op-*.png`, `icon-pc-wallet.png`, `icon-tracker-{heat,unrest,control}.png`, `tokens/npc-dock-foreman.png`, `tokens/npc-smuggler.png`, `portraits/npc-dock-foreman-portrait.png`, `props/contraband_ledger.png`, `tiles/` (floor, aisle, aisle_h, aisle_cross, crate_1..4, quay_edge, quay_edge_bollard, crane_2x3, warehouse_office_2x2).
- `grok-version/assets/tokens/npc-guard.png` (existing token).
- `grok-version/assets/cards/`: the approved m02 card frames (reusable, exhaust once per mission, exhaust recharge 3, single) and `card_art_sig_halloway.png` (Carbon Copy), and the m04 city back at `art-drafts/phase2/m04/cards/card_back_city_deck.png` (path set in the `phase2.css` ART PATHS block).
- `preview_topdown.png` is no longer used.

## Missing art (labelled placeholders on the page)
| File name (suggested) | What it depicts | Size | Used by |
|---|---|---|---|
| `card_art_present_directive.png` | Halloway presenting a stamped directive to a worker | 440x330 px (frame art window, 4:3) | Warehouse hand |
| `card_art_reassure_the_queue.png` | Calming a waiting queue | 440x330 px | Warehouse hand |
| `card_art_offer_stipend.png` | Handing over an envelope of cash | 440x330 px | Warehouse hand |
| `card_art_call_in_a_favour.png` | A telephone call or a contact in the shadows | 440x330 px | Warehouse hand |
| `card_art_radio_report.png` | A field radio and a handset | 440x330 px | Warehouse hand (Open 2) |
| `card_back_action.png` | Back of an action card (exhausted pile) | 500x700 px (5:7), shown at about 60x84 px | Warehouse exhausted pile |
| `card_back_location_warehouse.png` | Back of the Warehouse 3 site (location) deck | 500x700 px | Warehouse site deck (the m04 Transit and City backs exist; this one does not) |
| `npc-guard-portrait.png` | Dock guard bust, same 3:4 convention as the foreman | 720x960 px | Warehouse (NPC panel when the Guard is selected; not shown in the default state) |

Not missing: the 8x8 warehouse itself (floor, aisles, crates, quay, crane, office, foreman, smuggler, ledger, guard token) is fully covered by existing art. No m03 location needs more tiles.

## Placeholders in the text (not art)
The warehouse objectives ("Foreman Compliance to 70%", "Alert below Alarmed") are placeholders; m03 defines no site objective. Mission budget 6 PC, wallet 18 / 12 PC and the unobserved income lines are example numbers. The Referred (Scrutinised) effect numbers (Alert +2, Levy: −2 PC per day) are approved and remain labelled as placeholders. The warehouse site deck mix and the exhausted-pile contents are example data.

## Files
`m03.css` (styles), `m03-*.html` (generated by `_src/m03.py`, do not hand-edit), `_src/m03_shot.py` (renders).
