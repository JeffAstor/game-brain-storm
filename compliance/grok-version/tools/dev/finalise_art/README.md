# Art check

Checks a commit against `art-drafts/phase2/final-review/finalise_paths.tsv`. The copy itself landed on `phase-2-campaign` in `ededd52`. This command does not copy files.

```bash
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py --ref bf73865
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py --ref <sha> --tsv path/to/finalise_paths.tsv
```

For each row the destination must exist in the ref and its SHA-256 must equal the source file (read from the work tree or from the same ref). A row whose source or destination is a retired draft fails the run.

Retired drafts:

- Any path segment `old`, `old_*`, or `retired`.
- Globs in section f of the art pack README (`## f. Retired drafts` or `f. Retired drafts`). If the manifest is present and section f cannot be read, the run fails.

`bf73865` does not contain `finalise_paths.tsv`. The check reports that and exits 1.

| Code | Meaning |
|---|---|
| 0 | Every row matches and none are retired. |
| 1 | A row is missing, different, or retired, or the manifest or section f is absent. |
| 2 | The ref is unknown or the header has no source and destination columns. |

Tests: `python3 -m unittest compliance/grok-version/tools/dev/finalise_art/test_finalise_art.py`
