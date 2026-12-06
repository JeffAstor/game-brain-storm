# Compliance dev tools

Three offline tools for the playable game in `compliance/grok-version/`. They sit in `tools/dev/` because `tools/` already holds scripts the game runs (`simulate.mjs`, `build_props.py`). These three are for checking data, copying art, and packing a reviewer build. They do not change the engine.

The handoff data check is [`../validate-data.mjs`](../README.md). It uses the schema in `docs/mission.schema.json` on the commit you name.

| Tool | What it does |
|---|---|
| [validate_missions](validate_missions/README.md) | Earlier structural check. The handoff command is `tools/validate-data.mjs`. |
| [finalise_art](finalise_art/README.md) | Checks a ref against `finalise_paths.tsv`. It does not copy. |
| [reviewer_zip](reviewer_zip/README.md) | `git archive` of `compliance/grok-version` at a SHA. |

Python 3 standard library only. No packages to install.
