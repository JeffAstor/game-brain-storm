#!/usr/bin/env python3
"""Build a reviewer zip with git archive of compliance/grok-version at a SHA.

    python3 reviewer_zip.py --ref bf73865 --output /tmp/compliance-final.zip

The default output path is /workspace/compliance-game/handoff/compliance-final.zip.
Pass --output when that directory is not the handoff location.

Exclusions are exclude.rules next to this script. The command prints a manifest
and the uncompressed and zip sizes. Exit 1 if a denied path is in the zip.
"""

from __future__ import annotations

import argparse
import fnmatch
import io
import subprocess
import sys
import tarfile
import zipfile
from pathlib import Path

RULES_PATH = Path(__file__).resolve().parent / "exclude.rules"
DEFAULT_OUTPUT = Path("/workspace/compliance-game/handoff/compliance-final.zip")
PREFIX = "compliance/grok-version/"


def find_root(start):
    current = Path(start).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / ".git").exists():
            return candidate
    return current


def resolve_ref(repo, ref):
    for candidate in (ref, "origin/%s" % ref):
        try:
            subprocess.check_call(["git", "rev-parse", "--verify", "--quiet", candidate], cwd=repo, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return candidate
        except subprocess.CalledProcessError:
            continue
    return None


def load_rules(path):
    rules = []
    for line_no, line in enumerate(Path(path).read_text(encoding="utf-8").splitlines(), start=1):
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        parts = stripped.split(None, 1)
        kind, value = parts[0], parts[1] if len(parts) > 1 else ""
        if kind not in ("segment", "prefix", "glob", "name", "prefix-name", "suffix"):
            raise ValueError("%s:%d: unknown kind %s" % (path, line_no, kind))
        rules.append((kind, value))
    if not rules:
        raise ValueError("exclusion list is empty")
    return rules


def ruled_out(rel, rules):
    rel = rel.replace("\\", "/")
    if rel.startswith(PREFIX):
        rel = rel[len(PREFIX):]
    parts = [part for part in rel.split("/") if part]
    base = parts[-1] if parts else rel
    for kind, value in rules:
        if kind == "segment" and value in parts:
            return "%s:%s" % (kind, value)
        if kind == "prefix" and (rel == value.rstrip("/") or rel.startswith(value)):
            return "%s:%s" % (kind, value)
        if kind == "glob" and (fnmatch.fnmatch(rel, value) or fnmatch.fnmatch(base, value)):
            return "%s:%s" % (kind, value)
        if kind == "name" and base == value:
            return "%s:%s" % (kind, value)
        if kind == "prefix-name" and base.startswith(value):
            return "%s:%s" % (kind, value)
        if kind == "suffix" and base.endswith(value):
            return "%s:%s" % (kind, value)
    return None


def archive_members(repo, ref):
    blob = subprocess.check_output(["git", "archive", "--format=tar", ref, "compliance/grok-version"], cwd=repo)
    archive = tarfile.open(fileobj=io.BytesIO(blob), mode="r:")
    members = []
    for member in archive.getmembers():
        if not member.isfile():
            continue
        data = archive.extractfile(member).read()
        members.append((member.name, data))
    return members


def main(argv=None):
    parser = argparse.ArgumentParser(description="Zip compliance/grok-version from a git SHA.")
    parser.add_argument("--root", help="Repository root.")
    parser.add_argument("--ref", required=True, help="Commit, branch, or tag to archive.")
    parser.add_argument("--output", help="Zip path. Default: /workspace/compliance-game/handoff/compliance-final.zip")
    parser.add_argument("--rules", help="Exclusion list. Default: exclude.rules beside this script.")
    args = parser.parse_args(argv)
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    ref = resolve_ref(root, args.ref)
    if ref is None:
        print("unknown ref %s" % args.ref, file=sys.stderr)
        return 2
    output = Path(args.output) if args.output else DEFAULT_OUTPUT
    rules = load_rules(args.rules or RULES_PATH)
    included = []
    excluded = []
    try:
        members = archive_members(root, ref)
    except subprocess.CalledProcessError as exc:
        print("git archive failed: %s" % exc, file=sys.stderr)
        return 2
    for name, data in members:
        rule = ruled_out(name, rules)
        if rule:
            excluded.append((name, rule))
        else:
            included.append((name, data))
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in included:
            archive.writestr(name, data)
    slipped = []
    with zipfile.ZipFile(output) as archive:
        for name in archive.namelist():
            rule = ruled_out(name, rules)
            if rule:
                slipped.append((name, rule))
    if slipped:
        output.unlink(missing_ok=True)
        print("denied path in the zip; archive deleted", file=sys.stderr)
        for name, rule in slipped:
            print("  %s  %s" % (rule, name), file=sys.stderr)
        return 1
    raw = sum(len(data) for _name, data in included)
    print("ref: %s" % ref)
    print("included: %d files, %d bytes uncompressed, zip %d bytes" % (len(included), raw, output.stat().st_size))
    print("excluded: %d files" % len(excluded))
    print("manifest:")
    for name, data in included:
        print("  %d\t%s" % (len(data), name))
    print("wrote %s" % output)
    return 0


if __name__ == "__main__":
    sys.exit(main())
