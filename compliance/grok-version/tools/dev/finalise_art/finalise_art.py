#!/usr/bin/env python3
"""Copy approved art into the game. Dry-run is the default.

Reads art-drafts/phase2/final-review/finalise_paths.tsv. Refuses retired
drafts (baseline old_* / retired directories, plus section f of the art
pack README). Does not copy unless --apply is passed. See README.md.
"""

from __future__ import annotations

import argparse
import csv
import fnmatch
import hashlib
import io
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

SOURCE_COLUMNS = ("source", "src", "from", "draft", "sourcepath", "source_path")
DEST_COLUMNS = ("dest", "destination", "to", "target", "destpath", "destinationpath", "asset")
STATUS_COLUMNS = ("status", "approved", "decision", "include", "action")
APPROVED = {"approved", "yes", "y", "true", "final", "include", "copy", "ok", "1"}
SKIPPED = {"no", "n", "false", "0", "skip", "rejected", "hold", "draft", "pending"}
OLD_SEGMENT = re.compile(r"^old(?:_.+)?$", re.I)
SECTION_F_HEADING = re.compile(
    r"^(#{1,6})\s+(?:section\s+)?f(?:\s|$|[\.\)\:\u2014\u2013-])",
    re.I,
)
SECTION_F_LETTER = re.compile(r"^(?:section\s+)?f[\.\)]\s+\S", re.I)
NEXT_LETTER = re.compile(r"^(?:#{1,6}\s+|(?:section\s+)?[a-z][\.\)])\s+\S", re.I)
BACKTICK = re.compile(r"`([^`]+)`")

# Directories the m04 art README already calls retired: drafts were moved
# under old_* (old_34/) and kept on disk. A row that points at one is refused
# even before section f is read. Section f of the art pack README adds globs.
BASELINE_NOTE = "retired directory"


def find_root(start):
    current = Path(start).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / "compliance" / "grok-version").is_dir():
            return candidate
    return current


def locate_tsv(root, explicit=None):
    """Find finalise_paths.tsv. Returns (path or None, places looked)."""
    root = Path(root)
    if explicit:
        path = Path(explicit)
        if not path.is_absolute():
            path = root / path
        return (path if path.is_file() else None), [path]
    places = [
        root / "art-drafts" / "phase2" / "final-review" / "finalise_paths.tsv",
        root / "compliance" / "art-drafts" / "phase2" / "final-review" / "finalise_paths.tsv",
        root / "compliance" / "grok-version" / "art-drafts" / "phase2" / "final-review" / "finalise_paths.tsv",
    ]
    for path in places:
        if path.is_file():
            return path, places
    found = []
    skip = {".git", "node_modules", "__pycache__"}
    for path in root.rglob("finalise_paths.tsv"):
        if any(part in skip for part in path.parts):
            continue
        found.append(path)
    if len(found) == 1:
        return found[0], places + found
    if len(found) > 1:
        return None, places + found
    return None, places


def extract_section_f(text):
    """Return the body of section f, or None when the README has no such section."""
    lines = text.splitlines()
    start = None
    level = None
    for index, line in enumerate(lines):
        stripped = line.strip()
        heading = SECTION_F_HEADING.match(stripped)
        if heading:
            start = index + 1
            level = len(heading.group(1))
            break
        if SECTION_F_LETTER.match(stripped):
            start = index + 1
            level = None
            break
    if start is None:
        return None
    body = []
    for line in lines[start:]:
        stripped = line.strip()
        if level is not None and re.match(r"^#{1,%d}\s+\S" % level, stripped):
            break
        if level is None and NEXT_LETTER.match(stripped) and not SECTION_F_LETTER.match(stripped):
            break
        body.append(line)
    text_body = "\n".join(body).strip()
    return text_body or None


def globs_from_section_f(body):
    globs = []
    seen = set()
    for match in BACKTICK.finditer(body):
        token = match.group(1).strip()
        if token and token not in seen and _looks_like_path(token):
            seen.add(token)
            globs.append(token)
    for line in body.splitlines():
        stripped = line.strip().lstrip("-*").strip()
        if not stripped or "`" in line:
            continue
        if _looks_like_path(stripped):
            token = stripped.split()[0].strip("`").strip()
            if token not in seen:
                seen.add(token)
                globs.append(token)
    return globs


def _looks_like_path(token):
    if " " in token and "/" not in token and "*" not in token:
        return False
    return "/" in token or "*" in token or "." in token


def readme_candidates(tsv_path):
    paths = []
    current = tsv_path.parent
    for _ in range(4):
        paths.append(current / "README.md")
        if current.parent == current:
            break
        current = current.parent
    phase2 = None
    for parent in [tsv_path.parent, *tsv_path.parents]:
        if parent.name == "phase2":
            phase2 = parent
            break
    if phase2 and phase2.is_dir():
        paths.extend(sorted(phase2.glob("README.md")))
        paths.extend(sorted(phase2.rglob("README.md")))
    unique = []
    seen = set()
    for path in paths:
        key = str(path)
        if key not in seen:
            seen.add(key)
            unique.append(path)
    return unique


def load_retired_rule(tsv_path):
    """Return (globs, readme_path or None, error or None). Baseline segments always apply."""
    for path in readme_candidates(tsv_path):
        if not path.is_file():
            continue
        try:
            body = extract_section_f(path.read_text(encoding="utf-8"))
        except OSError:
            continue
        if body:
            return globs_from_section_f(body), path, None
    looked = ", ".join(str(path) for path in readme_candidates(tsv_path)[:6])
    return [], None, "section f was not found in the art pack README (%s)" % looked


def _norm(path):
    text = str(path).replace("\\", "/")
    while text.startswith("./"):
        text = text[2:]
    return text


def baseline_hit(path):
    for part in PureParts(path):
        if part.lower() == "retired" or OLD_SEGMENT.match(part):
            return part
    return None


def PureParts(path):
    return [part for part in _norm(path).split("/") if part and part != "."]


def glob_hit(path, globs):
    norm = _norm(path)
    base = norm.split("/")[-1]
    parts = PureParts(path)
    for pattern in globs:
        pat = pattern.strip().strip("`")
        if not pat:
            continue
        if pat.endswith("/"):
            name = pat[:-1].split("/")[-1]
            if any(fnmatch.fnmatch(part, name) for part in parts[:-1]):
                return pat
            continue
        if fnmatch.fnmatch(base, pat) or fnmatch.fnmatch(norm, pat) or fnmatch.fnmatch(norm, "*/" + pat):
            return pat
        name = pat.split("/")[-1]
        if "/" in pat and any(fnmatch.fnmatch(part, name) for part in parts):
            return pat
    return None


def retired_reason(path, globs):
    hit = baseline_hit(path)
    if hit:
        return "retired draft directory %s" % hit
    hit = glob_hit(path, globs)
    if hit:
        return "retired by section f pattern %s" % hit
    return None


def _column_map(fieldnames):
    mapped = {}
    for name in fieldnames or []:
        key = re.sub(r"[\s\-]+", "", name.strip().lower())
        if key in SOURCE_COLUMNS:
            mapped["source"] = name
        elif key in DEST_COLUMNS:
            mapped["dest"] = name
        elif key in STATUS_COLUMNS:
            mapped["status"] = name
    return mapped


def read_rows(tsv_path):
    text = Path(tsv_path).read_text(encoding="utf-8-sig")
    reader = csv.DictReader(io.StringIO(text), delimiter="\t")
    mapped = _column_map(reader.fieldnames)
    if "source" not in mapped or "dest" not in mapped:
        names = ", ".join(reader.fieldnames or [])
        raise ValueError("TSV needs source and destination columns; header was: %s" % names)
    rows = []
    for index, raw in enumerate(reader, start=2):
        source = (raw.get(mapped["source"]) or "").strip()
        dest = (raw.get(mapped["dest"]) or "").strip()
        status = (raw.get(mapped["status"]) or "").strip() if "status" in mapped else None
        if not source and not dest:
            continue
        rows.append({"line": index, "source": source, "dest": dest, "status": status})
    return rows, "status" in mapped


def _first_file(candidates):
    tried = []
    for candidate in candidates:
        if candidate is None:
            continue
        path = Path(candidate)
        tried.append(path)
        if path.is_file():
            return path.resolve(), tried
    return None, tried


def resolve_source(raw, repo, tsv_path):
    if not raw:
        return None
    given = Path(raw)
    candidates = []
    if given.is_absolute():
        candidates.append(given)
    else:
        candidates.append(Path(repo) / given)
        candidates.append(tsv_path.parent / given)
        candidates.append(tsv_path.parent.parent / given)
        for parent in tsv_path.parents:
            if parent.name == "art-drafts":
                candidates.append(parent.parent / given)
                candidates.append(parent / given)
                break
    found, _tried = _first_file(candidates)
    return found


def resolve_dest(raw, repo, game):
    if not raw:
        return None
    given = Path(raw)
    if given.is_absolute():
        return given
    text = _norm(raw)
    if text.startswith("compliance/"):
        return (Path(repo) / given).resolve()
    return (Path(game) / given).resolve()


def sha256(path):
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 16), b""):
            digest.update(chunk)
    return digest.hexdigest()


def plan_rows(rows, globs, repo, game, tsv_path, has_status):
    planned = []
    dest_owners = {}
    for row in rows:
        item = {
            "line": row["line"],
            "source": row["source"],
            "dest": row["dest"],
            "action": "",
            "detail": "",
            "hash": "",
            "resolved_source": None,
            "resolved_dest": None,
            "error": False,
        }
        status = row["status"]
        if has_status:
            token = (status or "").strip().lower()
            if token in SKIPPED:
                item["action"] = "skip-not-approved"
                item["detail"] = status
                planned.append(item)
                continue
            if token == "retired":
                item["action"] = "retired"
                item["detail"] = "status column says retired"
                item["error"] = True
                planned.append(item)
                continue
            if token not in APPROVED:
                item["action"] = "unapproved"
                item["detail"] = "status %r is not an approval" % (status or "")
                item["error"] = True
                planned.append(item)
                continue
        reason = retired_reason(row["source"], globs)
        if reason:
            item["action"] = "retired"
            item["detail"] = reason
            item["error"] = True
            planned.append(item)
            continue
        if not row["source"] or not row["dest"]:
            item["action"] = "missing"
            item["detail"] = "source and destination are both required"
            item["error"] = True
            planned.append(item)
            continue
        source = resolve_source(row["source"], repo, tsv_path)
        dest = resolve_dest(row["dest"], repo, game)
        item["resolved_dest"] = dest
        if source is None:
            item["action"] = "missing"
            item["detail"] = "source file does not exist"
            item["error"] = True
            planned.append(item)
            continue
        item["resolved_source"] = source
        reason = retired_reason(str(source), globs)
        if reason:
            item["action"] = "retired"
            item["detail"] = reason
            item["error"] = True
            planned.append(item)
            continue
        digest = sha256(source)
        item["hash"] = digest
        key = str(dest)
        previous = dest_owners.get(key)
        if previous and previous != source:
            item["action"] = "clash-sources"
            item["detail"] = "another source also targets %s" % dest
            item["error"] = True
            for earlier in planned:
                if earlier.get("resolved_dest") == dest and earlier["action"] in ("would-copy", "skip-identical", "copy"):
                    earlier["action"] = "clash-sources"
                    earlier["detail"] = "another source also targets %s" % dest
                    earlier["error"] = True
        elif dest.is_dir():
            item["action"] = "clash-dest"
            item["detail"] = "destination is a directory"
            item["error"] = True
        elif dest.is_file():
            existing = sha256(dest)
            if existing == digest:
                item["action"] = "skip-identical"
                item["detail"] = "destination already matches"
            else:
                item["action"] = "clash-dest"
                item["detail"] = "destination exists and differs"
                item["error"] = True
        else:
            item["action"] = "would-copy"
            item["detail"] = ""
        dest_owners.setdefault(key, source)
        planned.append(item)
    return planned


def errors_in(planned, rule_error):
    flagged = [row for row in planned if row["error"]]
    if rule_error:
        return True
    return bool(flagged)


def format_table(planned, rule_error, apply):
    lines = []
    if rule_error:
        lines.append("ERROR  %s" % rule_error)
        lines.append("Refusing to copy. Section f of the art pack README is required.")
    header = "%-18s %-8s %s" % ("action", "line", "source -> dest")
    lines.append(header)
    for row in planned:
        lines.append(
            "%-18s %-8s %s -> %s%s" % (
                row["action"],
                row["line"],
                row["source"],
                row["dest"],
                ("  (%s)" % row["detail"]) if row["detail"] else "",
            )
        )
    counts = {}
    for row in planned:
        counts[row["action"]] = counts.get(row["action"], 0) + 1
    summary = ", ".join("%s %d" % (name, counts[name]) for name in sorted(counts))
    if apply:
        lines.append(summary or "no rows")
    else:
        lines.append("dry-run: nothing was copied. %s" % (summary or "no rows"))
    return "\n".join(lines) + "\n"


def apply_copies(planned, log_path):
    log_path = Path(log_path)
    log_path.parent.mkdir(parents=True, exist_ok=True)
    new_file = not log_path.exists()
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with log_path.open("a", encoding="utf-8") as handle:
        if new_file:
            handle.write("timestamp\tsource\tdest\taction\tsha256\n")
        for row in planned:
            if row["action"] == "would-copy":
                dest = row["resolved_dest"]
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(row["resolved_source"].read_bytes())
                row["action"] = "copy"
                action = "copy"
            elif row["action"] == "skip-identical":
                action = "skip-identical"
            else:
                continue
            handle.write(
                "%s\t%s\t%s\t%s\t%s\n" % (stamp, row["source"], row["dest"], action, row["hash"])
            )


def main(argv=None):
    parser = argparse.ArgumentParser(description="Copy approved Compliance art into the game. Dry-run is the default.")
    parser.add_argument("--root", help="Repository root.")
    parser.add_argument("--game", help="Destination game directory. Default: <root>/compliance/grok-version.")
    parser.add_argument("--tsv", help="Path to finalise_paths.tsv. Default: locate art-drafts/phase2/final-review/finalise_paths.tsv.")
    parser.add_argument("--log", help="Change log written on --apply. Default: logs/finalise.tsv beside this script.")
    parser.add_argument("--dry-run", action="store_true", help="Report only. This is the default.")
    parser.add_argument("--apply", action="store_true", help="Copy files. Run this only after Jeff approves the art.")
    args = parser.parse_args(argv)
    if args.apply and args.dry_run:
        print("pass either --apply or --dry-run", file=sys.stderr)
        return 2
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    game = Path(args.game).resolve() if args.game else root / "compliance" / "grok-version"
    found, looked = locate_tsv(root, args.tsv)
    if found is None:
        print("finalise_paths.tsv was not found.", file=sys.stderr)
        for path in looked:
            print("  looked: %s" % path, file=sys.stderr)
        sys.stdout.write("action             line     source -> dest\n")
        sys.stdout.write("dry-run: nothing was copied. manifest missing (%d paths looked)\n" % len(looked))
        return 2
    try:
        rows, has_status = read_rows(found)
    except (OSError, ValueError) as exc:
        print(str(exc), file=sys.stderr)
        return 2
    globs, readme, rule_error = load_retired_rule(found)
    planned = plan_rows(rows, globs, root, game, found, has_status)
    blocked = errors_in(planned, rule_error)
    if args.apply and not blocked:
        log_path = Path(args.log) if args.log else Path(__file__).resolve().parent / "logs" / "finalise.tsv"
        try:
            apply_copies(planned, log_path)
        except OSError as exc:
            print("copy failed: %s" % exc, file=sys.stderr)
            return 1
        sys.stdout.write(format_table(planned, None, True))
        print("log: %s" % log_path)
        return 0
    sys.stdout.write(format_table(planned, rule_error, False))
    if args.apply and blocked:
        print("apply refused: fix the rows above before copying.", file=sys.stderr)
        return 1
    return 1 if blocked else 0


if __name__ == "__main__":
    sys.exit(main())
