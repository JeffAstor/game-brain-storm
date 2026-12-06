#!/usr/bin/env python3
"""Tests for the art checker. It must not copy files."""

import hashlib
import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import finalise_art as art

README = textwrap.dedent("""\
    # Pack
    ## f. Retired drafts
    - `tile_partition_*`
    - `old_*/`
    ## g. Next
    """)


def repo_with(files):
    root = Path(tempfile.mkdtemp())
    subprocess.check_call(["git", "init", "-q"], cwd=root)
    subprocess.check_call(["git", "config", "user.email", "t@example.com"], cwd=root)
    subprocess.check_call(["git", "config", "user.name", "Test"], cwd=root)
    for rel, data in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    subprocess.check_call(["git", "add", "."], cwd=root)
    subprocess.check_call(["git", "commit", "-q", "-m", "art"], cwd=root)
    return root


class CheckTests(unittest.TestCase):
    def test_matching_hash_passes(self):
        body = b"floor-art"
        root = repo_with({"compliance/grok-version/assets/tiles/floor.png": body, "art-drafts/phase2/m04/tiles/floor.png": body})
        tsv = root / "art-drafts/phase2/final-review/finalise_paths.tsv"
        tsv.parent.mkdir(parents=True, exist_ok=True)
        tsv.write_text("source\tdest\nart-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n", encoding="utf-8")
        (root / "art-drafts/phase2/README.md").write_text(README, encoding="utf-8")
        self.assertEqual(art.main(["--root", str(root), "--ref", "HEAD", "--tsv", str(tsv)]), 0)
        self.assertEqual(hashlib.sha256((root / "compliance/grok-version/assets/tiles/floor.png").read_bytes()).hexdigest(), hashlib.sha256(body).hexdigest())

    def test_hash_mismatch_and_missing_dest(self):
        root = repo_with({
            "compliance/grok-version/assets/tiles/floor.png": b"in-game",
            "art-drafts/phase2/m04/tiles/floor.png": b"draft",
            "art-drafts/phase2/m04/tiles/other.png": b"other",
        })
        tsv = root / "manifest.tsv"
        tsv.write_text(
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n"
            "art-drafts/phase2/m04/tiles/other.png\tassets/tiles/missing.png\n",
            encoding="utf-8",
        )
        (root / "art-drafts/phase2").mkdir(parents=True, exist_ok=True)
        (root / "art-drafts/phase2/README.md").write_text(README, encoding="utf-8")
        self.assertEqual(art.main(["--root", str(root), "--ref", "HEAD", "--tsv", str(tsv)]), 1)

    def test_retired_path_is_reported(self):
        body = b"old"
        root = repo_with({
            "compliance/grok-version/assets/tiles/partition.png": body,
            "art-drafts/phase2/m04/tiles/tile_partition_v.png": body,
        })
        tsv = root / "manifest.tsv"
        tsv.write_text("source\tdest\nart-drafts/phase2/m04/tiles/tile_partition_v.png\tassets/tiles/partition.png\n", encoding="utf-8")
        (root / "art-drafts/phase2/README.md").write_text(README, encoding="utf-8")
        self.assertEqual(art.main(["--root", str(root), "--ref", "HEAD", "--tsv", str(tsv)]), 1)

    def test_missing_manifest(self):
        root = repo_with({"compliance/grok-version/index.html": b"<html>"})
        self.assertEqual(art.main(["--root", str(root), "--ref", "HEAD"]), 1)

    def test_section_f_parser(self):
        body = art.extract_section_f(README)
        self.assertIn("tile_partition_*", art.globs_from_section_f(body))


if __name__ == "__main__":
    unittest.main()
