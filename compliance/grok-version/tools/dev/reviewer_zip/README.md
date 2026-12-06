# Reviewer zip

Builds `handoff/compliance-final.zip`: a copy of the repository with caches, dependencies, legacy trees, OS junk, temp files, logs, git metadata, and this tool's own logs left out.

The exclusion list is `exclude.rules` in this folder. That file is the only list. `reviewer_zip.py` loads it and does not keep a second copy.

## Usage

```bash
python3 compliance/grok-version/tools/dev/reviewer_zip/reviewer_zip.py --dry-run
python3 compliance/grok-version/tools/dev/reviewer_zip/reviewer_zip.py
```

| Flag | Meaning |
|---|---|
| `--root` | Repository root. Default: walk up until `compliance/grok-version` exists. |
| `--output` | Zip path. Default: `<root>/handoff/compliance-final.zip`. |
| `--rules` | Another exclusion file. Default: `exclude.rules` beside this script. |
| `--dry-run` | Print the included and excluded summary. Do not write the zip. |

Paths inside the zip are relative to the repository root, so the game is `compliance/grok-version/`. The current design document is included. Phase 0 and Phase 1 backup trees, and `compliance/Design/*.bak.md`, are not.

Do not commit the zip. `handoff/*.zip` is in the repository `.gitignore`.

## Exclusion rules

Each non-comment line of `exclude.rules` is `kind value`.

| Kind | Matches |
|---|---|
| `segment` | A path segment equal to the value (`.git`, `node_modules`, `__pycache__`). |
| `segment-glob` | A path segment matching the glob (`old_*`). |
| `prefix` | A path starting with the value (the phase backup trees, the finalise log folder). |
| `glob` | The whole relative path (`compliance/Design/*.bak.md`, `handoff/*.zip`). |
| `name` | The file name (`.DS_Store`, `Thumbs.db`, `compliance.zip`). |
| `prefix-name` | A file name with that prefix (`._` AppleDouble files). |
| `suffix` | A file name ending with the value (`.tmp`, `.log`, `.pyc`, `.swp`). |
| `symlink` | Any symlink. Written as a line with no value. |

The current rules exclude:

- `.git`
- `node_modules`, `__pycache__`, `.cache`, `.pytest_cache`, `.mypy_cache`
- `.DS_Store`, `Thumbs.db`, `desktop.ini`, `._*`
- `*.tmp`, `*.log`, `*.pyc`, `*.pyo`, `*.swp`, `compliance.zip`
- `compliance/grok-version-phase0-backup/`, `compliance/grok-version-phase1-backup/`
- `compliance/Design/*.bak.md`
- directories named `old_*` or `retired`
- `compliance/grok-version/tools/dev/finalise_art/logs/`
- `handoff/*.zip`
- symlinks

## Summary

The command prints how many files were included and excluded, the included bytes, a count per top-level folder, and a count per rule. A real run then prints the zip path and the entry count.

Before that zip is kept, every entry is checked against `exclude.rules`. If any entry matches, the zip is deleted and the command exits 1. The same check is applied to the include set before anything is written.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | The summary was printed. A real run also left a zip that contains nothing from the deny list. |
| 1 | A deny-list path was about to be included, or one was found inside the zip (the zip is then deleted). |
| 2 | The exclusion file is missing, empty, or has an unknown kind. |

## Tests

```bash
python3 -m unittest compliance/grok-version/tools/dev/reviewer_zip/test_reviewer_zip.py
```

## Example

```bash
python3 compliance/grok-version/tools/dev/reviewer_zip/reviewer_zip.py --dry-run
```

```text
included: 180 files, 12000000 bytes
excluded: 40 files
included by top folder:
  compliance: 178
excluded by rule:
  prefix:compliance/grok-version-phase0-backup/: 22
  prefix:compliance/grok-version-phase1-backup/: 18
dry-run: /path/handoff/compliance-final.zip was not written
```
