# Art finalise

Copies approved art listed in `art-drafts/phase2/final-review/finalise_paths.tsv` into the game's asset tree.

**Run `--apply` only after Jeff approves the art.** The default is a dry run: it prints what would be copied and does not write assets or a log. This repository's pull request did not apply the copy.

## Usage

```bash
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py --dry-run
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py --apply
```

| Flag | Meaning |
|---|---|
| `--root` | Repository root. The TSV is located from here. |
| `--game` | Where destinations land. Default: `<root>/compliance/grok-version`. A dest of `assets/tiles/floor.png` is written under that directory. A dest that starts with `compliance/` is written from the repository root. |
| `--tsv` | Manifest path. Default: search for `art-drafts/phase2/final-review/finalise_paths.tsv`, then the same path under `compliance/` and `compliance/grok-version/`, then a single `finalise_paths.tsv` anywhere outside `.git`. |
| `--log` | Log file used by `--apply`. Default: `logs/finalise.tsv` next to this script. |
| `--dry-run` | Report only. This is the default when `--apply` is absent. |
| `--apply` | Copy. Refused when any row is missing, retired, or a destination clash. |

The manifest is a tab-separated file with a header. Column names are matched loosely:

| Role | Accepted headers |
|---|---|
| Source | `source`, `src`, `from`, `draft`, `source_path` |
| Destination | `dest`, `destination`, `to`, `target`, `dest_path`, `asset` |
| Status (optional) | `status`, `approved`, `decision`, `include`, `action` |

With no status column, every row is a candidate. With a status column, `approved`, `yes`, `final`, `include`, `copy`, and `ok` are copied. `draft`, `pending`, `skip`, and `no` are reported as `skip-not-approved` and left in place. An empty or unknown status fails the run.

Source paths are tried against the repository root, the TSV directory, its parent, and the `art-drafts` folder.

## Retired drafts

A row that points at a retired draft is refused and reported. Nothing is copied on that run, including the other rows.

Two rules apply together:

1. **Baseline.** Any path segment named `old`, `old_*` (for example `old_34`), or `retired` is a retired draft. The m04 art note says those files were moved aside and not deleted. Pointing a row at one is a mistake.
2. **Section f of the art pack README.** The script reads the README next to the TSV, then parent READMEs, and uses the first **section f**. The heading may be `## f. Retired drafts`, `## Section f — Retired drafts`, or a lettered line `f. Retired drafts`. Backticked paths and globs in that section are refused (`tile_partition_*`, `old_*/`, and whatever else the section lists). The body ends at the next heading or the next lettered section.

If section f cannot be read, the run fails and copies nothing. That is deliberate: the retired list has to come from the art pack, not from memory.

The manifest was not in this repository when the tool was added (it is not on `main` or on `phase-2-campaign`). The dry run reports that, and looks again the next time the file is there.

## What the report means

| Action | Meaning |
|---|---|
| `would-copy` | Dry run. The file would be copied. |
| `copy` | `--apply` wrote the file. |
| `skip-identical` | The destination already has the same bytes. |
| `skip-not-approved` | Status column says this row is not approved. |
| `missing` | The source does not exist, or a column is empty. |
| `clash-dest` | The destination exists and is different, or is a directory. The file is not overwritten. |
| `clash-sources` | Two different sources name the same destination. |
| `retired` | The source is a retired draft. |
| `unapproved` | Status column is present and the value is not a known approval or skip. |

`--apply` copies only when every row is `would-copy`, `skip-identical`, or `skip-not-approved`.

## Log

On a successful `--apply`, the log gains one row per copy and per identical skip:

```text
timestamp	source	dest	action	sha256
2026-12-06T22:00:00Z	art-drafts/phase2/m04/tiles/floor.png	assets/tiles/floor.png	copy	<sha256>
```

The timestamp is UTC. The hash is SHA-256 of the source bytes. A refused run does not write the log, because nothing changed. `logs/` is gitignored and is excluded from the reviewer zip.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Dry run with nothing to flag, or `--apply` finished. |
| 1 | A row is missing, retired, unapproved, or a clash, or section f could not be read. `--apply` did not copy. |
| 2 | The TSV is missing, the header has no source and destination columns, or both `--apply` and `--dry-run` were passed. |

## Tests

```bash
python3 -m unittest compliance/grok-version/tools/dev/finalise_art/test_finalise_art.py
```

## Example

```bash
python3 compliance/grok-version/tools/dev/finalise_art/finalise_art.py --dry-run
```

```text
action             line     source -> dest
would-copy         2        art-drafts/phase2/m04/tiles/floor.png -> assets/tiles/floor.png
retired            3        art-drafts/phase2/m04/old_34/wall.png -> assets/tiles/wall.png  (retired draft directory old_34)
dry-run: nothing was copied. retired 1, would-copy 1
```
