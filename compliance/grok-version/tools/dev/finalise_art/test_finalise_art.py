#!/usr/bin/env python3
"""Tests for the art finalise script."""

import contextlib
import hashlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import finalise_art as art


README = """# Phase 2 art pack

## e. In progress
Still being painted.

## f. Retired drafts

Do not copy these. They were replaced and left on disk so the history stays:

- `old_*/`
- `retired/`
- `tile_partition_*`
- `tile_station_wall_*`
- `tile_departures_board_3x1*`

## g. Next
Something else.
"""


def tree():
    root = Path(tempfile.mkdtemp())
    game = root / "compliance" / "grok-version"
    (game / "assets" / "tiles").mkdir(parents=True)
    pack = root / "art-drafts" / "phase2"
    (pack / "final-review").mkdir(parents=True)
    (pack / "README.md").write_text(README, encoding="utf-8")
    (pack / "m04" / "tiles").mkdir(parents=True)
    (pack / "m04" / "old_34").mkdir(parents=True)
    (pack / "m04" / "tiles" / "floor.png").write_bytes(b"floor-art")
    (pack / "m04" / "tiles" / "tile_partition_v.png").write_bytes(b"old-partition")
    (pack / "m04" / "old_34" / "wall.png").write_bytes(b"retired-wall")
    (pack / "m04" / "tiles" / "other.png").write_bytes(b"other-art")
    return root, game, pack


def write_tsv(pack, body):
    path = pack / "final-review" / "finalise_paths.tsv"
    path.write_text(body, encoding="utf-8")
    return path


class FinaliseTests(unittest.TestCase):
    def test_section_f_extracts_globs(self):
        body = art.extract_section_f(README)
        globs = art.globs_from_section_f(body)
        self.assertIn("tile_partition_*", globs)
        self.assertIn("old_*/", globs)
        self.assertNotIn("Something else.", globs)

    def test_dry_run_is_the_default_and_does_not_copy(self):
        root, game, pack = tree()
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game)])
        self.assertEqual(code, 0)
        self.assertIn("would-copy", stdout.getvalue())
        self.assertIn("dry-run", stdout.getvalue())
        self.assertFalse((game / "assets" / "tiles" / "floor.png").exists())

    def test_apply_copies_and_logs_hash(self):
        root, game, pack = tree()
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n",
        )
        log = root / "finalise.tsv"
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply", "--log", str(log)])
        self.assertEqual(code, 0)
        dest = game / "assets" / "tiles" / "floor.png"
        self.assertEqual(dest.read_bytes(), b"floor-art")
        logged = log.read_text(encoding="utf-8").strip().splitlines()
        self.assertEqual(logged[0].split("\t"), ["timestamp", "source", "dest", "action", "sha256"])
        cols = logged[1].split("\t")
        self.assertEqual(cols[3], "copy")
        self.assertEqual(cols[4], hashlib.sha256(b"floor-art").hexdigest())
        self.assertTrue(cols[0].endswith("Z"))

    def test_missing_source_is_flagged(self):
        root, game, pack = tree()
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/nope.png\tassets/tiles/nope.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply"])
        self.assertEqual(code, 1)
        self.assertIn("missing", stdout.getvalue())
        self.assertFalse((game / "assets" / "tiles" / "nope.png").exists())

    def test_destination_clash_and_two_sources(self):
        root, game, pack = tree()
        dest = game / "assets" / "tiles" / "floor.png"
        dest.write_bytes(b"already-there")
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n"
            "art-drafts/phase2/m04/tiles/other.png\tassets/tiles/shared.png\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/shared.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply"])
        self.assertEqual(code, 1)
        text = stdout.getvalue()
        self.assertIn("clash-dest", text)
        self.assertIn("clash-sources", text)
        self.assertEqual(dest.read_bytes(), b"already-there")
        self.assertFalse((game / "assets" / "tiles" / "shared.png").exists())

    def test_retired_directory_and_section_f_glob_are_refused(self):
        root, game, pack = tree()
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/old_34/wall.png\tassets/tiles/wall.png\n"
            "art-drafts/phase2/m04/tiles/tile_partition_v.png\tassets/tiles/partition.png\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply"])
        self.assertEqual(code, 1)
        text = stdout.getvalue()
        retired_lines = [line for line in text.splitlines() if line.startswith("retired")]
        self.assertEqual(len(retired_lines), 2)
        self.assertIn("old_34", text)
        self.assertIn("tile_partition_*", text)
        self.assertFalse((game / "assets" / "tiles" / "floor.png").exists())

    def test_missing_section_f_refuses_the_run(self):
        root, game, pack = tree()
        (pack / "README.md").write_text("# Pack\n\n## a. Hello\nNo retirement section.\n", encoding="utf-8")
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply"])
        self.assertEqual(code, 1)
        self.assertIn("section f", stdout.getvalue())
        self.assertFalse((game / "assets" / "tiles" / "floor.png").exists())

    def test_identical_destination_is_not_a_clash(self):
        root, game, pack = tree()
        dest = game / "assets" / "tiles" / "floor.png"
        dest.write_bytes(b"floor-art")
        write_tsv(
            pack,
            "source\tdest\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game)])
        self.assertEqual(code, 0)
        self.assertIn("skip-identical", stdout.getvalue())

    def test_unapproved_status_is_skipped(self):
        root, game, pack = tree()
        write_tsv(
            pack,
            "source\tdest\tstatus\n"
            "art-drafts/phase2/m04/tiles/floor.png\tassets/tiles/floor.png\tapproved\n"
            "art-drafts/phase2/m04/tiles/other.png\tassets/tiles/other.png\tdraft\n",
        )
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            code = art.main(["--root", str(root), "--game", str(game), "--apply", "--log", str(root / "finalise.tsv")])
        self.assertEqual(code, 0)
        self.assertTrue((game / "assets" / "tiles" / "floor.png").is_file())
        self.assertFalse((game / "assets" / "tiles" / "other.png").exists())
        self.assertIn("skip-not-approved", stdout.getvalue())

    def test_locate_finds_the_pack_tsv(self):
        root, _game, pack = tree()
        path = write_tsv(pack, "source\tdest\n")
        found, _looked = art.locate_tsv(root)
        self.assertEqual(found, path)


if __name__ == "__main__":
    unittest.main()
