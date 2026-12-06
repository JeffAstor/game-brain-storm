#!/usr/bin/env python3
"""Validate Compliance mission data against the provisional schema.

The schema file is schema/mission.schema.json. Structural checks come from
that file. Cross-references, missing assets, and map/board reachability are
checked here. See README.md for assumptions and exit codes.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

SCHEMA_PATH = Path(__file__).resolve().parent / "schema" / "mission.schema.json"
IMAGE_SUFFIXES = (".png", ".jpg", ".jpeg", ".webp", ".gif")
LEAVE_IDS = {"out", "exit"}
ASSET_KEYS = {
    "image",
    "image_920",
    "portrait",
    "filePortrait",
    "figure",
    "sprite",
    "file",
}


class Issue:
    def __init__(self, severity, file, path, code, message):
        self.severity = severity
        self.file = file
        self.path = path
        self.code = code
        self.message = message

    def to_dict(self):
        return {
            "severity": self.severity,
            "file": self.file,
            "path": self.path,
            "code": self.code,
            "message": self.message,
        }


def _is_type(value, name):
    if name == "object":
        return isinstance(value, dict)
    if name == "array":
        return isinstance(value, list)
    if name == "string":
        return isinstance(value, str)
    if name == "integer":
        return isinstance(value, int) and not isinstance(value, bool)
    if name == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if name == "boolean":
        return isinstance(value, bool)
    if name == "null":
        return value is None
    return True


def _type_ok(value, spec):
    if isinstance(spec, list):
        return any(_is_type(value, name) for name in spec)
    return _is_type(value, spec)


def _deref(schema, defs):
    if isinstance(schema, dict) and "$ref" in schema:
        ref = schema["$ref"]
        if not ref.startswith("#/$defs/"):
            raise ValueError("only local $ref is supported: %s" % ref)
        name = ref[len("#/$defs/") :]
        if name not in defs:
            raise ValueError("unknown $ref %s" % ref)
        return defs[name]
    return schema


def schema_errors(data, schema, defs, path="$"):
    """Return structural errors for the subset of JSON Schema this tool speaks."""
    schema = _deref(schema, defs)
    errors = []
    if "oneOf" in schema:
        branches = []
        for index, branch in enumerate(schema["oneOf"]):
            branch_schema = _deref(branch, defs)
            title = branch_schema.get("title") or branch.get("$ref", str(index))
            found = schema_errors(data, branch_schema, defs, path)
            branches.append((title, found))
        clean = [item for item in branches if not item[1]]
        if len(clean) == 1:
            return []
        if len(clean) > 1:
            names = ", ".join(item[0] for item in clean)
            return [(path, "matches more than one shape: %s" % names)]
        title, found = min(branches, key=lambda item: len(item[1]))
        return [(path, "does not match a provisional shape (closest: %s)" % title)] + found

    if "const" in schema and data != schema["const"]:
        errors.append((path, "expected %s" % json.dumps(schema["const"])))
    if "enum" in schema and data not in schema["enum"]:
        errors.append((path, "expected one of %s" % ", ".join(json.dumps(item) for item in schema["enum"])))
    if "type" in schema and not _type_ok(data, schema["type"]):
        errors.append((path, "expected type %s" % schema["type"]))
        return errors

    if isinstance(data, str) and "minLength" in schema and len(data) < schema["minLength"]:
        errors.append((path, "shorter than %s characters" % schema["minLength"]))
    if isinstance(data, (int, float)) and not isinstance(data, bool):
        if "minimum" in schema and data < schema["minimum"]:
            errors.append((path, "below minimum %s" % schema["minimum"]))
        if "maximum" in schema and data > schema["maximum"]:
            errors.append((path, "above maximum %s" % schema["maximum"]))

    object_like = schema.get("type") == "object" or "properties" in schema or "required" in schema
    if object_like and isinstance(data, dict):
        if "minProperties" in schema and len(data) < schema["minProperties"]:
            errors.append((path, "needs at least %s properties" % schema["minProperties"]))
        props = schema.get("properties") or {}
        for key in schema.get("required") or []:
            if key not in data:
                errors.append(("%s.%s" % (path, key), "missing required property"))
        additional = schema.get("additionalProperties", True)
        for key, value in data.items():
            child = "%s.%s" % (path, key)
            if key in props:
                errors.extend(schema_errors(value, props[key], defs, child))
            elif additional is False:
                errors.append((child, "property is not in the provisional schema"))
            elif isinstance(additional, dict):
                errors.extend(schema_errors(value, additional, defs, child))

    array_like = schema.get("type") == "array" or "items" in schema
    if array_like and isinstance(data, list):
        if "minItems" in schema and len(data) < schema["minItems"]:
            errors.append((path, "needs at least %s items" % schema["minItems"]))
        if "maxItems" in schema and len(data) > schema["maxItems"]:
            errors.append((path, "allows at most %s items" % schema["maxItems"]))
        if "items" in schema:
            for index, value in enumerate(data):
                errors.extend(schema_errors(value, schema["items"], defs, "%s[%d]" % (path, index)))
    return errors


def load_schema(path=None):
    schema_path = Path(path) if path else SCHEMA_PATH
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    return schema, schema.get("$defs") or {}


def classify(data):
    if not isinstance(data, dict):
        return None
    schema = data.get("schema")
    if schema == 2 and isinstance(data.get("locations"), list):
        return "redesignMission"
    if schema == 2 and isinstance(data.get("order"), list) and isinstance(data.get("roster"), dict):
        return "campaignFile"
    if schema == 1 and "missionMap" in data and isinstance(data.get("locations"), list):
        return "mission"
    if schema == 1 and isinstance(data.get("map"), dict) and isinstance(data["map"].get("layout"), list):
        return "legacyMission"
    if schema == 1 and isinstance(data.get("districts"), list) and isinstance(data.get("sites"), list):
        return "chapter"
    if schema == 1 and isinstance(data.get("missions"), list) and "turnLimit" not in data and "locations" not in data:
        return "indexFile"
    if schema == 1 and isinstance(data.get("options"), list) and "turnLimit" not in data and "id" not in data:
        return "optionsFile"
    if "schema" not in data and isinstance(data.get("nodes"), dict) and isinstance(data.get("links"), list):
        return "mapNodes"
    if "schema" not in data and isinstance(data.get("default"), str) and "locations" not in data:
        return "campaignsIndex"
    return None


def _cell(value):
    if isinstance(value, (list, tuple)) and len(value) == 2 and all(isinstance(n, (int, float)) and not isinstance(n, bool) for n in value):
        return (int(value[0]), int(value[1]))
    return None


def _mission_token(mission_id):
    if not isinstance(mission_id, str):
        return None
    token = []
    for char in mission_id:
        if char.isdigit() or (token and char.isdigit()):
            token.append(char)
        elif not token and char == "m":
            token.append(char)
        elif token and token[0] == "m" and char.isdigit():
            token.append(char)
        else:
            break
    text = "".join(token)
    return text if len(text) > 1 else None


def _expand_asset(raw, mission_id):
    if not isinstance(raw, str) or not raw:
        return []
    if "{mission}" not in raw and "{missionId}" not in raw:
        return [raw]
    token = _mission_token(mission_id) or mission_id or ""
    candidates = []
    for replacement in (token, mission_id or ""):
        if not replacement:
            continue
        expanded = raw.replace("{mission}", replacement).replace("{missionId}", replacement)
        if expanded not in candidates:
            candidates.append(expanded)
    return candidates


def _looks_like_asset(raw):
    if not isinstance(raw, str) or not raw or raw.startswith("http"):
        return False
    lower = raw.lower()
    if lower.startswith("assets/") or "/assets/" in lower:
        return True
    return "/" in raw and lower.endswith(IMAGE_SUFFIXES)


def _iter_assets(data, path="$"):
    if isinstance(data, dict):
        for key, value in data.items():
            child = "%s.%s" % (path, key)
            if key in ASSET_KEYS and isinstance(value, str):
                yield child, value
            else:
                yield from _iter_assets(value, child)
    elif isinstance(data, list):
        for index, value in enumerate(data):
            yield from _iter_assets(value, "%s[%d]" % (path, index))


def _resolve_existing(candidates, roots):
    tried = []
    for raw in candidates:
        for root in roots:
            if root is None:
                continue
            path = (root / raw).resolve()
            tried.append(path)
            if path.is_file():
                return path, tried
    return None, tried


def _add(issues, severity, file, path, code, message):
    issues.append(Issue(severity, file, path, code, message))


def _duplicates(values):
    seen = {}
    dups = []
    for value, path in values:
        if value in seen:
            dups.append((value, seen[value], path))
        else:
            seen[value] = path
    return dups


def _walk_conditions(node, path, found):
    if isinstance(node, list):
        for index, item in enumerate(node):
            _walk_conditions(item, "%s[%d]" % (path, index), found)
        return
    if not isinstance(node, dict):
        return
    if "type" in node or "of" in node or "flag" in node or "target" in node:
        found.append((path, node))
    for key, value in node.items():
        if key == "type":
            continue
        if isinstance(value, (dict, list)):
            _walk_conditions(value, "%s.%s" % (path, key), found)


def _edge_blocks(edge, ignore_locks):
    if not isinstance(edge, dict):
        return False
    if edge.get("blocksMove") is True:
        return True
    if edge.get("blocksMove") is False:
        return False
    kind = edge.get("kind")
    state = edge.get("state")
    if kind in ("wall", "window"):
        return True
    if kind == "door":
        return state == "locked" and not ignore_locks
    if kind == "post":
        return False
    return False


def _neighbors(cell, cols, rows, blocked, locks, edges, ignore_locks):
    col, row = cell
    steps = ((0, -1, "n", 0, 0), (0, 1, "n", 0, 1), (-1, 0, "w", 0, 0), (1, 0, "w", 1, 0))
    # Movement crosses the north edge of the southern cell, or the west edge of the eastern cell.
    for dc, dr, side, east, south in steps:
        nxt = (col + dc, row + dr)
        if not (0 <= nxt[0] < cols and 0 <= nxt[1] < rows):
            continue
        if side == "n":
            edge_cell = (col, row + south)
        else:
            edge_cell = (col + east, row)
        edge = edges.get((edge_cell, side))
        if edge and _edge_blocks(edge, ignore_locks):
            continue
        if nxt in blocked:
            continue
        if nxt in locks and not ignore_locks:
            continue
        yield nxt


def _reachable(starts, cols, rows, blocked, locks, edges, ignore_locks):
    seen = set()
    stack = []
    for cell in starts:
        if cell in blocked:
            continue
        if cell in locks and not ignore_locks:
            continue
        if 0 <= cell[0] < cols and 0 <= cell[1] < rows:
            stack.append(cell)
    while stack:
        cell = stack.pop()
        if cell in seen:
            continue
        seen.add(cell)
        stack.extend(_neighbors(cell, cols, rows, blocked, locks, edges, ignore_locks))
    return seen


def _components(cells, cols, rows, blocked, locks, edges):
    remaining = set(cells)
    groups = []
    while remaining:
        start = remaining.pop()
        reach = _reachable([start], cols, rows, blocked, locks, edges, True)
        groups.append(reach & (set(cells) | {start}))
        remaining -= reach
    return groups


def _format_cells(cells, limit=8):
    ordered = sorted(cells, key=lambda item: (item[1], item[0]))
    shown = ["(%d,%d)" % cell for cell in ordered[:limit]]
    extra = len(ordered) - len(shown)
    text = ", ".join(shown)
    if extra > 0:
        text += " and %d more" % extra
    return text


def _legend_blocked(layout, legend, issues, file, path):
    hard = set()
    rows = len(layout)
    cols = max((len(line) for line in layout), default=0)
    for r, line in enumerate(layout):
        if not isinstance(line, str):
            _add(issues, "error", file, "%s[%d]" % (path, r), "layout-row", "layout row is not a string")
            continue
        for c, char in enumerate(line):
            entry = legend.get(char) if isinstance(legend, dict) else None
            if entry is None:
                _add(issues, "error", file, "%s[%d]" % (path, r), "legend-char", "character %r is not in the legend" % char)
                hard.add((c, r))
                continue
            cost = entry.get("cost", 1) if isinstance(entry, dict) else 1
            blocks = isinstance(entry, dict) and entry.get("blocksMove") is True
            if cost is None or blocks:
                hard.add((c, r))
    return hard, cols, rows


def _doorish(prop, registry):
    kind = ""
    if isinstance(registry, dict):
        kind = registry.get("interact") or ""
    token = prop.get("prop") or prop.get("kind") or ""
    if kind == "door" or str(token).startswith("door"):
        return True
    return prop.get("state") in ("locked", "closed", "open") and "door" in str(token)


def _prop_blocks(prop, registry):
    """Return (hard, lock) for a prop cell. A locked door is a lock, not a wall."""
    cell = _cell(prop.get("cell"))
    if cell is None:
        return None, None
    if _doorish(prop, registry):
        if prop.get("state") == "locked":
            return None, cell
        return None, None
    if prop.get("blocksMove") is True:
        return cell, None
    if prop.get("blocksMove") is False:
        return None, None
    if isinstance(registry, dict) and registry.get("blocksMove") is True:
        return cell, None
    return None, None


def _edge_index(edges):
    indexed = {}
    if not isinstance(edges, list):
        return indexed
    for edge in edges:
        if not isinstance(edge, dict):
            continue
        if edge.get("side") not in ("n", "w"):
            continue
        if not isinstance(edge.get("c"), int) or not isinstance(edge.get("r"), int):
            continue
        indexed[((edge["c"], edge["r"]), edge["side"])] = edge
    return indexed


def _check_board(issues, file, path, cols, rows, hard, locks, edges, starts, label):
    if cols < 1 or rows < 1:
        return
    in_bounds = []
    for cell in starts:
        if not (0 <= cell[0] < cols and 0 <= cell[1] < rows):
            _add(issues, "error", file, path, "start-off-board", "%s start %s is outside the %dx%d board" % (label, cell, cols, rows))
        elif cell in hard:
            _add(issues, "error", file, path, "start-blocked", "%s start %s is on a blocked cell" % (label, cell))
        else:
            in_bounds.append(cell)
    interesting = []
    for r in range(rows):
        for c in range(cols):
            cell = (c, r)
            if cell in hard:
                continue
            interesting.append(cell)
    if not in_bounds:
        groups = _components(interesting, cols, rows, hard, set(), edges)
        if len(groups) > 1:
            _add(
                issues,
                "error",
                file,
                path,
                "disconnected-board",
                "%s has %d disconnected walkable regions and no entry cell" % (label, len(groups)),
            )
        return
    strict = _reachable(in_bounds, cols, rows, hard, locks, edges, False)
    opened = _reachable(in_bounds, cols, rows, hard, set(), edges, True)
    walled = [cell for cell in interesting if cell not in opened]
    behind = [cell for cell in interesting if cell in opened and cell not in strict and cell not in locks]
    if walled:
        _add(
            issues,
            "error",
            file,
            path,
            "unreachable-cell",
            "%s has walkable cells with no path from the start: %s" % (label, _format_cells(walled)),
        )
    if behind:
        _add(
            issues,
            "warning",
            file,
            path,
            "unreachable-behind-lock",
            "%s cells are reachable only after a locked door opens: %s" % (label, _format_cells(behind)),
        )


def _check_refs(issues, file, model, option_ids, flag_names):
    targets = model["targets"]
    props = model["props"]
    items = model["items"]
    locations = set(model["locations"])
    for value, first, second in _duplicates(targets + props + items + model["exits"] + model["location_ids"]):
        _add(issues, "error", file, second, "duplicate-id", "duplicate id %r (also at %s)" % (value, first))
    target_ids = {value for value, _path in targets}
    prop_ids = {value for value, _path in props}
    item_ids = {value for value, _path in items}
    for path, cond in model["conditions"]:
        target = cond.get("target")
        if isinstance(target, str) and target not in target_ids:
            _add(issues, "error", file, path + ".target", "unknown-target", "target %r is not defined" % target)
        prop = cond.get("prop")
        if isinstance(prop, str) and prop not in prop_ids:
            _add(issues, "error", file, path + ".prop", "unknown-prop-ref", "prop %r is not defined" % prop)
        item = cond.get("item")
        if isinstance(item, str) and item not in item_ids:
            _add(issues, "error", file, path + ".item", "unknown-item", "item %r is not defined" % item)
        for listed in cond.get("items") or []:
            if isinstance(listed, str) and listed not in item_ids:
                _add(issues, "error", file, path + ".items", "unknown-item", "item %r is not defined" % listed)
        flag = cond.get("flag")
        if isinstance(flag, str) and flag not in flag_names:
            _add(issues, "warning", file, path + ".flag", "undeclared-flag", "flag %r is not declared or written in this mission" % flag)
        location = cond.get("location")
        if isinstance(location, str) and locations and location not in locations:
            _add(issues, "error", file, path + ".location", "unknown-location", "location %r is not defined" % location)
    for path, item in model["item_refs"]:
        holder = item.get("in")
        if isinstance(holder, str) and holder not in prop_ids:
            _add(issues, "error", file, path + ".in", "unknown-prop-ref", "item is in prop %r, which is not defined" % holder)
        held = item.get("held")
        if isinstance(held, str) and held not in target_ids:
            _add(issues, "error", file, path + ".held", "unknown-target", "item is held by %r, which is not defined" % held)
        if not holder and not held:
            _add(issues, "warning", file, path, "item-unplaced", "item %r has no prop or holder" % item.get("id"))
    for path, option_id in model["options"]:
        if option_ids is None:
            _add(issues, "error", file, path, "missing-catalogue", "option %r has no options catalogue to check" % option_id)
        elif option_id not in option_ids:
            _add(issues, "error", file, path, "unknown-option", "option %r is not in the options catalogue" % option_id)
    for path, prop in model["prop_registry"]:
        if prop["registry"] is None and prop["prop"]:
            _add(issues, "error", file, path, "missing-prop-registry", "prop %r cannot be checked; data/props.json was not loaded" % prop["prop"])
        elif prop["prop"] and prop["registry"] is not None and prop["prop"] not in prop["registry"]:
            _add(issues, "error", file, path, "unknown-prop", "prop %r is not in data/props.json" % prop["prop"])


def _check_graph(issues, file, model):
    locations = model["locations"]
    start = model["start"]
    if not locations:
        return
    if start and start not in locations:
        _add(issues, "error", file, model["start_path"], "unknown-start", "start location %r is not a location id" % start)
    adjacency = defaultdict(list)
    for path, exit_row, source in model["exit_rows"]:
        dest = exit_row.get("to")
        if not isinstance(dest, str) or not dest:
            _add(issues, "error", file, path + ".to", "exit-destination", "exit has no destination")
            continue
        if dest in LEAVE_IDS:
            continue
        if dest not in locations:
            _add(issues, "error", file, path + ".to", "unknown-location", "exit goes to %r, which is not a location" % dest)
            continue
        adjacency[source].append(dest)
    for path, source, dest in model["connections"]:
        if source not in locations:
            _add(issues, "error", file, path + ".from", "unknown-location", "connection leaves %r, which is not a location" % source)
        elif dest not in locations:
            _add(issues, "error", file, path + ".to", "unknown-location", "connection enters %r, which is not a location" % dest)
        else:
            adjacency[source].append(dest)
    if start in locations:
        seen = set()
        stack = [start]
        while stack:
            node = stack.pop()
            if node in seen:
                continue
            seen.add(node)
            stack.extend(adjacency.get(node, []))
        missing = [loc for loc in locations if loc not in seen]
        if missing:
            _add(
                issues,
                "error",
                file,
                model["start_path"],
                "unreachable-location",
                "no path from start %r to %s" % (start, ", ".join(sorted(missing))),
            )
    returns = defaultdict(set)
    for _path, exit_row, source in model["exit_rows"]:
        dest = exit_row.get("to")
        if isinstance(dest, str) and dest not in LEAVE_IDS:
            returns[dest].add(source)
    for path, exit_row, source in model["exit_rows"]:
        dest = exit_row.get("to")
        if not isinstance(dest, str) or dest in LEAVE_IDS or dest not in locations:
            continue
        if source not in returns.get(dest, ()):
            _add(
                issues,
                "warning",
                file,
                path,
                "exit-without-return",
                "exit %r to %r has no return exit" % (exit_row.get("id"), dest),
            )


def _check_assets(issues, file, pairs, mission_id, roots):
    for path, raw in pairs:
        if not _looks_like_asset(raw):
            continue
        candidates = _expand_asset(raw, mission_id)
        if any("{" in item and "}" in item for item in candidates):
            _add(issues, "error", file, path, "unresolved-asset", "asset path still has a placeholder: %s" % raw)
            continue
        found, tried = _resolve_existing(candidates, roots)
        if found is None:
            shown = candidates[0] if candidates else raw
            _add(issues, "error", file, path, "missing-asset", "asset file not found: %s" % shown)


def _gather_flags(data):
    names = set()

    def walk(node):
        if isinstance(node, dict):
            if isinstance(node.get("flags"), dict):
                names.update(str(key) for key in node["flags"])
            for key, value in node.items():
                if key in ("setFlag", "flag") and isinstance(value, str):
                    names.add(value)
                elif key == "writes" and isinstance(value, list):
                    for row in value:
                        if isinstance(row, dict) and isinstance(row.get("flag"), str):
                            names.add(row["flag"])
                else:
                    walk(value)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(data)
    return names


def _board_from_layout(layout, legend, issues, file, path):
    hard, width, height = _legend_blocked(layout, legend if isinstance(legend, dict) else {}, issues, file, path)
    return width, height, hard


def _normalize_legacy(data, registry):
    mission_map = data.get("map") if isinstance(data.get("map"), dict) else {}
    layout = mission_map.get("layout") if isinstance(mission_map.get("layout"), list) else []
    size = mission_map.get("size") if isinstance(mission_map.get("size"), dict) else {}
    model = _empty_model(data.get("id"), "$.squad.startCells")
    loc = "board"
    model["locations"][loc] = loc
    model["location_ids"].append((loc, "$.id"))
    model["start"] = loc
    cols = size.get("cols") if isinstance(size.get("cols"), int) else 0
    rows = size.get("rows") if isinstance(size.get("rows"), int) else 0
    width, height, hard = _board_from_layout(layout, mission_map.get("legend"), model["issues"], "", "$.map.layout")
    if cols and width and cols != width:
        _add(model["issues"], "error", "", "$.map.size.cols", "layout-width", "layout width %d does not match size.cols %d" % (width, cols))
    if rows and height and rows != height:
        _add(model["issues"], "error", "", "$.map.size.rows", "layout-height", "layout height %d does not match size.rows %d" % (height, rows))
    if isinstance(size.get("rows"), int) and len(layout) != size["rows"]:
        _add(model["issues"], "error", "", "$.map.layout", "layout-height", "layout has %d rows, size.rows is %d" % (len(layout), size["rows"]))
    locks = set()
    for index, prop in enumerate(data.get("props") or []):
        if not isinstance(prop, dict):
            continue
        path = "$.props[%d]" % index
        ident = prop.get("id")
        if isinstance(ident, str):
            model["props"].append((ident, path + ".id"))
        cell = _cell(prop.get("cell"))
        reg = _registry_entry(registry, prop.get("prop"))
        model["prop_registry"].append((path + ".prop", {"prop": prop.get("prop"), "registry": None if registry is None else registry}))
        hard_cell, lock_cell = _prop_blocks(prop, reg)
        if hard_cell:
            hard.add(hard_cell)
        if lock_cell:
            locks.add(lock_cell)
        if cell and cols and rows and not (0 <= cell[0] < (cols or width) and 0 <= cell[1] < (rows or height)):
            _add(model["issues"], "error", "", path + ".cell", "cell-off-board", "cell %s is outside the board" % (cell,))
    for index, target in enumerate(data.get("targets") or []):
        if isinstance(target, dict) and isinstance(target.get("id"), str):
            model["targets"].append((target["id"], "$.targets[%d].id" % index))
            cell = _cell(target.get("cell"))
            if cell and (cols or width) and not (0 <= cell[0] < (cols or width) and 0 <= cell[1] < (rows or height)):
                _add(model["issues"], "error", "", "$.targets[%d].cell" % index, "cell-off-board", "cell %s is outside the board" % (cell,))
    for index, item in enumerate(data.get("items") or []):
        if isinstance(item, dict) and isinstance(item.get("id"), str):
            model["items"].append((item["id"], "$.items[%d].id" % index))
            model["item_refs"].append(("$.items[%d]" % index, item))
    starts = []
    squad = data.get("squad") if isinstance(data.get("squad"), dict) else {}
    for cell in squad.get("startCells") or []:
        parsed = _cell(cell)
        if parsed:
            starts.append(parsed)
    for operative in data.get("operatives") or []:
        if isinstance(operative, dict):
            parsed = _cell(operative.get("start"))
            if parsed:
                starts.append(parsed)
    model["boards"].append(
        {
            "path": "$.map",
            "label": "board",
            "cols": cols or width,
            "rows": rows or height,
            "hard": hard,
            "locks": locks,
            "edges": _edge_index(mission_map.get("edges")),
            "starts": starts,
        }
    )
    _collect_common(data, model)
    return model


def _empty_model(mission_id, start_path):
    return {
        "id": mission_id,
        "start": None,
        "start_path": start_path,
        "locations": {},
        "location_ids": [],
        "targets": [],
        "props": [],
        "items": [],
        "exits": [],
        "exit_rows": [],
        "connections": [],
        "item_refs": [],
        "options": [],
        "prop_registry": [],
        "conditions": [],
        "boards": [],
        "issues": [],
        "assets": [],
    }


def _registry_entry(registry, prop_id):
    if not isinstance(registry, dict) or not isinstance(prop_id, str):
        return None
    return registry.get(prop_id)


def _collect_common(data, model):
    options = data.get("options") if isinstance(data.get("options"), dict) else {}
    for index, option_id in enumerate(options.get("available") or []):
        if isinstance(option_id, str):
            model["options"].append(("$.options.available[%d]" % index, option_id))
    found = []
    for key in ("win", "lose", "partial", "objectives"):
        _walk_conditions(data.get(key), "$.%s" % key, found)
    model["conditions"] = found
    model["assets"] = list(_iter_assets(data))


def _normalize_redesign(data, registry):
    model = _empty_model(data.get("id"), "$.squad.startLocation")
    squad = data.get("squad") if isinstance(data.get("squad"), dict) else {}
    model["start"] = squad.get("startLocation")
    start_cells = []
    for cell in squad.get("startCells") or []:
        parsed = _cell(cell)
        if parsed:
            start_cells.append(parsed)
    incoming = defaultdict(list)
    for loc_index, loc in enumerate(data.get("locations") or []):
        if not isinstance(loc, dict):
            continue
        path = "$.locations[%d]" % loc_index
        ident = loc.get("id")
        if not isinstance(ident, str):
            continue
        model["locations"][ident] = ident
        model["location_ids"].append((ident, path + ".id"))
        board = loc.get("board") if isinstance(loc.get("board"), dict) else {}
        cols = board.get("cols") if isinstance(board.get("cols"), int) else 0
        rows = board.get("rows") if isinstance(board.get("rows"), int) else 0
        hard = set()
        for blocked in board.get("blocked") or []:
            cell = _cell(blocked)
            if cell:
                hard.add(cell)
        locks = set()
        walls = board.get("walls")
        if isinstance(walls, str) and walls not in ("", "perimeter"):
            _add(model["issues"], "warning", "", path + ".board.walls", "walls-unparsed", "walls value %r is not the known token 'perimeter'" % walls)
        for prop_index, prop in enumerate(loc.get("props") or []):
            if not isinstance(prop, dict):
                continue
            prop_path = "%s.props[%d]" % (path, prop_index)
            if isinstance(prop.get("id"), str):
                model["props"].append((prop["id"], prop_path + ".id"))
            reg = _registry_entry(registry, prop.get("prop"))
            model["prop_registry"].append((prop_path + ".prop", {"prop": prop.get("prop"), "registry": None if registry is None else registry}))
            hard_cell, lock_cell = _prop_blocks(prop, reg)
            if hard_cell:
                hard.add(hard_cell)
            if lock_cell:
                locks.add(lock_cell)
            cell = _cell(prop.get("cell"))
            if cell and cols and rows and not (0 <= cell[0] < cols and 0 <= cell[1] < rows):
                _add(model["issues"], "error", "", prop_path + ".cell", "cell-off-board", "cell %s is outside %s" % (cell, ident))
        for group in ("targets", "guards"):
            for target_index, target in enumerate(loc.get(group) or []):
                if not isinstance(target, dict) or not isinstance(target.get("id"), str):
                    continue
                target_path = "%s.%s[%d]" % (path, group, target_index)
                model["targets"].append((target["id"], target_path + ".id"))
                cell = _cell(target.get("cell"))
                if cell and cols and rows and not (0 <= cell[0] < cols and 0 <= cell[1] < rows):
                    _add(model["issues"], "error", "", target_path + ".cell", "cell-off-board", "cell %s is outside %s" % (cell, ident))
        for item_index, item in enumerate(loc.get("items") or []):
            if isinstance(item, dict) and isinstance(item.get("id"), str):
                model["items"].append((item["id"], "%s.items[%d].id" % (path, item_index)))
                model["item_refs"].append(("%s.items[%d]" % (path, item_index), item))
        for exit_index, exit_row in enumerate(loc.get("exits") or []):
            if not isinstance(exit_row, dict):
                continue
            exit_path = "%s.exits[%d]" % (path, exit_index)
            if isinstance(exit_row.get("id"), str):
                model["exits"].append((exit_row["id"], exit_path + ".id"))
            model["exit_rows"].append((exit_path, exit_row, ident))
            dest = exit_row.get("to")
            arrival = _cell(exit_row.get("toCell"))
            if isinstance(dest, str) and dest not in LEAVE_IDS and arrival:
                incoming[dest].append(arrival)
            cell = _cell(exit_row.get("cell"))
            if cell and cols and rows and not (0 <= cell[0] < cols and 0 <= cell[1] < rows):
                _add(model["issues"], "error", "", exit_path + ".cell", "cell-off-board", "exit cell %s is outside %s" % (cell, ident))
        model["boards"].append(
            {
                "path": path + ".board",
                "label": ident,
                "cols": cols,
                "rows": rows,
                "hard": hard,
                "locks": locks,
                "edges": _edge_index(board.get("edges")),
                "starts": [],
            }
        )
    for board in model["boards"]:
        if board["label"] == model["start"]:
            board["starts"] = start_cells
        else:
            board["starts"] = incoming.get(board["label"], [])
    nodes = None
    map_view = data.get("mapView") if isinstance(data.get("mapView"), dict) else None
    if map_view is None:
        _add(model["issues"], "warning", "", "$.mapView", "missing-map-view", "redesign mission has no mapView node map")
    else:
        nodes = map_view.get("nodes")
        if not isinstance(nodes, dict):
            _add(model["issues"], "error", "", "$.mapView.nodes", "map-nodes", "mapView.nodes must be an object of location id to position")
        else:
            known = set(model["locations"])
            for ident in known:
                if ident not in nodes:
                    _add(model["issues"], "error", "", "$.mapView.nodes", "map-node-missing", "location %r has no mapView node" % ident)
            for ident in nodes:
                if ident not in known:
                    _add(model["issues"], "error", "", "$.mapView.nodes.%s" % ident, "map-node-extra", "map node %r does not match a location" % ident)
                else:
                    pos = nodes[ident]
                    if _cell(pos) is None and not (isinstance(pos, dict) and _cell(pos.get("frac"))):
                        _add(model["issues"], "error", "", "$.mapView.nodes.%s" % ident, "map-node-position", "map node %r needs a [x, y] position" % ident)
    _collect_common(data, model)
    return model


def _normalize_multi(data, registry):
    model = _empty_model(data.get("id"), "$.locations")
    starts = []
    for loc_index, loc in enumerate(data.get("locations") or []):
        if not isinstance(loc, dict) or not isinstance(loc.get("id"), str):
            continue
        path = "$.locations[%d]" % loc_index
        ident = loc["id"]
        model["locations"][ident] = ident
        model["location_ids"].append((ident, path + ".id"))
        if loc.get("start") is True:
            starts.append(ident)
        mission_map = loc.get("map") if isinstance(loc.get("map"), dict) else {}
        layout = mission_map.get("layout") if isinstance(mission_map.get("layout"), list) else []
        size = mission_map.get("size") if isinstance(mission_map.get("size"), dict) else {}
        width, height, hard = _board_from_layout(layout, mission_map.get("legend"), model["issues"], "", path + ".map.layout")
        cols = size.get("cols") if isinstance(size.get("cols"), int) else width
        rows = size.get("rows") if isinstance(size.get("rows"), int) else height
        model["boards"].append(
            {
                "path": path + ".map",
                "label": ident,
                "cols": cols,
                "rows": rows,
                "hard": hard,
                "locks": set(),
                "edges": _edge_index(mission_map.get("edges")),
                "starts": [],
                "deferred": True,
                "loc": ident,
            }
        )
        for exit_index, exit_row in enumerate(loc.get("exits") or []):
            if not isinstance(exit_row, dict):
                continue
            exit_path = "%s.exits[%d]" % (path, exit_index)
            if isinstance(exit_row.get("id"), str):
                model["exits"].append((exit_row["id"], exit_path + ".id"))
            copied = dict(exit_row)
            if "toCell" not in copied and "entry" in copied:
                copied["toCell"] = copied.get("entry")
            model["exit_rows"].append((exit_path, copied, ident))
    if len(starts) != 1:
        _add(model["issues"], "error", "", "$.locations", "start-count", "expected exactly one location with start true, found %d" % len(starts))
    model["start"] = starts[0] if len(starts) == 1 else None
    incoming = defaultdict(list)
    for _path, exit_row, _source in model["exit_rows"]:
        dest = exit_row.get("to")
        arrival = _cell(exit_row.get("toCell"))
        if isinstance(dest, str) and arrival:
            incoming[dest].append(arrival)
    squad = data.get("squad") if isinstance(data.get("squad"), dict) else {}
    squad_cells = [_cell(cell) for cell in (squad.get("startCells") or [])]
    squad_cells = [cell for cell in squad_cells if cell]
    for board in model["boards"]:
        ident = board.pop("loc")
        if ident == model["start"] and squad_cells:
            board["starts"] = squad_cells
        else:
            board["starts"] = incoming.get(ident, [])
        board["deferred"] = ident != model["start"]
    for index, prop in enumerate(data.get("props") or []):
        if not isinstance(prop, dict):
            continue
        if isinstance(prop.get("id"), str):
            model["props"].append((prop["id"], "$.props[%d].id" % index))
        model["prop_registry"].append(("$.props[%d].prop" % index, {"prop": prop.get("prop"), "registry": None if registry is None else registry}))
        location = prop.get("location")
        if isinstance(location, str) and location not in model["locations"]:
            _add(model["issues"], "error", "", "$.props[%d].location" % index, "unknown-location", "prop location %r is not defined" % location)
    for index, target in enumerate(data.get("npcs") or []):
        if isinstance(target, dict) and isinstance(target.get("id"), str):
            model["targets"].append((target["id"], "$.npcs[%d].id" % index))
            location = target.get("location")
            if isinstance(location, str) and location not in model["locations"]:
                _add(model["issues"], "error", "", "$.npcs[%d].location" % index, "unknown-location", "npc location %r is not defined" % location)
    for index, item in enumerate(data.get("items") or []):
        if isinstance(item, dict) and isinstance(item.get("id"), str):
            model["items"].append((item["id"], "$.items[%d].id" % index))
            model["item_refs"].append(("$.items[%d]" % index, item))
    for index, link in enumerate(data.get("connections") or []):
        if isinstance(link, dict):
            model["connections"].append(("$.connections[%d]" % index, link.get("from"), link.get("to")))
    places = (data.get("missionMap") or {}).get("places") if isinstance(data.get("missionMap"), dict) else None
    if isinstance(places, list):
        seen = set()
        for index, place in enumerate(places):
            if isinstance(place, dict) and isinstance(place.get("id"), str):
                seen.add(place["id"])
                if place["id"] not in model["locations"]:
                    _add(model["issues"], "error", "", "$.missionMap.places[%d].id" % index, "map-node-extra", "mission map place %r is not a location" % place["id"])
        for ident in model["locations"]:
            if ident not in seen:
                _add(model["issues"], "error", "", "$.missionMap.places", "map-node-missing", "location %r is not on the mission map" % ident)
    _collect_common(data, model)
    return model


def _stamp(issues, file):
    for issue in issues:
        if not issue.file:
            issue.file = file
    return issues


def check_mission_model(data, shape, registry, option_ids, file, asset_roots):
    if shape == "legacyMission":
        model = _normalize_legacy(data, registry)
    elif shape == "redesignMission":
        model = _normalize_redesign(data, registry)
    elif shape == "mission":
        model = _normalize_multi(data, registry)
    else:
        return []
    issues = model["issues"]
    _check_refs(issues, "", model, option_ids, _gather_flags(data))
    if shape != "legacyMission":
        _check_graph(issues, "", model)
    for board in model["boards"]:
        _check_board(
            issues,
            "",
            board["path"],
            board["cols"],
            board["rows"],
            board["hard"],
            board["locks"],
            board["edges"],
            board["starts"],
            board["label"],
        )
    _check_assets(issues, "", model["assets"], data.get("id"), asset_roots)
    return _stamp(issues, file)


def check_map_nodes(data, file, missions_by_id, asset_roots):
    issues = []
    nodes = data.get("nodes") if isinstance(data.get("nodes"), dict) else {}
    links = data.get("links") if isinstance(data.get("links"), list) else []
    adjacency = defaultdict(list)
    for index, link in enumerate(links):
        path = "$.links[%d]" % index
        if not isinstance(link, dict):
            _add(issues, "error", file, path, "link-shape", "link is not an object")
            continue
        source = link.get("from")
        dest = link.get("to")
        for end, label in ((source, "from"), (dest, "to")):
            if end not in nodes:
                _add(issues, "error", file, path + "." + label, "unknown-node", "link %s %r is not a node" % (label, end))
        if source in nodes and dest in nodes:
            adjacency[source].append(dest)
    mission_key = data.get("mission")
    start = data.get("start")
    if not isinstance(start, str):
        start = None
        if isinstance(mission_key, str):
            for ident, mission in missions_by_id.items():
                if ident == mission_key or ident.startswith(mission_key + "-") or mission_key.startswith(ident):
                    squad = mission.get("squad") if isinstance(mission.get("squad"), dict) else {}
                    if isinstance(squad.get("startLocation"), str):
                        start = squad["startLocation"]
                        break
                    if isinstance(mission.get("map"), dict):
                        start = next(iter(nodes), None)
                        break
    if start is None and nodes:
        start = next(iter(nodes))
        _add(issues, "warning", file, "$.start", "assumed-start", "no start node; reachability uses %r" % start)
    if isinstance(start, str) and start not in nodes:
        _add(issues, "error", file, "$.start", "unknown-start", "start node %r is not in nodes" % start)
    elif isinstance(start, str):
        seen = set()
        stack = [start]
        while stack:
            node = stack.pop()
            if node in seen:
                continue
            seen.add(node)
            stack.extend(adjacency.get(node, []))
        missing = [node for node in nodes if node not in seen]
        if missing:
            _add(issues, "error", file, "$.start", "unreachable-node", "no path from %r to %s" % (start, ", ".join(sorted(missing))))
    _check_assets(issues, file, list(_iter_assets(data)), mission_key if isinstance(mission_key, str) else None, asset_roots)
    return issues


def check_index(data, file, mission_dir):
    issues = []
    names = []
    for index, name in enumerate(data.get("missions") or []):
        path = "$.missions[%d]" % index
        if not isinstance(name, str):
            _add(issues, "error", file, path, "mission-list", "mission entry is not a file name")
            continue
        names.append(name)
        if not (mission_dir / name).is_file():
            _add(issues, "error", file, path, "missing-mission-file", "listed mission file does not exist: %s" % name)
    for value, first, second in _duplicates([(name, "$.missions") for name in names]):
        _add(issues, "error", file, second, "duplicate-id", "mission file %r is listed more than once" % value)
    if mission_dir.is_dir():
        listed = set(names)
        for path in sorted(mission_dir.glob("*.json")):
            if path.name in listed or path.name in ("index.json", "options.json"):
                continue
            try:
                payload = json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                continue
            if classify(payload) in ("legacyMission", "redesignMission", "mission"):
                _add(issues, "warning", file, "$.missions", "unlisted-mission", "%s is not listed in the index" % path.name)
    return issues


def check_options(data, file):
    issues = []
    ids = []
    for index, option in enumerate(data.get("options") or []):
        path = "$.options[%d]" % index
        if not isinstance(option, dict) or not isinstance(option.get("id"), str) or not option["id"]:
            _add(issues, "error", file, path, "option-id", "option is missing an id")
            continue
        ids.append((option["id"], path + ".id"))
    for value, first, second in _duplicates(ids):
        _add(issues, "error", file, second, "duplicate-id", "duplicate option id %r (also at %s)" % (value, first))
    return issues


def check_campaign(data, file, mission_ids):
    issues = []
    seen = []
    for index, ident in enumerate(data.get("order") or []):
        path = "$.order[%d]" % index
        if not isinstance(ident, str):
            _add(issues, "error", file, path, "order-id", "campaign order entry is not an id")
            continue
        seen.append(ident)
        if ident not in mission_ids:
            _add(issues, "error", file, path, "unknown-mission", "campaign order names %r, which is not a mission id" % ident)
    for value, first, second in _duplicates([(ident, "$.order") for ident in seen]):
        _add(issues, "error", file, second, "duplicate-id", "mission %r is in the campaign order more than once" % value)
    ordered = set(seen)
    for ident in sorted(mission_ids):
        if ident not in ordered:
            _add(issues, "warning", file, "$.order", "mission-not-on-ladder", "mission %r is not in the campaign order" % ident)
    return issues


def check_chapter(data, file, mission_ids):
    issues = []
    districts = set()
    for index, district in enumerate(data.get("districts") or []):
        if isinstance(district, dict) and isinstance(district.get("id"), str):
            districts.add(district["id"])
    start = data.get("startDistrict")
    if isinstance(start, str) and start not in districts:
        _add(issues, "error", file, "$.startDistrict", "unknown-district", "start district %r is not defined" % start)
    for index, site in enumerate(data.get("sites") or []):
        if not isinstance(site, dict):
            continue
        path = "$.sites[%d]" % index
        district = site.get("district")
        if isinstance(district, str) and district not in districts:
            _add(issues, "error", file, path + ".district", "unknown-district", "site district %r is not defined" % district)
        mission = site.get("mission")
        if isinstance(mission, str) and mission_ids and mission not in mission_ids:
            _add(issues, "warning", file, path + ".mission", "unknown-mission", "site mission %r does not match a loaded mission id" % mission)
        for after in site.get("after") or []:
            # Checked once site ids are known, below.
            pass
    site_ids = []
    for index, site in enumerate(data.get("sites") or []):
        if isinstance(site, dict) and isinstance(site.get("id"), str):
            site_ids.append((site["id"], "$.sites[%d].id" % index))
    known = {value for value, _path in site_ids}
    for value, first, second in _duplicates(site_ids):
        _add(issues, "error", file, second, "duplicate-id", "duplicate site id %r" % value)
    for index, site in enumerate(data.get("sites") or []):
        if not isinstance(site, dict):
            continue
        for after_index, after in enumerate(site.get("after") or []):
            if isinstance(after, str) and after not in known:
                _add(issues, "error", file, "$.sites[%d].after[%d]" % (index, after_index), "unknown-site", "after names site %r, which is not defined" % after)
    return issues


def find_root(start):
    current = Path(start).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / "compliance" / "grok-version").is_dir():
            return candidate
    return current


def discover(game, examples=False):
    files = []
    missions = game / "missions"
    if missions.is_dir():
        files.extend(sorted(missions.glob("*.json")))
    data = game / "data"
    for name in ("campaign.json", "campaigns.json"):
        path = data / name
        if path.is_file():
            files.append(path)
    nodes = game / "assets" / "map"
    if nodes.is_dir():
        files.extend(sorted(nodes.glob("map-mission-*-nodes.json")))
    if examples:
        folder = game / "docs" / "examples"
        if folder.is_dir():
            files.extend(sorted(folder.glob("*.json")))
    return files


def _rel(path, root):
    try:
        return path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


def load_registry(game):
    path = game / "data" / "props.json"
    if not path.is_file():
        return None
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return None
    if isinstance(payload, dict) and isinstance(payload.get("props"), dict):
        return payload["props"]
    if isinstance(payload, dict):
        return payload
    return None


def validate_tree(game, repo, schema, defs, strict_redesign=False, examples=False, only=None):
    game = Path(game)
    repo = Path(repo)
    paths = [Path(item) for item in only] if only else discover(game, examples)
    loaded = []
    issues = []
    for path in paths:
        rel = _rel(path, repo)
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            _add(issues, "error", rel, "$", "invalid-json", "invalid JSON: %s" % exc)
            continue
        except OSError as exc:
            _add(issues, "error", rel, "$", "unreadable", str(exc))
            continue
        shape = classify(data)
        loaded.append((path, rel, data, shape))
        if shape is None:
            _add(issues, "error", rel, "$", "unknown-shape", "file does not match a provisional mission, campaign, index, options, or map-node shape")
            continue
        if shape == "campaignsIndex":
            continue
        def_schema = defs.get(shape)
        if def_schema is None:
            _add(issues, "error", rel, "$", "unknown-shape", "no schema def for %s" % shape)
            continue
        for pointer, message in schema_errors(data, def_schema, defs):
            _add(issues, "error", rel, pointer, "schema", message)
        if strict_redesign and shape in ("legacyMission", "mission"):
            _add(issues, "error", rel, "$.schema", "legacy-shape", "file uses schema 1; --strict-redesign expects a schema 2 redesign mission")

    option_ids = None
    mission_ids = {}
    for path, rel, data, shape in loaded:
        if shape == "optionsFile":
            option_ids = set()
            for option in data.get("options") or []:
                if isinstance(option, dict) and isinstance(option.get("id"), str):
                    option_ids.add(option["id"])
            issues.extend(check_options(data, rel))
        if shape in ("legacyMission", "redesignMission", "mission") and isinstance(data.get("id"), str):
            if data["id"] in mission_ids:
                _add(issues, "error", rel, "$.id", "duplicate-id", "mission id %r is also used in %s" % (data["id"], mission_ids[data["id"]]))
            else:
                mission_ids[data["id"]] = rel

    registry = load_registry(game)
    asset_roots = [game, repo]
    for path, rel, data, shape in loaded:
        if shape in ("legacyMission", "redesignMission", "mission"):
            issues.extend(check_mission_model(data, shape, registry, option_ids, rel, asset_roots))
        elif shape == "mapNodes":
            node_roots = [path.parent, game / "assets" / "map", game / "assets", game, repo]
            by_id = {}
            for _path, _rel_path, payload, kind in loaded:
                if kind in ("legacyMission", "redesignMission", "mission") and isinstance(payload.get("id"), str):
                    by_id[payload["id"]] = payload
            issues.extend(check_map_nodes(data, rel, by_id, node_roots))
        elif shape == "indexFile":
            issues.extend(check_index(data, rel, path.parent))
        elif shape == "campaignFile":
            issues.extend(check_campaign(data, rel, set(mission_ids)))
        elif shape == "chapter":
            issues.extend(check_chapter(data, rel, set(mission_ids)))
    return issues


def report_dict(issues, game):
    errors = [issue for issue in issues if issue.severity == "error"]
    warnings = [issue for issue in issues if issue.severity == "warning"]
    return {
        "ok": not errors,
        "game": str(game),
        "schema": SCHEMA_PATH.name,
        "errorCount": len(errors),
        "warningCount": len(warnings),
        "issues": [issue.to_dict() for issue in issues],
    }


def format_text(issues):
    if not issues:
        return "No issues.\n"
    lines = []
    current = None
    for issue in sorted(issues, key=lambda item: (item.file, item.severity != "error", item.path, item.code)):
        if issue.file != current:
            current = issue.file
            lines.append(current)
        lines.append("  %s %s  [%s] %s" % (issue.severity.upper(), issue.path, issue.code, issue.message))
    errors = sum(1 for issue in issues if issue.severity == "error")
    warnings = sum(1 for issue in issues if issue.severity == "warning")
    lines.append("%d error(s), %d warning(s)" % (errors, warnings))
    return "\n".join(lines) + "\n"


def main(argv=None):
    parser = argparse.ArgumentParser(description="Validate Compliance mission data files.")
    parser.add_argument("--root", help="Repository root. Default: discovered from the working directory.")
    parser.add_argument("--game", help="Game directory. Default: <root>/compliance/grok-version.")
    parser.add_argument("--schema", help="Schema file. Default: the provisional schema shipped with this tool.")
    parser.add_argument("--json", action="store_true", help="Print a JSON report on stdout.")
    parser.add_argument("--strict-redesign", action="store_true", help="Fail schema 1 mission files.")
    parser.add_argument("--examples", action="store_true", help="Also validate docs/examples.")
    parser.add_argument("files", nargs="*", help="JSON files to validate instead of the default discovery set.")
    args = parser.parse_args(argv)
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    game = Path(args.game).resolve() if args.game else root / "compliance" / "grok-version"
    try:
        schema, defs = load_schema(args.schema)
    except (OSError, json.JSONDecodeError) as exc:
        print("could not read schema: %s" % exc, file=sys.stderr)
        return 2
    if not game.is_dir() and not args.files:
        print("game directory not found: %s" % game, file=sys.stderr)
        return 2
    try:
        issues = validate_tree(
            game,
            root,
            schema,
            defs,
            strict_redesign=args.strict_redesign,
            examples=args.examples,
            only=args.files or None,
        )
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    payload = report_dict(issues, game)
    if args.json:
        json.dump(payload, sys.stdout, indent=2)
        sys.stdout.write("\n")
    else:
        sys.stdout.write(format_text(issues))
    return 1 if payload["errorCount"] else 0


if __name__ == "__main__":
    sys.exit(main())
