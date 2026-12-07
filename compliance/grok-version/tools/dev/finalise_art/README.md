# Art check

Checks a commit against `art-drafts/phase2/final-review/finalise_paths.tsv`. The copy itself landed on `phase-2-campaign` in `ededd52`. This command does not copy files.

```bash
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py \
  --ref <sha> --tsv finalise_paths.tsv --art-root art-drafts/phase2 --readme README.md
```

`--tsv` is the manifest. `--art-root` is the directory sources are relative to (`art-drafts/phase2` when `src` starts with `redesign/`). `--ref` or `--target` is the game tree. The command does not copy.

Each row is `match`, `missing` (no dest), `stale` (dest exists and differs), or `retired` (section f). A summary is printed. If no source bytes are available, the mode is `tsv-only`: destinations are checked for presence and retired names, and hashes are not compared.

Two notes in the manifest are rules, not a list of filenames:

- A note that says `EXPORT JPEG quality N` is a conversion. The destination matches when it is a JPEG and its decoded pixels equal a quality-N export of the source. The file bytes may differ when two encoders write the same picture.
- A destination named `map-mission-mN-nodes.json` is owned by the mission data. The art-pack copy is the file that was renamed on the way in. The check confirms the file exists and is JSON with a `links` list. It does not compare those bytes to the art pack.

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
