#!/usr/bin/env python3
"""Tests for the reviewer zip."""

import contextlib
import io
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import reviewer_zip as rz

RULES = Path(__file__).resolve().parent / "exclude.rules"


def sample_tree(root):
    files = {
        "compliance/grok-version/index.html": b"<html></html>",
        "compliance/grok-version/missions/m00.json": b"{}",
        "compliance/Design/Compliance-Design-Document.md": b"# design",
        "compliance/Design/Compliance-Design-Document.bak.md": b"old",
        "compliance/grok-version-phase0-backup/index.html": b"legacy",
        "compliance/grok-version-phase1-backup/js/main.js": b"legacy",
        "compliance/grok-version/tools/dev/finalise_art/logs/finalise.tsv": b"log",
        "compliance/grok-version/notes.log": b"log",
        "compliance/grok-version/build.tmp": b"tmp",
        "node_modules/left-pad/index.js": b"nope",
        "handoff/previous.zip": b"zip",
        ".git/HEAD": b"ref: refs/heads/main",
        ".DS_Store": b"junk",
        "compliance/grok-version/assets/old_34/wall.png": b"retired",
        "compliance/grok-version/assets/tiles/floor.png": b"art",
    }
    for rel, data in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return files


class ZipTests(unittest.TestCase):
    def test_rules_file_is_the_only_list_and_parses(self):
        rules = rz.load_rules(RULES)
        kinds = {kind for kind, _value in rules}
        self.assertIn("segment", kinds)
        self.assertIn("prefix", kinds)
        self.assertIn("glob", kinds)
        self.assertTrue(any(value == ".git" for kind, value in rules if kind == "segment"))

    def test_dry_run_reports_and_writes_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sample_tree(root)
            output = root / "handoff" / "compliance-final.zip"
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                code = rz.main(["--root", str(root), "--output", str(output), "--rules", str(RULES), "--dry-run"])
            self.assertEqual(code, 0)
            self.assertFalse(output.exists())
            text = stdout.getvalue()
            self.assertIn("included:", text)
            self.assertIn("excluded:", text)
            self.assertIn("prefix:compliance/grok-version-phase0-backup/", text)
            self.assertIn("dry-run", text)

    def test_zip_contains_the_game_and_rejects_a_planted_deny_entry(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sample_tree(root)
            output = root / "handoff" / "compliance-final.zip"
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                code = rz.main(["--root", str(root), "--output", str(output), "--rules", str(RULES)])
            self.assertEqual(code, 0, stdout.getvalue())
            with zipfile.ZipFile(output) as archive:
                names = set(archive.namelist())
            self.assertIn("compliance/grok-version/index.html", names)
            self.assertIn("compliance/Design/Compliance-Design-Document.md", names)
            self.assertIn("compliance/grok-version/assets/tiles/floor.png", names)
            for banned in (
                ".git/HEAD",
                ".DS_Store",
                "node_modules/left-pad/index.js",
                "compliance/grok-version-phase0-backup/index.html",
                "compliance/grok-version-phase1-backup/js/main.js",
                "compliance/Design/Compliance-Design-Document.bak.md",
                "compliance/grok-version/tools/dev/finalise_art/logs/finalise.tsv",
                "compliance/grok-version/notes.log",
                "compliance/grok-version/build.tmp",
                "handoff/previous.zip",
                "compliance/grok-version/assets/old_34/wall.png",
            ):
                self.assertNotIn(banned, names)
            rules = rz.load_rules(RULES)
            self.assertEqual(rz.audit_names(names, rules), [])
            with zipfile.ZipFile(output, "a") as archive:
                archive.writestr("node_modules/slipped.js", b"nope")
            with zipfile.ZipFile(output) as archive:
                bad = rz.audit_names(archive.namelist(), rules)
            self.assertTrue(any(rel == "node_modules/slipped.js" for rel, _rule in bad))

    def test_symlink_is_excluded(self):
        rules = rz.load_rules(RULES)
        self.assertTrue(rz.rule_hits("compliance/grok-version/link", rules, is_symlink=True))
        self.assertFalse(rz.rule_hits("compliance/grok-version/index.html", rules, is_symlink=False))


if __name__ == "__main__":
    unittest.main()
