import collections
import csv
import hashlib
import json
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
INVENTORY_CSV = OUT_ROOT / "research" / "FILE_INVENTORY.csv"
REFS_JSON = OUT_ROOT / "research" / "RESOURCE_REFERENCES.json"
ATLAS_JSON = OUT_ROOT / "research" / "parsed" / "atlases_parsed.json"
CANDIDATES_JSON = OUT_ROOT / "research" / "parsed" / "ui_candidates.json"
SHEETS_DIR = OUT_ROOT / "research" / "contact_sheets"

IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"}
VARIANT_PATTERNS = [
    ("_disabled", "disabled"),
    ("_pressed", "pressed"),
    ("-pressed", "pressed"),
    ("_selected", "selected"),
    ("_glowlight", "glow_light"),
    ("_glow", "glow"),
    ("_colorless", "colorless"),
    ("_byd_dark", "byd_dark"),
    ("_byd_light", "byd_light"),
    ("_byd", "byd"),
    ("-byd", "byd"),
    ("_darklephon", "dark_lephon"),
    ("_lephon", "lephon"),
    ("_dark", "dark"),
    ("_light", "light"),
    ("_locked", "locked"),
    ("_unknown", "unknown"),
    ("_off", "off"),
    ("_on", "on"),
]


def dhash64(img: Image.Image) -> int:
    # Composite onto mid-grey before greyscale so transparent silhouettes hash cleanly
    small = img.copy()
    small.thumbnail((64, 64), Image.Resampling.BILINEAR)
    rgba = small.convert("RGBA") if small.mode != "RGBA" else small
    bg = Image.new("RGBA", rgba.size, (128, 128, 128, 255))
    comp = Image.alpha_composite(bg, rgba).convert("L").resize((9, 8), Image.Resampling.BILINEAR)
    arr = np.asarray(comp, dtype=np.int16)
    bits = (arr[:, 1:] > arr[:, :-1]).flatten()
    val = 0
    for b in bits:
        val = (val << 1) | int(b)
    return val


def mean_rgb_fg(img: Image.Image) -> float:
    small = img.copy()
    small.thumbnail((64, 64), Image.Resampling.BILINEAR)
    rgba = small.convert("RGBA") if small.mode != "RGBA" else small
    arr = np.asarray(rgba, dtype=np.float32)
    alpha = arr[:, :, 3]
    mask = alpha > 24
    if not np.any(mask):
        return 128.0
    rgb = arr[mask][:, :3]
    return float(rgb.mean())


def detect_variant(stem: str):
    low = stem.lower()
    for suf, vtype in VARIANT_PATTERNS:
        if low.endswith(suf):
            return stem[: len(stem) - len(suf)], vtype
    return stem, "base"


def assign_group(rel_path: str) -> str:
    p = rel_path.lower()
    if p.startswith(("assets/img/bg/", "assets/img/1080/bg/", "assets/img/scenery/", "assets/img/1080/scenery/")):
        return "bg_scenery_review"
    if "songselect" in p or "diffselect" in p or "bannerselect" in p or "difficulty_" in p or "song_cell" in p or "song_jacket" in p or "pack_" in p:
        return "songselect"
    if "results" in p or "grade" in p or "clear_" in p or "end_mid" in p or "max-recall" in p or "pure-" in p or "far-" in p or "lost-" in p:
        return "results_grade_clear"
    if "multiplayer" in p or "ranking" in p or "account" in p or "profile" in p or "shape-mask" in p:
        return "multiplayer_ranking"
    if "topbar" in p or "mainmenu" in p or "dialog" in p or "pause" in p or "network" in p or "customize" in p or "missions" in p:
        return "topbar_mainmenu_dialog"
    if "ingame" in p or "extracted_sprites/ingame" in p or p.startswith("assets/img/gamescene/") or "track" in p or "arc_" in p or "hold" in p:
        return "ingame_hud_atlas"
    if p.startswith("assets/startup/") or "loading" in p or "shutter" in p or "beam" in p or "transition" in p or "title" in p or "char_t" in p or "char_h" in p:
        return "startup_loading_transitions"
    if p.startswith(("assets/particle/", "assets/default/")) or "glow" in p or "burst" in p or "particle" in p or "mask" in p or "shadow" in p or "gradient" in p or p == "assets/white.png":
        return "lighting_particles_masks"
    return "world_course_story_misc"


def make_checker(w: int, h: int, cell: int = 12) -> Image.Image:
    ys = np.arange(h)[:, None] // cell
    xs = np.arange(w)[None, :] // cell
    chk = ((xs + ys) % 2) == 0
    arr = np.empty((h, w, 3), dtype=np.uint8)
    arr[chk] = (104, 104, 104)
    arr[~chk] = (132, 132, 132)
    return Image.fromarray(arr, mode="RGB")


def render_sheet(title: str, items: list, out_path: Path, cols: int = 6):
    if not items:
        return
    tile_w, tile_h = 300, 320
    img_box = 216
    rows = math.ceil(len(items) / cols)
    header_h = 48
    sheet_w = cols * tile_w
    sheet_h = header_h + rows * tile_h
    canvas = Image.new("RGB", (sheet_w, sheet_h), (24, 22, 30))
    draw = ImageDraw.Draw(canvas)
    try:
        font_hdr = ImageFont.truetype("arial.ttf", 22)
        font_lbl = ImageFont.truetype("arial.ttf", 14)
        font_sm = ImageFont.truetype("arial.ttf", 12)
    except Exception:
        font_hdr = ImageFont.load_default()
        font_lbl = ImageFont.load_default()
        font_sm = ImageFont.load_default()

    draw.text((16, 12), f"{title}  ({len(items)} items)", fill=(240, 238, 248), font=font_hdr)
    chk_tile = make_checker(img_box, img_box, 12)

    for idx, item in enumerate(items):
        r = idx // cols
        c = idx % cols
        x0 = c * tile_w
        y0 = header_h + r * tile_h
        draw.rectangle([x0 + 4, y0 + 4, x0 + tile_w - 5, y0 + tile_h - 5], outline=(62, 58, 76), fill=(32, 30, 42))

        bx0 = x0 + (tile_w - img_box) // 2
        by0 = y0 + 12

        mean_rgb = item["mean_rgb"]
        if mean_rgb > 205:
            bg_badge = "BG:DK"
            bg_img = Image.new("RGB", (img_box, img_box), (28, 24, 36))
            badge_col = (120, 210, 255)
        elif mean_rgb < 45:
            bg_badge = "BG:LT"
            bg_img = Image.new("RGB", (img_box, img_box), (220, 224, 232))
            badge_col = (255, 200, 110)
        else:
            bg_badge = "BG:CHK"
            bg_img = chk_tile.copy()
            badge_col = (190, 195, 205)

        src_path = Path(item["abs_path"])
        try:
            with Image.open(src_path) as im:
                rgba = im.convert("RGBA")
                iw, ih = rgba.size
                # Upscale small assets so tiny icons/pips/1px strips are clearly inspectable
                if max(iw, ih) < 48:
                    scale = min(144 / max(1, iw), 144 / max(1, ih))
                    nw, nh = max(12, int(round(iw * scale))), max(12, int(round(ih * scale)))
                    # For 1px strips, ensure min thickness 16px for visual check
                    if ih <= 2 and iw >= 32:
                        nw, nh = img_box - 16, 24
                    elif iw <= 2 and ih >= 32:
                        nw, nh = 24, img_box - 16
                    resized = rgba.resize((nw, nh), Image.Resampling.NEAREST if max(iw, ih) <= 16 else Image.Resampling.BICUBIC)
                else:
                    scale = min((img_box - 8) / iw, (img_box - 8) / ih)
                    nw, nh = max(1, int(round(iw * scale))), max(1, int(round(ih * scale)))
                    resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
                px = (img_box - nw) // 2
                py = (img_box - nh) // 2
                bg_img.paste(resized, (px, py), resized)
        except Exception:
            draw.text((bx0 + 8, by0 + 80), "DECODE ERR", fill=(255, 100, 100), font=font_lbl)

        canvas.paste(bg_img, (bx0, by0))
        # Caption
        ty = by0 + img_box + 8
        draw.text((x0 + 12, ty), f"{item['cand_id']}  {bg_badge}", fill=badge_col, font=font_lbl)
        fname = item["file_name"]
        if len(fname) > 30:
            fname = fname[:27] + "..."
        draw.text((x0 + 12, ty + 20), fname, fill=(235, 232, 245), font=font_sm)
        res_tag = "1080" if "/1080/" in item["rel_path"] else "base"
        draw.text(
            (x0 + 12, ty + 38),
            f"{item['width']}x{item['height']} | refs:{item['total_refs']} | {res_tag}",
            fill=(170, 168, 188),
            font=font_sm,
        )
        draw.text((x0 + 12, ty + 55), f"var:{item['variant_type']}", fill=(140, 180, 165), font=font_sm)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, "PNG", compress_level=3)


def main():
    refs = json.loads(REFS_JSON.read_text(encoding="utf-8"))
    atlas_data = json.loads(ATLAS_JSON.read_text(encoding="utf-8"))
    asset_to_layouts = refs["asset_to_layouts"]
    native_set = set(refs["native_matched_assets"])
    base_to_1080 = refs["base_to_1080_pairs"]
    hd_to_base = {v: k for k, v in base_to_1080.items()}

    candidates = []
    with INVENTORY_CSV.open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if row["is_apk_file"] != "true":
                continue
            rel = row["rel_path"]
            ext = row["extension"]
            if ext not in IMG_EXTS:
                continue
            if not (
                rel.startswith(("assets/layouts/", "assets/img/", "assets/startup/", "assets/particle/", "assets/Default/"))
                or rel == "assets/white.png"
                or rel in asset_to_layouts
            ):
                continue
            candidates.append({
                "rel_path": rel,
                "abs_path": str(SRC_ROOT / rel),
                "file_name": row["file_name"],
                "sha256": row["sha256"],
                "width": int(row["width"]) if row["width"] else 0,
                "height": int(row["height"]) if row["height"] else 0,
                "image_mode": row["image_mode"],
                "has_alpha": row["has_alpha"],
                "source_kind": "apk_direct",
            })

    # Add extracted ingame atlas sprites & rasterized SVG shape-mask preview
    for fr in atlas_data["ingame_atlas"]["frames"]:
        abs_p = OUT_ROOT / fr["extracted_relpath"]
        sha = hashlib.sha256(abs_p.read_bytes()).hexdigest()
        with Image.open(abs_p) as im:
            w, h = im.size
        candidates.append({
            "rel_path": f"extracted:ingame.plist/{fr['frame_name']}",
            "abs_path": str(abs_p),
            "file_name": fr["frame_name"],
            "sha256": sha,
            "width": w,
            "height": h,
            "image_mode": "RGBA",
            "has_alpha": "alpha_transparent",
            "source_kind": "extracted_atlas_sprite",
        })

    svg_info = atlas_data["svg_masks"][0]
    svg_prev = OUT_ROOT / svg_info["preview_png_relpath"]
    candidates.append({
        "rel_path": svg_info["relpath"],
        "abs_path": str(svg_prev),
        "file_name": "shape-mask.svg",
        "sha256": hashlib.sha256((SRC_ROOT / svg_info["relpath"]).read_bytes()).hexdigest(),
        "width": int(round(svg_info["width"])),
        "height": int(round(svg_info["height"])),
        "image_mode": "svg_vector",
        "has_alpha": "alpha_vector",
        "source_kind": "svg_rasterized_preview",
    })

    candidates.sort(key=lambda x: x["rel_path"])

    sha_groups = collections.defaultdict(list)
    for idx, c in enumerate(candidates, start=1):
        c["cand_id"] = f"CAND-{idx:04d}"
        with Image.open(c["abs_path"]) as im:
            c["mean_rgb"] = round(mean_rgb_fg(im), 2)
            c["dhash_hex"] = f"{dhash64(im):016x}"
        c["group"] = assign_group(c["rel_path"])
        stem = Path(c["file_name"]).stem
        vstem, vtype = detect_variant(stem)
        c["variant_stem"] = vstem
        c["variant_type"] = vtype
        c["res_pair"] = base_to_1080.get(c["rel_path"]) or hd_to_base.get(c["rel_path"]) or ""
        csb_refs = asset_to_layouts.get(c["rel_path"], [])
        c["csb_ref_count"] = len(csb_refs)
        c["native_referenced"] = c["rel_path"] in native_set
        c["total_refs"] = len(csb_refs) + (1 if c["native_referenced"] else 0)
        sha_groups[c["sha256"]].append(c["cand_id"])

    # Exact duplicate group labels
    dup_id_map = {}
    dup_seq = 0
    for sha, cids in sha_groups.items():
        if len(cids) > 1:
            dup_seq += 1
            for cid in cids:
                dup_id_map[cid] = f"DUP-{dup_seq:04d}"
    for c in candidates:
        c["exact_dup_group"] = dup_id_map.get(c["cand_id"], "")

    # Perceptual near-duplicate clustering within same approximate aspect ratio (hamming <= 3, excluding exact dups)
    dhashes = [(c["cand_id"], int(c["dhash_hex"], 16), c["width"], c["height"], c["sha256"]) for c in candidates]
    near_cluster = {}
    nc_seq = 0
    by_aspect = collections.defaultdict(list)
    for rec in dhashes:
        w, h = max(1, rec[2]), max(1, rec[3])
        ar = round(w / h, 1)
        by_aspect[ar].append(rec)
    for ar, bucket in by_aspect.items():
        n = len(bucket)
        for i in range(n):
            cid_i, h_i, wi, hi, shai = bucket[i]
            if cid_i in near_cluster:
                continue
            matches = [cid_i]
            for j in range(i + 1, n):
                cid_j, h_j, wj, hj, shaj = bucket[j]
                if shai == shaj:
                    continue
                if (h_i ^ h_j).bit_count() <= 3:
                    matches.append(cid_j)
            if len(matches) > 1:
                nc_seq += 1
                lbl = f"NEAR-{nc_seq:04d}"
                for m in matches:
                    near_cluster[m] = lbl
    for c in candidates:
        c["near_dup_cluster"] = near_cluster.get(c["cand_id"], "")

    # Write candidates JSON (omit abs_path or keep relative)
    out_items = [{k: v for k, v in c.items() if k != "abs_path"} for c in candidates]
    CANDIDATES_JSON.parent.mkdir(parents=True, exist_ok=True)
    CANDIDATES_JSON.write_text(
        json.dumps({
            "schema_version": "1.0",
            "total_candidates": len(out_items),
            "exact_duplicate_groups": dup_seq,
            "near_duplicate_clusters": nc_seq,
            "group_counts": dict(collections.Counter(c["group"] for c in out_items)),
            "candidates": out_items,
        }, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Render Category Contact Sheets (36 tiles per sheet)
    if SHEETS_DIR.exists():
        for old in SHEETS_DIR.glob("*.png"):
            old.unlink()

    sheet_manifest = []
    by_grp = collections.defaultdict(list)
    for c in candidates:
        by_grp[c["group"]].append(c)

    for grp, items in sorted(by_grp.items()):
        # Sort by refs desc, 1080 first, then rel_path
        items_sorted = sorted(items, key=lambda x: (-x["total_refs"], 0 if "/1080/" in x["rel_path"] else 1, x["rel_path"]))
        page_sz = 36
        for pi in range(0, len(items_sorted), page_sz):
            chunk = items_sorted[pi : pi + page_sz]
            pnum = pi // page_sz + 1
            fname = f"sheet_{grp}_{pnum:02d}.png"
            render_sheet(f"{grp} (Page {pnum})", chunk, SHEETS_DIR / fname)
            sheet_manifest.append({"sheet": fname, "group": grp, "count": len(chunk)})

    # Render 4 focused Highlight Sheets (top 36 items each)
    highlights = [
        ("highlight_01_songselect_diff.png", "Highlight 01: Song Select & Difficulty Badges",
         [c for c in candidates if c["group"] == "songselect"]),
        ("highlight_02_results_grade_clear.png", "Highlight 02: Results, Grades & Clear Banners",
         [c for c in candidates if c["group"] == "results_grade_clear"]),
        ("highlight_03_multiplayer_hud_topbar.png", "Highlight 03: Multiplayer, HUD & Topbar",
         [c for c in candidates if c["group"] in ("multiplayer_ranking", "ingame_hud_atlas", "topbar_mainmenu_dialog")]),
        ("highlight_04_transitions_frames_glow.png", "Highlight 04: Transitions, Frames, Lighting & Startup",
         [c for c in candidates if c["group"] in ("startup_loading_transitions", "lighting_particles_masks")]),
    ]
    for fname, title, pool in highlights:
        # Prioritize 1080 and referenced items, skip raw exact duplicates if already included
        seen_sha = set()
        picked = []
        for c in sorted(pool, key=lambda x: (-x["total_refs"], 0 if "/1080/" in x["rel_path"] else 1, -x["width"] * x["height"], x["rel_path"])):
            if c["sha256"] in seen_sha:
                continue
            seen_sha.add(c["sha256"])
            picked.append(c)
            if len(picked) >= 36:
                break
        render_sheet(title, picked, SHEETS_DIR / fname)
        sheet_manifest.append({"sheet": fname, "group": "highlight", "count": len(picked)})

    (SHEETS_DIR / "manifest.json").write_text(json.dumps(sheet_manifest, indent=2) + "\n", encoding="utf-8")
    print(f"UI candidates: {len(candidates)} | Exact dup groups: {dup_seq} | Near clusters: {nc_seq} | Sheets rendered: {len(sheet_manifest)}")
    print("Group counts:", dict(collections.Counter(c["group"] for c in out_items)))


if __name__ == "__main__":
    main()
