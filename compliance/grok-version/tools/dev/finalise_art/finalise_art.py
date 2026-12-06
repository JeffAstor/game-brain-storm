#!/usr/bin/env python3
"""Check that a commit's art matches finalise_paths.tsv.

Art was copied in phase-2-campaign commit ededd52. This script does not copy.
It checks a git ref (or a directory): every destination exists, its bytes match
the source, and no destination is a section-f retired draft.

    python3 finalise_art.py --ref bf73865
    python3 finalise_art.py --root /path/to/repo --tsv finalise_paths.tsv

Exit 0 when every row matches. Exit 1 when a row is missing, different, or
retired, or when the manifest or section f cannot be read. Exit 2 on bad usage.
"""

from __future__ import annotations

import argparse
import csv
import fnmatch
import hashlib
import io
import re
import subprocess
import sys
from pathlib import Path

SOURCE_COLUMNS = ("source", "src", "from", "draft", "sourcepath", "source_path")
DEST_COLUMNS = ("dest", "destination", "to", "target", "destpath", "destination_path", "asset")
OLD_SEGMENT = re.compile(r"^old(?:_.+)?$", re.I)
SECTION_F_HEADING = re.compile(r"^(#{1,6})\s+(?:section\s+)?f(?:\s|$|[\.\)\:\u2014\u2013-])", re.I)
SECTION_F_LETTER = re.compile(r"^(?:section\s+)?f[\.\)]\s+\S", re.I)
NEXT_LETTER = re.compile(r"^(?:#{1,6}\s+|(?:section\s+)?[a-z][\.\)])\s+\S", re.I)
BACKTICK = re.compile(r"`([^`]+)`")
GAME = "compliance/grok-version"


def find_root(start):
    current = Path(start).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / ".git").exists():
            return candidate
    return current


def git_bytes(repo, ref, path):
    try:
        return subprocess.check_output(["git", "show", "%s:%s" % (ref, path)], cwd=repo, stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        return None


def resolve_ref(repo, ref):
    for candidate in (ref, "origin/%s" % ref):
        try:
            subprocess.check_call(["git", "rev-parse", "--verify", "--quiet", candidate], cwd=repo, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return candidate
        except subprocess.CalledProcessError:
            continue
    return None


def extract_section_f(text):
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
    for match in BACKTICK.finditer(body or ""):
        token = match.group(1).strip()
        if token and token not in seen and ("/" in token or "*" in token or "." in token):
            seen.add(token)
            globs.append(token)
    return globs


def norm(path):
    text = str(path).replace("\\", "/")
    while text.startswith("./"):
        text = text[2:]
    return text


def retired_reason(path, globs):
    parts = [part for part in norm(path).split("/") if part and part != "."]
    for part in parts:
        if part.lower() == "retired" or OLD_SEGMENT.match(part):
            return "retired draft directory %s" % part
    base = parts[-1] if parts else ""
    full = "/".join(parts)
    for pattern in globs:
        pat = pattern.strip().strip("`")
        if not pat:
            continue
        if pat.endswith("/"):
            name = pat[:-1].split("/")[-1]
            if any(fnmatch.fnmatch(part, name) for part in parts[:-1]):
                return "retired by section f pattern %s" % pat
        elif fnmatch.fnmatch(base, pat) or fnmatch.fnmatch(full, pat) or fnmatch.fnmatch(full, "*/" + pat):
            return "retired by section f pattern %s" % pat
    return None


def locate_tsv(root, ref=None):
    places = [
        root / "art-drafts/phase2/final-review/finalise_paths.tsv",
        root / "compliance/art-drafts/phase2/final-review/finalise_paths.tsv",
        root / "compliance/grok-version/art-drafts/phase2/final-review/finalise_paths.tsv",
    ]
    for path in places:
        if path.is_file():
            return path, places
    if ref:
        for rel in (
            "art-drafts/phase2/final-review/finalise_paths.tsv",
            "compliance/art-drafts/phase2/final-review/finalise_paths.tsv",
            "compliance/grok-version/art-drafts/phase2/final-review/finalise_paths.tsv",
        ):
            blob = git_bytes(root, ref, rel)
            if blob is not None:
                return ("git:%s" % rel, blob), places
    return None, places


def read_rows(text):
    reader = csv.DictReader(io.StringIO(text), delimiter="\t")
    mapped = {}
    for name in reader.fieldnames or []:
        key = re.sub(r"[\s\-]+", "", name.strip().lower())
        if key in SOURCE_COLUMNS:
            mapped["source"] = name
        elif key in DEST_COLUMNS:
            mapped["dest"] = name
    if "source" not in mapped or "dest" not in mapped:
        raise ValueError("TSV needs source and destination columns")
    rows = []
    for index, raw in enumerate(reader, start=2):
        source = (raw.get(mapped["source"]) or "").strip()
        dest = (raw.get(mapped["dest"]) or "").strip()
        if source or dest:
            rows.append({"line": index, "source": source, "dest": dest})
    return rows


def readme_text(root, ref, tsv_hint):
    candidates = []
    if isinstance(tsv_hint, Path):
        current = tsv_hint.parent
        for _ in range(4):
            candidates.append(current / "README.md")
            if current.parent == current:
                break
            current = current.parent
    texts = []
    for path in candidates:
        if path.is_file():
            texts.append((str(path), path.read_text(encoding="utf-8")))
    for rel in ("art-drafts/phase2/README.md", "art-drafts/phase2/final-review/README.md"):
        path = root / rel
        if path.is_file():
            texts.append((str(path), path.read_text(encoding="utf-8")))
    if ref:
        for rel in (
            "art-drafts/phase2/README.md",
            "art-drafts/phase2/final-review/README.md",
            "compliance/grok-version/design/m04-drafts/README.md",
        ):
            blob = git_bytes(root, ref, rel)
            if blob is not None:
                texts.append((rel, blob.decode("utf-8", "replace")))
    for label, text in texts:
        body = extract_section_f(text)
        if body:
            return globs_from_section_f(body), label, None
    looked = ", ".join(str(path) for path in candidates[:4]) or "no README next to the TSV"
    return [], None, "section f was not found (%s)" % looked


def dest_candidates(dest):
    text = norm(dest)
    found = [text]
    if text.startswith("assets/"):
        found.append("%s/%s" % (GAME, text))
    if not text.startswith("compliance/"):
        found.append("%s/%s" % (GAME, text))
    return found


def source_bytes(root, ref, source):
    text = norm(source)
    disk = root / text
    if disk.is_file():
        return disk.read_bytes(), str(disk)
    if ref:
        for rel in (text, "%s/%s" % (GAME, text) if text.startswith("assets/") else text):
            blob = git_bytes(root, ref, rel)
            if blob is not None:
                return blob, rel
    return None, text


def dest_bytes(root, ref, dest):
    if ref:
        for rel in dest_candidates(dest):
            blob = git_bytes(root, ref, rel)
            if blob is not None:
                return blob, rel
        return None, dest_candidates(dest)[0]
    for rel in dest_candidates(dest):
        disk = root / rel
        if disk.is_file():
            return disk.read_bytes(), str(disk)
    return None, dest


def check(root, ref, tsv, rows, globs, rule_error):
    findings = []
    if rule_error:
        findings.append(("section-f", "", "", rule_error))
    for row in rows:
        reason = retired_reason(row["source"], globs) or retired_reason(row["dest"], globs)
        if reason:
            findings.append((str(row["line"]), row["source"], row["dest"], reason))
            continue
        src, src_at = source_bytes(root, ref, row["source"])
        dst, dst_at = dest_bytes(root, ref, row["dest"])
        if src is None:
            findings.append((str(row["line"]), row["source"], row["dest"], "source missing (%s)" % src_at))
            continue
        if dst is None:
            findings.append((str(row["line"]), row["source"], row["dest"], "destination missing from %s" % (ref or root)))
            continue
        src_hash = hashlib.sha256(src).hexdigest()
        dst_hash = hashlib.sha256(dst).hexdigest()
        if src_hash != dst_hash:
            findings.append((str(row["line"]), row["source"], row["dest"], "hash mismatch source %s dest %s" % (src_hash[:12], dst_hash[:12])))
    return findings


def main(argv=None):
    parser = argparse.ArgumentParser(description="Check copied art against finalise_paths.tsv. Does not copy.")
    parser.add_argument("--root", help="Repository root.")
    parser.add_argument("--ref", help="Git ref whose destinations are checked. Example: bf73865.")
    parser.add_argument("--tsv", help="Manifest path. Default: locate finalise_paths.tsv.")
    args = parser.parse_args(argv)
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    ref = None
    if args.ref:
        ref = resolve_ref(root, args.ref)
        if ref is None:
            print("unknown ref %s" % args.ref, file=sys.stderr)
            return 2
    if args.tsv:
        tsv_path = Path(args.tsv)
        if not tsv_path.is_file():
            print("manifest missing: %s" % tsv_path, file=sys.stderr)
            return 1
        text = tsv_path.read_text(encoding="utf-8-sig")
        hint = tsv_path
    else:
        found, looked = locate_tsv(root, ref)
        if found is None:
            print("finalise_paths.tsv was not found. Nothing was copied by this command.")
            for path in looked:
                print("  looked: %s" % path)
            print("source: art-drafts/phase2/final-review/finalise_paths.tsv (absent on this ref and in the work tree)")
            return 1
        if isinstance(found, tuple):
            text = found[1].decode("utf-8-sig")
            hint = None
            print("manifest: %s" % found[0])
        else:
            text = found.read_text(encoding="utf-8-sig")
            hint = found
            print("manifest: %s" % found)
    try:
        rows = read_rows(text)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    globs, readme, rule_error = readme_text(root, ref, hint if isinstance(hint, Path) else None)
    findings = check(root, ref, hint, rows, globs, rule_error)
    if not findings:
        print("%d rows match %s. No retired drafts." % (len(rows), ref or root))
        return 0
    print("art check failed: %d" % len(findings))
    for line, source, dest, detail in findings:
        print("%s\t%s -> %s\t%s" % (line, source, dest, detail))
    return 1


if __name__ == "__main__":
    sys.exit(main())
