# Reviewer zip

Archives `compliance/grok-version/` at a git SHA and drops caches, drafts, legacy fixtures, and `*_v1` art.

```bash
python3 compliance/grok-version/tools/dev/reviewer_zip/reviewer_zip.py --ref bf73865 --output handoff/compliance-final.zip
python3 compliance/grok-version/tools/dev/reviewer_zip/reviewer_zip.py --ref <sha>
```

The default output is `/workspace/compliance-game/handoff/compliance-final.zip`. Pass `--output` when that path is not where the handoff should land. Do not commit the zip. `handoff/*.zip` is gitignored.

Exclusions are only `exclude.rules` in this folder. Paths in that file are relative to `compliance/grok-version/`. The command prints every included path with its size, the uncompressed total, and the zip size. If a denied path is inside the zip, the zip is deleted and the command exits 1.

| Code | Meaning |
|---|---|
| 0 | The zip was written and contains nothing from the deny list. |
| 1 | A denied path was packed. The zip is removed. |
| 2 | The ref is unknown, `git archive` failed, or the rules file is unreadable. |

Tests: `python3 -m unittest compliance/grok-version/tools/dev/reviewer_zip/test_reviewer_zip.py`
