#!/usr/bin/env python3
"""Tests for the mission validator. Run: python3 -m unittest test_validate_missions.py"""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import validate_missions as vm


def redesign(locations=None, exits_from_hall=None, start="hall"):
    if locations is None:
        locations = ["hall", "room"]
    bodies = []
    for ident in locations:
        exits = []
        if ident == "hall":
            for dest in exits_from_hall if exits_from_hall is not None else [item for item in locations if item != "hall"]:
                exits.append({"id": "to-" + dest, "to": dest, "cell": [1, 0], "toCell": [0, 0]})
            exits.append({"id": "leave", "to": "out", "cell": [2, 0]})
        elif ident != "hall":
            exits.append({"id": "back-" + ident, "to": "hall", "cell": [0, 0], "toCell": [1, 0]})
        bodies.append(
            {
                "id": ident,
                "name": ident,
                "board": {"cols": 3, "rows": 2, "blocked": [], "walls": "perimeter"},
                "exits": exits,
            }
        )
    return {
        "schema": 2,
        "id": "m01-sample",
        "name": "Sample",
        "turnLimit": 4,
        "flags": {"done": False},
        "squad": {"size": 2, "startLocation": start, "startCells": [[0, 0], [1, 0]]},
        "locations": bodies,
        "mapView": {"image": "assets/map/overview.png", "nodes": {ident: [0.1, 0.2] for ident in locations}},
        "options": {"available": []},
        "win": [{"type": "flag", "flag": "done"}],
    }


def write_game(root, mission, extra=None):
    game = root / "compliance" / "grok-version"
    missions = game / "missions"
    missions.mkdir(parents=True)
    (game / "assets" / "map").mkdir(parents=True)
    (game / "assets" / "map" / "overview.png").write_bytes(b"png")
    (missions / "m01-sample.json").write_text(json.dumps(mission), encoding="utf-8")
    (missions / "index.json").write_text(
        json.dumps({"schema": 1, "optionsFile": "options.json", "missions": ["m01-sample.json"]}),
        encoding="utf-8",
    )
    (missions / "options.json").write_text(
        json.dumps({"schema": 1, "options": [{"id": "t_present"}]}),
        encoding="utf-8",
    )
    (game / "data").mkdir()
    (game / "data" / "props.json").write_text(json.dumps({"props": {"door_closed": {"interact": "door", "blocksMove": True}}}), encoding="utf-8")
    if extra:
        extra(game)
    return game


def codes(issues):
    return [(issue.severity, issue.code) for issue in issues]


class ValidatorTests(unittest.TestCase):
    def validate(self, mission, extra=None):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            game = write_game(root, mission, extra)
            schema, defs = vm.load_schema()
            return vm.validate_tree(game, root, schema, defs)

    def test_valid_redesign_is_clean(self):
        issues = self.validate(redesign())
        self.assertEqual([issue for issue in issues if issue.severity == "error"], [])

    def test_missing_required_field_names_the_path(self):
        mission = redesign()
        del mission["turnLimit"]
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "schema" and issue.path == "$.turnLimit" for issue in issues))

    def test_duplicate_location_id(self):
        mission = redesign()
        mission["locations"][1]["id"] = "hall"
        mission["mapView"]["nodes"] = {"hall": [0.1, 0.2]}
        issues = self.validate(mission)
        self.assertIn("duplicate-id", [issue.code for issue in issues])

    def test_exit_to_unknown_location(self):
        mission = redesign(exits_from_hall=["attic"])
        mission["mapView"]["nodes"]["attic"] = [0.5, 0.5]
        # attic is not a location; drop the extra node so the failure is the exit.
        del mission["mapView"]["nodes"]["attic"]
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unknown-location" for issue in issues))

    def test_unreachable_location(self):
        mission = redesign(exits_from_hall=[])
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unreachable-location" and "room" in issue.message for issue in issues))

    def test_unreachable_board_cell(self):
        mission = redesign(locations=["hall", "room"])
        mission["locations"][0]["board"]["blocked"] = [[0, 1], [1, 1], [2, 1]]
        mission["locations"][0]["board"]["rows"] = 3
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unreachable-cell" for issue in issues))

    def test_locked_door_is_a_warning(self):
        mission = redesign(locations=["hall", "room"])
        mission["locations"][0]["board"]["rows"] = 3
        mission["locations"][0]["board"]["blocked"] = [[0, 1], [2, 1]]
        mission["locations"][0]["props"] = [
            {"id": "door", "prop": "door_closed", "cell": [1, 1], "state": "locked"}
        ]
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unreachable-behind-lock" for issue in issues))
        self.assertFalse(any(issue.code == "unreachable-cell" for issue in issues))

    def test_missing_asset(self):
        mission = redesign()
        mission["mapView"]["image"] = "assets/map/missing.png"
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "missing-asset" and "missing.png" in issue.message for issue in issues))

    def test_placeholder_asset_uses_mission_prefix(self):
        mission = redesign()
        mission["mapView"]["image"] = "assets/map/{mission}/overview.png"

        def extra(game):
            folder = game / "assets" / "map" / "m01"
            folder.mkdir(parents=True)
            (folder / "overview.png").write_bytes(b"png")

        issues = self.validate(mission, extra)
        self.assertFalse(any(issue.code == "missing-asset" for issue in issues))

    def test_unknown_option(self):
        mission = redesign()
        mission["options"]["available"] = ["not_a_card"]
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unknown-option" for issue in issues))

    def test_unknown_prop(self):
        mission = redesign()
        mission["locations"][0]["props"] = [{"id": "desk", "prop": "not_in_registry", "cell": [2, 1]}]
        issues = self.validate(mission)
        self.assertTrue(any(issue.code == "unknown-prop" for issue in issues))

    def test_map_node_unreachable(self):
        mission = redesign()

        def extra(game):
            payload = {
                "mission": "m01-sample",
                "nodes": {"hall": {"frac": [0.2, 0.2]}, "room": {"frac": [0.8, 0.8]}, "yard": {"frac": [0.1, 0.9]}},
                "links": [{"from": "hall", "to": "room"}],
                "image": "overview.png",
            }
            (game / "assets" / "map" / "map-mission-m01-nodes.json").write_text(json.dumps(payload), encoding="utf-8")

        issues = self.validate(mission, extra)
        self.assertTrue(any(issue.code == "unreachable-node" and "yard" in issue.message for issue in issues))

    def test_invalid_json_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            game = write_game(root, redesign())
            (game / "missions" / "m01-sample.json").write_text("{", encoding="utf-8")
            schema, defs = vm.load_schema()
            issues = vm.validate_tree(game, root, schema, defs)
        self.assertTrue(any(issue.code == "invalid-json" for issue in issues))

    def test_cli_json_and_exit_code(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            game = write_game(root, redesign(exits_from_hall=[]))
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                code = vm.main(["--root", str(root), "--game", str(game), "--json"])
            self.assertEqual(code, 1)
            payload = json.loads(stdout.getvalue())
            self.assertFalse(payload["ok"])
            self.assertGreaterEqual(payload["errorCount"], 1)
            with contextlib.redirect_stdout(io.StringIO()):
                code_text = vm.main(["--root", str(root), "--game", str(game)])
            self.assertEqual(code_text, 1)

    def test_cli_success_exit_code(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            game = write_game(root, redesign())
            with contextlib.redirect_stdout(io.StringIO()):
                code = vm.main(["--root", str(root), "--game", str(game)])
            self.assertEqual(code, 0)

    def test_legacy_board_reports_lock_warning(self):
        legacy = {
            "schema": 1,
            "id": "sample-tiny",
            "name": "Tiny",
            "turnLimit": 2,
            "map": {
                "size": {"cols": 3, "rows": 3},
                "image": "assets/map/overview.png",
                "legend": {
                    ".": {"name": "floor", "cost": 1},
                    "#": {"name": "wall", "cost": None},
                },
                "layout": ["...", "#.#", "..."],
            },
            "squad": {"size": 1, "startCells": [[0, 0]]},
            "props": [{"id": "door", "prop": "door_closed", "cell": [1, 1], "state": "locked"}],
            "flags": {},
            "options": {"available": ["t_present"]},
            "win": [{"type": "flag", "flag": "done"}],
        }
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            game = write_game(root, legacy)
            (game / "missions" / "m01-sample.json").unlink()
            (game / "missions" / "sample-tiny.json").write_text(json.dumps(legacy), encoding="utf-8")
            (game / "missions" / "index.json").write_text(
                json.dumps({"schema": 1, "missions": ["sample-tiny.json"]}),
                encoding="utf-8",
            )
            schema, defs = vm.load_schema()
            issues = vm.validate_tree(game, root, schema, defs)
        self.assertTrue(any(issue.code == "unreachable-behind-lock" for issue in issues))
        self.assertFalse(any(issue.severity == "error" and issue.code == "schema" for issue in issues))


if __name__ == "__main__":
    unittest.main()
