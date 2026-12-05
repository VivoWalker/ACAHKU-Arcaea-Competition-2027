import csv
import json
import os
from pathlib import Path
from PIL import Image

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")


def main():
    # 1. Inventory exact count check
    walk_count = sum(len(fs) for _, _, fs in os.walk(SRC_ROOT))
    with (OUT_ROOT / "research" / "FILE_INVENTORY.csv").open("r", encoding="utf-8-sig") as f:
        inv_rows = list(csv.DictReader(f))
    assert len(inv_rows) == walk_count, f"Inventory mismatch: {len(inv_rows)} != {walk_count}"
    apk_rows = sum(1 for r in inv_rows if r["is_apk_file"] == "true")
    non_apk_rows = sum(1 for r in inv_rows if r["is_apk_file"] == "false")
    print(f"[PASS] Inventory: {len(inv_rows)} == os.walk({walk_count}) | APK={apk_rows}, Non-APK={non_apk_rows}")

    # 2. Ref repo analysis check
    repo = json.loads((OUT_ROOT / "research" / "parsed" / "repo_analysis.json").read_text(encoding="utf-8"))
    assert repo["repository"]["commit_sha"] == "d87140d19540b6120a2cb014312af8e984de087d"
    assert len(repo["scenes"]) == 19
    print(f"[PASS] Ref repo: {repo['repository']['branch']} @ {repo['repository']['commit_sha'][:10]}, 19 scenes")

    # 3. CSB check
    csb = json.loads((OUT_ROOT / "research" / "parsed" / "csb_parsed.json").read_text(encoding="utf-8"))
    csb_sum = json.loads((OUT_ROOT / "research" / "parsed" / "csb_summary.json").read_text(encoding="utf-8"))
    assert csb["total"] == 199 and len(csb_sum["parse_errors"]) == 0
    by_path = {d["rel_path"]: d for d in csb["files"]}
    for must in [
        "assets/layouts/songselect/DifficultySelector.csb",
        "assets/layouts/results/Results.csb",
        "assets/startup/StartScreen.csb",
        "assets/layouts/dialog/LoadingOverlay.csb",
        "assets/layouts/ingame/end/GameEnd.csb",
    ]:
        assert must in by_path and by_path[must]["node_tree"] is not None
    assert len(by_path["assets/layouts/results/Results.csb"]["action"]["timelines"]) == 40
    print(f"[PASS] CSB: {csb['total']}/199 parsed, 0 errors, {csb_sum['total_nodes']} nodes, {csb_sum['animated_csb_count']} animated CSBs")

    # 4. Atlases, shaders, fonts, native refs
    atl = json.loads((OUT_ROOT / "research" / "parsed" / "atlases_parsed.json").read_text(encoding="utf-8"))
    for fr in atl["ingame_atlas"]["frames"]:
        p = OUT_ROOT / fr["extracted_relpath"]
        assert p.exists()
        with Image.open(p) as im:
            assert im.size == tuple(fr["sprite_source_size"])
    sh = json.loads((OUT_ROOT / "research" / "parsed" / "shaders_parsed.json").read_text(encoding="utf-8"))
    assert sh["total"] == 28
    fn = json.loads((OUT_ROOT / "research" / "parsed" / "fonts_parsed.json").read_text(encoding="utf-8"))
    assert fn["total"] == 18
    nat = json.loads((OUT_ROOT / "research" / "parsed" / "native_refs.json").read_text(encoding="utf-8"))
    assert nat["asset_path_refs_count"] > 1000
    print(f"[PASS] Atlas sprites: {atl['ingame_atlas']['frame_count']} | Shaders: {sh['total']} | Fonts: {fn['total']} | Native refs: {nat['asset_path_refs_count']}")

    # 5. UI Candidates & Contact Sheets
    cand = json.loads((OUT_ROOT / "research" / "parsed" / "ui_candidates.json").read_text(encoding="utf-8"))
    sheets_dir = OUT_ROOT / "research" / "contact_sheets"
    manifest = json.loads((sheets_dir / "manifest.json").read_text(encoding="utf-8"))
    highlights = [
        "highlight_01_songselect_diff.png",
        "highlight_02_results_grade_clear.png",
        "highlight_03_multiplayer_hud_topbar.png",
        "highlight_04_transitions_frames_glow.png",
    ]
    for h in highlights:
        hp = sheets_dir / h
        assert hp.exists(), f"Missing highlight sheet: {h}"
        with Image.open(hp) as im:
            im.verify()
    for m in manifest:
        sp = sheets_dir / m["sheet"]
        assert sp.exists(), f"Missing sheet: {m['sheet']}"
    # Open-verify a sample of category sheets
    for sp in list(sheets_dir.glob("sheet_*.png"))[:10]:
        with Image.open(sp) as im:
            im.verify()
    print(f"[PASS] Candidates: {cand['total_candidates']} | Contact Sheets: {len(manifest)} (incl. 4 highlights) verified")


if __name__ == "__main__":
    main()
