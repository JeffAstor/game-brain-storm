# Data check before handoff

`validate-data.mjs` checks a commit, or a checkout, against the design sources. It does not check the commit out and it does not modify it.

```bash
node compliance/grok-version/tools/validate-data.mjs --ref bf73865
node compliance/grok-version/tools/validate-data.mjs --ref <sha-or-branch>
node compliance/grok-version/tools/validate-data.mjs --path compliance/grok-version
node compliance/grok-version/tools/validate-data.mjs --ref <sha> --json
```

Run it from the repository root. `--ref origin/phase-2-campaign` works after `git fetch`. Exit 0 when nothing mismatches. Exit 1 when it found mismatches. Exit 2 when the ref or the arguments are wrong.

Each mismatch is the file, the field path, the expected value, the actual value, and the source of the expectation.

The checker reads, from that same ref:

- `compliance/grok-version/docs/mission.schema.json` (the engine schema; missions with `schema: 2` are checked against `$defs/redesignMission`)
- `compliance/Design/mission-redesign-01.md` map tables, board-size sentence, and §1.6 economy
- `## Economy pass 01` in `compliance/Design/Compliance-Design-Document.md`
- `compliance/Design/mission-data-proposal/schema.md` (section 3 cell/use/size rules, section 4 `carbon_copy` and the Ash Row art path). Section 5 is reported missing when the file has no `## 5.` heading.
- `narrative/missions-redesign-01.json` when present, otherwise `compliance/grok-version/data/narrative.json` with a mismatch that the named file is absent
- `art-drafts/phase2/redesign/boards-*/README` when present. On `bf73865` that tree is absent, so blocked cells, edges, and props are not compared to artist geometry.
- `assets/map/map-mission-m0N-nodes.json` node ids and links
- `data/flag-map.json` plus the read/write walk in `js/game/mission.js` `auditFlags`
- `js/data/tuning.js` wages
- string literals of mission ids under `js/`

`tools/ladder-check.mjs`, `tools/play-ladder.mjs`, and `tools/simulate.mjs` on `phase-2-campaign` still own the wallet-curve simulation. This script checks the numbers those tools read. It does not re-roll the ladder.

Tests: `node --test compliance/grok-version/tools/validate-data.test.mjs`
