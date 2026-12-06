# Compliance dev tools

Three offline tools for the playable game in `compliance/grok-version/`. They sit in `tools/dev/` because `tools/` already holds scripts the game runs (`simulate.mjs`, `build_props.py`). These three are for checking data, copying art, and packing a reviewer build. They do not change the engine.

| Tool | What it does |
|---|---|
| [validate_missions](validate_missions/README.md) | Checks mission JSON against the provisional schema, then ids, assets, and map reachability. |
| [finalise_art](finalise_art/README.md) | Copies approved art from `finalise_paths.tsv`. Dry-run unless `--apply`. |
| [reviewer_zip](reviewer_zip/README.md) | Builds `handoff/compliance-final.zip` and fails if a denied path gets in. |

Python 3 standard library only. No packages to install.
