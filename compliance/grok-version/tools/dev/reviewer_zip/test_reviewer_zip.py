#!/usr/bin/env python3
"""Tests for the git-archive reviewer zip."""

import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import reviewer_zip as rz

RULES = Path(__file__).resolve().parent / "exclude.rules"


def git_repo():
    root = Path(tempfile.mkdtemp())
    subprocess.check_call(["git", "init", "-q"], cwd=root)
    subprocess.check_call(["git", "config", "user.email", "t@example.com"], cwd=root)
    subprocess.check_call(["git", "config", "user.name", "Test"], cwd=root)
    files = {
        "compliance/grok-version/index.html": b"<html>",
        "compliance/grok-version/design/m04-drafts/README.md": b"draft",
        "compliance/grok-version/assets/cards/card_v1.png": b"oldart",
        "compliance/grok-version/assets/cards/card.png": b"art",
        "compliance/grok-version/node_modules/pkg/index.js": b"dep",
        "compliance/grok-version/tests/fixtures/m01-legacy.json": b"{}",
        "compliance/grok-version/notes.log": b"log",
    }
    for rel, data in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    subprocess.check_call(["git", "add", "."], cwd=root)
    subprocess.check_call(["git", "commit", "-q", "-m", "game"], cwd=root)
    return root


class ZipTests(unittest.TestCase):
    def test_archive_drops_drafts_legacy_and_v1(self):
        root = git_repo()
        output = root / "out" / "compliance-final.zip"
        code = rz.main(["--root", str(root), "--ref", "HEAD", "--output", str(output), "--rules", str(RULES)])
        self.assertEqual(code, 0)
        with zipfile.ZipFile(output) as archive:
            names = set(archive.namelist())
        self.assertIn("compliance/grok-version/index.html", names)
        self.assertIn("compliance/grok-version/assets/cards/card.png", names)
        self.assertNotIn("compliance/grok-version/design/m04-drafts/README.md", names)
        self.assertNotIn("compliance/grok-version/assets/cards/card_v1.png", names)
        self.assertNotIn("compliance/grok-version/node_modules/pkg/index.js", names)
        self.assertNotIn("compliance/grok-version/tests/fixtures/m01-legacy.json", names)
        self.assertNotIn("compliance/grok-version/notes.log", names)
        rules = rz.load_rules(RULES)
        self.assertTrue(all(rz.ruled_out(name, rules) is None for name in names))


if __name__ == "__main__":
    unittest.main()
