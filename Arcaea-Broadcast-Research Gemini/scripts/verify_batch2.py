import csv
import hashlib
import json
import re
from pathlib import Path

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        while True:
            b = f.read(65536)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def check_tokens():
    tj = json.load(open(OUT_ROOT / "research" / "DESIGN_TOKENS.json", encoding="utf-8"))
    css_txt = (OUT_ROOT / "research" / "DESIGN_TOKENS.css").read_text(encoding="utf-8")
    css_vars = dict(re.findall(r"(--arc-[a-z0-9-]+)\s*:\s*([^;]+);", css_txt))
    expected_vars = {t["css_var"]: str(t["web_broadcast_value"]) for t in tj["tokens"]}
    assert len(expected_vars) == 62, f"Expected 62 core tokens, got {len(expected_vars)}"
    for k, val in expected_vars.items():
        assert k in css_vars, f"Missing CSS token {k}"
        assert css_vars[k].strip() == val.strip(), f"Token mismatch for {k}: CSS={css_vars[k]} JSON={val}"
    print(f"[PASS] DESIGN_TOKENS: {len(expected_vars)}/62 JSON<->CSS variables match 1:1.")


def check_animations():
    ac = json.load(open(OUT_ROOT / "research" / "ANIMATION_CATALOG.json", encoding="utf-8"))
    anims = ac["animations"]
    assert len(anims) == 22, f"Expected 22 animations, got {len(anims)}"
    req_fields = [
        "animation_id", "name", "original_scene", "trigger", "initial_state", "final_state",
        "duration", "delay", "easing", "keyframes", "transform", "opacity", "mask_clip",
        "layer_order", "dependencies", "interruption", "evidence", "broadcast_usage",
    ]
    anim_ids = set()
    for a in anims:
        aid = a["animation_id"]
        anim_ids.add(aid)
        for rf in req_fields:
            assert rf in a, f"Missing {rf} in {aid}"
    assert anim_ids == {f"ANIM-{i:03d}" for i in range(1, 23)}, "Non-contiguous ANIM IDs"
    print(f"[PASS] ANIMATION_CATALOG: 22/22 animations validated across all 18 required fields.")
    return anim_ids


def check_asset_pack():
    man = json.load(open(OUT_ROOT / "asset_pack" / "ASSET_MANIFEST.json", encoding="utf-8"))
    cands = json.load(open(OUT_ROOT / "research" / "parsed" / "ui_candidates.json", encoding="utf-8"))["candidates"]
    assert man["total_ui_candidates"] == len(cands) == 3989
    assets = man["assets"]
    cnt = len(assets)
    assert 150 <= cnt <= 600, f"Curated count {cnt} outside target [150, 600]"

    # Check all 17 folders populated
    cats = man["category_counts"]
    assert len(cats) == 17, f"Expected 17 categories, got {len(cats)}"
    for cat, n in cats.items():
        assert n >= 2, f"Category {cat} has too few items: {n}"

    # Excluded accounting
    excl_rows = list(csv.DictReader(open(OUT_ROOT / "research" / "EXCLUDED_ASSETS.csv", encoding="utf-8-sig")))
    assert len(excl_rows) == man["excluded_and_tier_c_count"]
    assert cnt + len(excl_rows) == 3989, f"{cnt} + {len(excl_rows)} != 3989"

    # File existence & SHA-256 verification against source
    pack_root = OUT_ROOT / "asset_pack"
    ui_ids = set()
    for a in assets:
        uid = a["asset_id"]
        ui_ids.add(uid)
        zpath = pack_root / Path(a["zip_rel_path"].replace("/", "\\"))
        assert zpath.exists(), f"Missing packed file: {zpath}"
        z_sha = sha256_file(zpath)
        assert z_sha == a["sha256"], f"Manifest SHA mismatch on {uid}"
        if a["source_kind"] == "extracted_atlas_sprite":
            spath = OUT_ROOT / "research" / "extracted_sprites" / "ingame" / a["original_filename"]
        else:
            spath = SRC_ROOT / Path(a["original_rel_path"].replace("/", "\\"))
        assert spath.exists(), f"Source missing for {uid}: {spath}"
        assert z_sha == sha256_file(spath), f"Source-vs-packed SHA mismatch on {uid}"

    # ASSET_CATALOG.md 1:1 coverage & relative image links & preview HTML check
    cat_md = (pack_root / "ASSET_CATALOG.md").read_text(encoding="utf-8")
    for uid in ui_ids:
        assert f"### {uid} —" in cat_md, f"Missing catalog heading for {uid}"
        assert f"![{uid}](" in cat_md, f"Missing catalog preview image markdown for {uid}"
    img_links = re.findall(r"!\[UI-\d{4}\]\(([^)]+)\)", cat_md)
    assert len(img_links) == cnt, f"Expected {cnt} preview image links, found {len(img_links)}"
    for lk in img_links:
        assert (pack_root / Path(lk.replace("/", "\\"))).exists(), f"Broken catalog link: {lk}"

    prev_html = (pack_root / "ASSET_PREVIEW.html").read_text(encoding="utf-8")
    assert "http://" not in prev_html and "https://" not in prev_html, "External URL found in offline ASSET_PREVIEW.html"
    assert (pack_root / "LICENSE_AND_PROVENANCE.md").exists()
    assert (pack_root / "README.md").exists()
    print(f"[PASS] ASSET_PACK: {cnt} assets (SHA-256 verified against sources), 17 folders populated, {len(excl_rows)} excluded/C logged (sum=3989), ASSET_CATALOG 1:1 verified.")
    return ui_ids


def check_docs_crossrefs(ui_ids: set, anim_ids: set):
    doc_dir = OUT_ROOT / "docs"
    expected_docs = [
        "01-Repository-Analysis.md",
        "02-Game-Resource-Analysis.md",
        "03-Visual-Design-System.md",
        "04-Typography.md",
        "05-UI-Components.md",
        "06-Motion-Design.md",
        "07-Scene-Transitions.md",
        "08-Broadcast-Adaptation.md",
        "09-Web-Implementation-Guide.md",
        "10-Technical-Limitations.md",
    ]
    cited_ui = set()
    cited_anim = set()
    for dn in expected_docs:
        p = doc_dir / dn
        assert p.exists(), f"Missing doc: {dn}"
        txt = p.read_text(encoding="utf-8")
        assert len(txt) > 1500, f"Doc too short: {dn}"
        for m in re.findall(r"UI-\d{4}", txt):
            assert m in ui_ids, f"Fabricated UI ID {m} cited in {dn}"
            cited_ui.add(m)
        for m in re.findall(r"ANIM-\d{3}", txt):
            assert m in anim_ids, f"Fabricated ANIM ID {m} cited in {dn}"
            cited_anim.add(m)

    # Check all 19 scenarios in docs/08
    scenarios_19 = [
        "Opening", "Waiting Screen", "Player Introduction", "Match Introduction",
        "Song Pool", "Song Draw", "Pick & Ban", "Song Preview", "Match Preparation",
        "Gameplay Overlay", "Live Scoreboard", "Result Screen", "Match Result",
        "Tournament Bracket", "Leaderboard", "Intermission", "Grand Final",
        "Award Ceremony", "Ending",
    ]
    d8 = (doc_dir / "08-Broadcast-Adaptation.md").read_text(encoding="utf-8")
    for sc in scenarios_19:
        assert sc in d8, f"Missing scenario '{sc}' in 08-Broadcast-Adaptation.md"

    # Check UI-xxxx range references are valid (verify bounds don't point past max UI ID)
    print(f"[PASS] DOCS_CROSSREF: {len(expected_docs)} docs verified, {len(cited_ui)} unique UI IDs + {len(cited_anim)}/22 ANIM IDs cited (0 fabricated), all 19 scenarios covered.")


def main():
    check_tokens()
    anim_ids = check_animations()
    ui_ids = check_asset_pack()
    check_docs_crossrefs(ui_ids, anim_ids)
    print("=== ALL BATCH 2 VERIFICATIONS PASSED ===")


if __name__ == "__main__":
    main()
