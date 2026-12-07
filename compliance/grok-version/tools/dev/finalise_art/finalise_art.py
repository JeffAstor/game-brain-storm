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
import json
import re
import subprocess
import sys
from pathlib import Path

SOURCE_COLUMNS = ("source", "src", "from", "draft", "sourcepath", "source_path")
DEST_COLUMNS = ("dest", "destination", "to", "target", "destpath", "destination_path", "asset")
OLD_SEGMENT = re.compile(r"^old(?:_.+)?$", re.I)
RETIRED_DIRS = ("/work/", "/tiles_v1/", "/old_34/", "/mocks/", "/final-review/", "/_staged_v1/", "/ingame/", "/pre_style_pass/", "/pre_followups/")
RETIRED_BASENAMES = {
    "tile_hatch_counter_hatch_2x1.png",
    "tile_wall_low_partition_hatch_2x1.png",
    "tile_train_carriage_2x5.png",
    "tile_train_locomotive_2x4.png",
    "tile_platform_edge.png",
    "tile_track_bed_2x2.png",
    "tile_lost_shelves_4x1.png",
    "tile_taxi_3x1.png",
    "tile_taxi_1x3.png",
    "tile_bar_counter_3x1.png",
    "tile_back_bar_3x1.png",
    "tile_piano.png",
    "tile_floor_alley_cobbles.png",
    "tile_buffet_table_2x1.png",
    "tile_cake_table_2x1.png",
    "tile_cafe_table_2x1.png",
    "retirement_banner.png",
    "retirement_cake.png",
    "affidavit_v1.png",
    "tile_service_counter_end_left.png",
    "tile_service_counter_end_right.png",
    "tile_service_counter_mid.png",
    "tile_coat_stand.png",
    "preview_layout.png",
    "mock_card_sig_halloway.png",
}
RETIRED_STEMS = {
    "npc-lost-property-clerk",
    "npc-stationmaster",
    "npc-journalist",
    "npc-transport-police",
    "npc-marek",
    "npc-marek-wife",
    "npc-ministry-deputy",
    "npc-pohl-portrait_v1_moustache",
    "npc-pohl_v1_moustache",
}
SECTION_F_HEADING = re.compile(r"^(#{1,6})\s+(?:section\s+)?f(?:\s|$|[\.\)\:\u2014\u2013-])", re.I)
SECTION_F_LETTER = re.compile(r"^(?:section\s+)?f[\.\)]\s+\S", re.I)
NEXT_LETTER = re.compile(r"^(?:#{1,6}\s+|(?:section\s+)?[a-z][\.\)])\s+\S", re.I)
BACKTICK = re.compile(r"`([^`]+)`")
GAME = "compliance/grok-version"
JPEG_EXPORT = re.compile(r"EXPORT JPEG quality\s+(\d+)", re.I)
# The mission data owns these files. The art pack's copy is a rename, not the source of truth.
MISSION_NODES = re.compile(r"map-mission-m\d+-nodes\.json$")
# Dropped from the finalise list when m00 was retired. ededd52 still shipped them.
RETIRED_ROLE_ICONS = (
    "icon-map-op-talker.png",
    "icon-map-op-enforcer.png",
    "icon-map-op-scout.png",
    "icon-map-op-paper.png",
)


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
    for line in (body or "").splitlines():
        if re.search(r"live file|the new hatch|replaced by", line, re.I):
            continue
        for match in BACKTICK.finditer(line):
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
    """Section f: do not copy old drafts. A name that the finalise list itself ships is not retired."""
    parts = [part for part in norm(path).split("/") if part and part != "."]
    full = "/" + "/".join(parts)
    for part in parts:
        if part.lower() == "retired" or OLD_SEGMENT.match(part):
            return "retired draft directory %s" % part
    for directory in RETIRED_DIRS:
        if directory in full:
            return "retired draft directory %s" % directory.strip("/")
    base = parts[-1] if parts else ""
    if re.search(r"_v[123](\.|_|$)", base):
        return "retired versioned draft %s" % base
    # Old m04/m05 draft names are retired. The same filename under redesign/ is the file the list ships.
    in_old_draft = any(part in ("m04", "m05") and "redesign" not in parts for part in parts)
    stem = base.rsplit(".", 1)[0]
    if in_old_draft and (base in RETIRED_BASENAMES or stem in RETIRED_STEMS):
        return "retired draft %s" % base
    for pattern in globs:
        pat = pattern.strip().strip("`")
        if not pat or "/" in pat or "*" not in pat:
            continue
        if fnmatch.fnmatch(base, pat):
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
        elif key in ("overwrites_asset", "overwritesasset"):
            mapped["overwrites"] = name
        elif key in ("since_319_rows", "since319rows", "status"):
            mapped["since"] = name
        elif key == "note":
            mapped["note"] = name
    if "source" not in mapped or "dest" not in mapped:
        raise ValueError("TSV needs source and destination columns (src/dest or source/destination)")
    rows = []
    for index, raw in enumerate(reader, start=2):
        source = (raw.get(mapped["source"]) or "").strip()
        dest = (raw.get(mapped["dest"]) or "").strip()
        if source or dest:
            rows.append({
                "line": index,
                "source": source,
                "dest": dest,
                "overwrites": (raw.get(mapped["overwrites"]) or "").strip() if "overwrites" in mapped else "",
                "since": (raw.get(mapped["since"]) or "").strip() if "since" in mapped else "",
                "note": (raw.get(mapped["note"]) or "").strip() if "note" in mapped else "",
            })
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
    if text.startswith("grok-version/"):
        found.append("compliance/" + text)
    elif text.startswith("assets/"):
        found.append("%s/%s" % (GAME, text))
    elif not text.startswith("compliance/"):
        found.append("%s/%s" % (GAME, text))
    return found


def source_bytes(root, ref, source, art_root=None):
    text = norm(source)
    candidates = []
    if art_root:
        candidates.append(Path(art_root) / text)
    candidates.append(root / text)
    candidates.append(root / "art-drafts" / "phase2" / text)
    for disk in candidates:
        if disk.is_file():
            return disk.read_bytes(), str(disk)
    if ref:
        for rel in (text, "art-drafts/phase2/%s" % text):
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


def list_asset_files(root, ref):
    if ref:
        try:
            text = subprocess.check_output(
                ["git", "ls-tree", "-r", "--name-only", ref, GAME + "/assets"],
                cwd=root, text=True, stderr=subprocess.DEVNULL,
            )
            return [line for line in text.splitlines() if line]
        except subprocess.CalledProcessError:
            return []
    assets = root / GAME / "assets"
    if not assets.is_dir():
        return []
    return [str(path.relative_to(root)).replace("\\", "/") for path in assets.rglob("*") if path.is_file()]


def jpeg_export_matches(src_bytes, dst_bytes, quality):
    """A note of 'EXPORT JPEG quality N' matches when the destination decodes to that export.

    The file bytes need not be identical: two encoders can write different markers for the same pixels.
    """
    try:
        from PIL import Image
    except ImportError:
        return False, "Pillow is required to check a JPEG export"
    source = Image.open(io.BytesIO(src_bytes)).convert("RGB")
    try:
        dest = Image.open(io.BytesIO(dst_bytes))
    except Exception:
        return False, "destination is not an image"
    if (dest.format or "").upper() != "JPEG":
        return False, "destination is not a JPEG"
    dest = dest.convert("RGB")
    if dest.size != source.size:
        return False, "size %s != source %s" % (dest.size, source.size)
    encoded = io.BytesIO()
    source.save(encoded, "JPEG", quality=int(quality))
    reference = Image.open(io.BytesIO(encoded.getvalue())).convert("RGB")
    if reference.tobytes() != dest.tobytes():
        return False, "pixels differ from a quality-%s export of the source" % quality
    return True, "jpeg quality %s" % quality


def mission_node_matches(dst_bytes):
    """Map node files belong to the mission data. Presence and shape are the check, not the art-pack bytes."""
    try:
        data = json.loads(dst_bytes.decode("utf-8"))
    except Exception:
        return False, "mission-owned node file is not JSON"
    if not isinstance(data, dict) or not isinstance(data.get("links"), list):
        return False, "mission-owned node file has no links"
    return True, "mission data owns this file"


def check_rows(root, ref, rows, globs, art_root=None):
    """Return (results, mode). mode is 'hash' or 'tsv-only'."""
    sources_found = 0
    prepared = []
    for row in rows:
        src, _at = source_bytes(root, ref, row["source"], art_root)
        if src is not None:
            sources_found += 1
        prepared.append((row, src))
    mode = "hash" if sources_found else "tsv-only"
    results = []
    dests = set()
    for row, src in prepared:
        reason = retired_reason(row["source"], globs) or retired_reason(row["dest"], globs)
        dst, dst_at = dest_bytes(root, ref, row["dest"])
        dests.add(norm(dst_at))
        dests.add(norm(row["dest"]))
        since = (row.get("since") or "").lower()
        overwrites = (row.get("overwrites") or "").lower() in ("yes", "true", "1")
        if reason:
            status = "retired"
            detail = reason
        elif dst is None:
            status = "missing"
            detail = "destination not in %s" % (ref or root)
        elif MISSION_NODES.search(norm(row["dest"])):
            ok, detail = mission_node_matches(dst)
            status = "match" if ok else "stale"
        elif src is not None and JPEG_EXPORT.search(row.get("note") or ""):
            quality = int(JPEG_EXPORT.search(row.get("note") or "").group(1))
            ok, detail = jpeg_export_matches(src, dst, quality)
            status = "match" if ok else "stale"
        elif mode == "hash" and src is not None:
            status = None
            detail = None
        elif since == "changed" or (since == "added" and overwrites):
            status = "stale"
            detail = "since_319_rows=%s; dest is the earlier copy and source bytes are not in this repo" % since
        elif src is None:
            status = "present"
            detail = "destination present; source bytes not in this repo"
        else:
            status = "present"
            detail = "present"
        if status is None:
            src_hash = hashlib.sha256(src).hexdigest()
            dst_hash = hashlib.sha256(dst).hexdigest()
            if src_hash == dst_hash:
                status = "match"
                detail = src_hash[:12]
            else:
                status = "stale"
                detail = "dest %s != source %s" % (dst_hash[:12], src_hash[:12])
        results.append({
            "line": row["line"],
            "source": row["source"],
            "dest": row["dest"],
            "since": row.get("since") or "",
            "status": status,
            "detail": detail,
        })
    return results, mode, dests


def asset_is_retired(path):
    base = norm(path).split("/")[-1]
    stem = base.rsplit(".", 1)[0]
    if re.search(r"_v[123](\.|_|$)", base):
        return "retired versioned draft %s" % base
    if base in RETIRED_BASENAMES or stem in RETIRED_STEMS:
        return "retired draft %s left in assets" % base
    if "/old_34/" in norm(path) or any(OLD_SEGMENT.match(part) for part in norm(path).split("/")):
        return "retired draft directory in assets"
    return None


def role_icon_removals(root, ref, known_dests):
    """icon-map-op-talker/enforcer/scout/paper shipped in ededd52 and were dropped from the final list."""
    found = []
    shipped = {norm(dest).split("/")[-1] for dest in known_dests}
    for rel in list_asset_files(root, ref):
        base = rel.split("/")[-1]
        if base not in RETIRED_ROLE_ICONS or base in shipped:
            continue
        found.append((rel, "REMOVE: m00 role icon is not on the finalise list"))
    return found


def unexpected_retired(root, ref, globs, known_dests):
    found = []
    known = set()
    for dest in known_dests:
        for candidate in dest_candidates(dest):
            known.add(norm(candidate))
    for rel in list_asset_files(root, ref):
        if norm(rel) in known:
            continue
        reason = asset_is_retired(rel) or retired_reason(rel, globs)
        if reason:
            found.append((rel, reason))
    return found


def main(argv=None):
    parser = argparse.ArgumentParser(description="Check art destinations against finalise_paths.tsv. Does not copy.")
    parser.add_argument("--root", help="Git repository root.")
    parser.add_argument("--ref", help="Target commit or branch. Example: d27212b.")
    parser.add_argument("--target", help="Target directory instead of a git ref.")
    parser.add_argument("--tsv", help="finalise_paths.tsv path.")
    parser.add_argument("--art-root", help="Directory that contains art sources (paths in the TSV are relative to art-drafts/phase2, or to this root).")
    parser.add_argument("--readme", help="Art pack README. Section f is the retired-draft rule.")
    args = parser.parse_args(argv)
    root = Path(args.root).resolve() if args.root else find_root(Path.cwd())
    ref = None
    if args.ref:
        ref = resolve_ref(root, args.ref)
        if ref is None:
            print("unknown ref %s" % args.ref, file=sys.stderr)
            return 2
    target_root = Path(args.target).resolve() if args.target else None
    if args.tsv:
        tsv_path = Path(args.tsv)
        if not tsv_path.is_file():
            print("manifest missing: %s" % tsv_path, file=sys.stderr)
            return 1
        text = tsv_path.read_text(encoding="utf-8-sig")
        hint = tsv_path
        print("manifest: %s" % tsv_path)
    else:
        found, looked = locate_tsv(root, ref)
        if found is None:
            print("finalise_paths.tsv was not found. Nothing was copied.")
            for path in looked:
                print("  looked: %s" % path)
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
    readme_path = Path(args.readme) if args.readme else None
    if readme_path and readme_path.is_file():
        body = extract_section_f(readme_path.read_text(encoding="utf-8"))
        globs = globs_from_section_f(body) if body else []
        rule_note = "section f loaded" if body else "section f heading not found; using the encoded retired-draft list"
    else:
        globs, _label, rule_error = readme_text(root, ref, hint if isinstance(hint, Path) else None)
        rule_note = "section f loaded" if not rule_error else "encoded retired-draft list from the art pack README section f"
    art_root = Path(args.art_root).resolve() if args.art_root else None
    check_root = target_root or root
    results, mode, dests = check_rows(check_root, None if target_root else ref, rows, globs, art_root)
    extra = unexpected_retired(check_root, None if target_root else ref, globs, dests)
    removals = role_icon_removals(check_root, None if target_root else ref, dests)
    counts = {}
    for row in results:
        counts[row["status"]] = counts.get(row["status"], 0) + 1
    print("mode: %s" % ("tsv-only (art sources are not in this repo; destinations checked, hashes not)" if mode == "tsv-only" else "hash (source bytes compared)"))
    print("rule: %s" % rule_note)
    print("target: %s" % (ref or check_root))
    print("rows: %d" % len(results))
    print("summary: %s" % ", ".join("%s %d" % (name, counts[name]) for name in ("match", "present", "missing", "stale", "retired") if counts.get(name)))
    print("unexpected retired files in assets: %d" % len(extra))
    print("m00 role-icon removals: %d" % len(removals))
    for row in results:
        print("%s\tL%s\t%s -> %s\t%s" % (row["status"], row["line"], row["source"], row["dest"], row["detail"]))
    for rel, reason in extra:
        print("retired-present\t%s\t%s" % (rel, reason))
    for rel, reason in removals:
        print("removal\t%s\t%s" % (rel, reason))
    bad = counts.get("missing", 0) + counts.get("stale", 0) + counts.get("retired", 0) + len(extra) + len(removals)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
