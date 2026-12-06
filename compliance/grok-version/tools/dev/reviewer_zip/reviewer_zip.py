#!/usr/bin/env python3
"""Build handoff/compliance-final.zip for reviewers.

Exclusion rules live in exclude.rules. After the archive is written, every
entry is checked against that list and the zip is deleted if one slipped in.
"""

from __future__ import annotations

import argparse
import fnmatch
import os
import sys
import zipfile
from collections import Counter
from pathlib import Path

RULES_PATH = Path(__file__).resolve().parent / "exclude.rules"
DEFAULT_OUTPUT = Path("handoff") / "compliance-final.zip"


def find_root(start):
    current = Path(start).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / "compliance" / "grok-version").is_dir():
            return candidate
    return current


def load_rules(path):
    rules = []
    for line_no, line in enumerate(Path(path).read_text(encoding="utf-8").splitlines(), start=1):
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        parts = stripped.split(None, 1)
        kind = parts[0]
        value = parts[1] if len(parts) > 1 else ""
        if kind not in ("segment", "segment-glob", "prefix", "glob", "name", "prefix-name", "suffix", "symlink"):
            raise ValueError("%s:%d: unknown rule kind %r" % (path, line_no, kind))
        if kind != "symlink" and not value:
            raise ValueError("%s:%d: %s needs a value" % (path, line_no, kind))
        rules.append((kind, value))
    if not rules:
        raise ValueError("exclusion list is empty: %s" % path)
    return rules


def _clean(rel):
    rel = rel.replace("\\", "/")
    while rel.startswith("./"):
        rel = rel[2:]
    return rel.lstrip("/")


def rule_hits(rel, rules, is_symlink=False):
    rel = _clean(rel)
    parts = [part for part in rel.split("/") if part]
    base = parts[-1] if parts else rel
    hits = []
    for kind, value in rules:
        matched = False
        if kind == "segment":
            matched = value in parts
        elif kind == "segment-glob":
            matched = any(fnmatch.fnmatch(part, value) for part in parts)
        elif kind == "prefix":
            matched = rel == value.rstrip("/") or rel.startswith(value)
        elif kind == "glob":
            matched = fnmatch.fnmatch(rel, value)
        elif kind == "name":
            matched = base == value
        elif kind == "prefix-name":
            matched = base.startswith(value)
        elif kind == "suffix":
            matched = base.endswith(value)
        elif kind == "symlink":
            matched = is_symlink
        if matched:
            hits.append("%s:%s" % (kind, value) if value else kind)
    return hits


def scan(root, rules, output_rel=None):
    root = Path(root).resolve()
    included = []
    excluded = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        dirnames.sort()
        for name in sorted(filenames):
            path = Path(dirpath) / name
            rel = path.relative_to(root).as_posix()
            link = path.is_symlink()
            hits = rule_hits(rel, rules, is_symlink=link)
            if output_rel and rel == output_rel:
                hits = hits or ["output"]
            if hits:
                excluded.append((rel, hits[0], path))
            else:
                included.append((rel, path))
    return included, excluded


def audit_names(names, rules):
    bad = []
    for name in names:
        rel = name.replace("\\", "/").rstrip("/")
        if rel.endswith("/") or not rel:
            continue
        hits = rule_hits(rel, rules, is_symlink=False)
        if hits:
            bad.append((rel, hits[0]))
    return bad


def summarise(included, excluded):
    excluded_bytes = 0
    by_rule = Counter()
    for rel, rule, path in excluded:
        by_rule[rule] += 1
        try:
            if path.is_file() and not path.is_symlink():
                excluded_bytes += path.stat().st_size
        except OSError:
            pass
    included_bytes = 0
    by_top = Counter()
    for rel, path in included:
        top = rel.split("/")[0]
        by_top[top] += 1
        try:
            included_bytes += path.stat().st_size
        except OSError:
            pass
    lines = [
        "included: %d files, %d bytes" % (len(included), included_bytes),
        "excluded: %d files" % len(excluded),
        "included by top folder:",
    ]
    for name, count in sorted(by_top.items()):
        lines.append("  %s: %d" % (name, count))
    lines.append("excluded by rule:")
    for name, count in sorted(by_rule.items()):
        lines.append("  %s: %d" % (name, count))
    return "\n".join(lines) + "\n"


def write_zip(included, output):
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for rel, path in included:
            archive.write(path, rel)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Build a reviewer zip of the Compliance game.")
    parser.add_argument("--root", help="Repository root.")
    parser.add_argument("--output", help="Zip path. Default: <root>/handoff/compliance-final.zip.")
    parser.add_argument("--rules", help="Exclusion list. Default: exclude.rules beside this script.")
    parser.add_argument("--dry-run", action="store_true", help="Print the summary and do not write the zip.")
    args = parser.parse_args(argv)
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    output = Path(args.output) if args.output else root / DEFAULT_OUTPUT
    if not output.is_absolute():
        output = root / output
    rules_path = Path(args.rules) if args.rules else RULES_PATH
    try:
        rules = load_rules(rules_path)
    except (OSError, ValueError) as exc:
        print(str(exc), file=sys.stderr)
        return 2
    try:
        output_rel = output.resolve().relative_to(root).as_posix()
    except ValueError:
        output_rel = None
    included, excluded = scan(root, rules, output_rel)
    slipped = [(rel, rule) for rel, path in included if rule_hits(rel, rules)]
    if slipped:
        print("deny list matched files that were about to be included:", file=sys.stderr)
        for rel, _path in included:
            hits = rule_hits(rel, rules)
            if hits:
                print("  %s  %s" % (hits[0], rel), file=sys.stderr)
        return 1
    sys.stdout.write(summarise(included, excluded))
    if args.dry_run:
        print("dry-run: %s was not written" % output)
        return 0
    try:
        write_zip(included, output)
        with zipfile.ZipFile(output) as archive:
            bad = audit_names(archive.namelist(), rules)
    except (OSError, zipfile.BadZipFile) as exc:
        print("zip failed: %s" % exc, file=sys.stderr)
        return 1
    if bad:
        output.unlink(missing_ok=True)
        print("deny-list entry slipped into the zip; archive deleted:", file=sys.stderr)
        for rel, rule in bad:
            print("  %s  %s" % (rule, rel), file=sys.stderr)
        return 1
    print("wrote %s (%d entries)" % (output, len(included)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
