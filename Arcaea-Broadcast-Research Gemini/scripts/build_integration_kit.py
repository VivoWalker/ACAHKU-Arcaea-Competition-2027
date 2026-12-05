#!/usr/bin/env python3
"""Idempotent builder for integration_kit/ drop-in assets and provenance map."""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import struct
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "integration_kit"
ASSET_PACK = ROOT / "asset_pack"
FONTS_SRC = ROOT / "demos" / "assets" / "fonts"
TOKENS_SRC = ROOT / "research" / "DESIGN_TOKENS.css"
MEDIA_SRC = ROOT / "demos" / "assets" / "game-media"

# (key, source relative to asset_pack/, dest relative to integration_kit/public/assets/arcaea/)
TEXTURE_SPECS: list[tuple[str, str, str]] = [
    # topbar (4)
    ("top_bar_bg", "01_general_ui/UI-0001_top_bar_bg.png", "topbar/top_bar_bg.png"),
    ("top_button", "01_general_ui/UI-0005_top_button.png", "topbar/top_button.png"),
    ("top_button_max", "01_general_ui/UI-0007_top_button_max.png", "topbar/top_button_max.png"),
    ("top_button_special", "01_general_ui/UI-0011_top_button_special.png", "topbar/top_button_special.png"),
    # song-select (21)
    ("song_cell_corner_0", "02_song_selection/UI-0014_song_cell_corner_0.png", "song-select/song_cell_corner_0.png"),
    ("song_cell_corner_1", "02_song_selection/UI-0015_song_cell_corner_1.png", "song-select/song_cell_corner_1.png"),
    ("song_cell_corner_2", "02_song_selection/UI-0016_song_cell_corner_2.png", "song-select/song_cell_corner_2.png"),
    ("song_cell_corner_3", "02_song_selection/UI-0017_song_cell_corner_3.png", "song-select/song_cell_corner_3.png"),
    ("song_cell_corner_4", "02_song_selection/UI-0018_song_cell_corner_4.png", "song-select/song_cell_corner_4.png"),
    ("song_cell_corner_colorless", "02_song_selection/UI-0019_song_cell_corner_colorless.png", "song-select/song_cell_corner_colorless.png"),
    ("song_cell_corner_dark", "02_song_selection/UI-0020_song_cell_corner_dark.png", "song-select/song_cell_corner_dark.png"),
    ("song_cell_corner_light", "02_song_selection/UI-0021_song_cell_corner_light.png", "song-select/song_cell_corner_light.png"),
    ("song_cell_right", "02_song_selection/UI-0022_song_cell_right.png", "song-select/song_cell_right.png"),
    ("song_cell_right_beyond", "02_song_selection/UI-0023_song_cell_right_beyond.png", "song-select/song_cell_right_beyond.png"),
    ("song_cell_right_beyond_selected", "02_song_selection/UI-0024_song_cell_right_beyond_selected.png", "song-select/song_cell_right_beyond_selected.png"),
    ("song_cell_right_selected", "02_song_selection/UI-0025_song_cell_right_selected.png", "song-select/song_cell_right_selected.png"),
    ("song_score_tab_byd", "02_song_selection/UI-0026_song_score_tab-byd.png", "song-select/song_score_tab-byd.png"),
    ("song_score_tab", "02_song_selection/UI-0027_song_score_tab.png", "song-select/song_score_tab.png"),
    ("scorelist_header", "02_song_selection/UI-0031_scorelist_header.png", "song-select/scorelist_header.png"),
    ("song_cell_selected_piece", "02_song_selection/UI-0045_song_cell_selected_piece.png", "song-select/song_cell_selected_piece.png"),
    ("song_cell_selected_piece_beyond", "02_song_selection/UI-0046_song_cell_selected_piece_beyond.png", "song-select/song_cell_selected_piece_beyond.png"),
    ("song_cell_lock", "02_song_selection/UI-0060_song_cell_lock.png", "song-select/song_cell_lock.png"),
    ("song_jacket_back_dark", "02_song_selection/UI-0065_song_jacket_back_dark.png", "song-select/song_jacket_back_dark.png"),
    ("song_jacket_back_light", "02_song_selection/UI-0069_song_jacket_back_light.png", "song-select/song_jacket_back_light.png"),
    ("song_currentpack", "03_song_pack/UI-0083_song_currentpack.png", "song-select/song_currentpack.png"),
    # difficulty (15)
    ("difficulty_selector_0", "04_difficulty/UI-0094_difficulty_selector_0.png", "difficulty/difficulty_selector_0.png"),
    ("difficulty_selector_0_selected", "04_difficulty/UI-0095_difficulty_selector_0_selected.png", "difficulty/difficulty_selector_0_selected.png"),
    ("difficulty_selector_1", "04_difficulty/UI-0096_difficulty_selector_1.png", "difficulty/difficulty_selector_1.png"),
    ("difficulty_selector_1_selected", "04_difficulty/UI-0097_difficulty_selector_1_selected.png", "difficulty/difficulty_selector_1_selected.png"),
    ("difficulty_selector_2", "04_difficulty/UI-0098_difficulty_selector_2.png", "difficulty/difficulty_selector_2.png"),
    ("difficulty_selector_2_selected", "04_difficulty/UI-0099_difficulty_selector_2_selected.png", "difficulty/difficulty_selector_2_selected.png"),
    ("difficulty_selector_3", "04_difficulty/UI-0100_difficulty_selector_3.png", "difficulty/difficulty_selector_3.png"),
    ("difficulty_selector_3_selected", "04_difficulty/UI-0101_difficulty_selector_3_selected.png", "difficulty/difficulty_selector_3_selected.png"),
    ("difficulty_selector_4", "04_difficulty/UI-0102_difficulty_selector_4.png", "difficulty/difficulty_selector_4.png"),
    ("difficulty_selector_4_selected", "04_difficulty/UI-0103_difficulty_selector_4_selected.png", "difficulty/difficulty_selector_4_selected.png"),
    ("max_recall_byd", "04_difficulty/UI-0129_max-recall-byd.png", "difficulty/max-recall-byd.png"),
    ("max_recall_etr", "04_difficulty/UI-0130_max-recall-etr.png", "difficulty/max-recall-etr.png"),
    ("max_recall_ftr", "04_difficulty/UI-0131_max-recall-ftr.png", "difficulty/max-recall-ftr.png"),
    ("max_recall_prs", "04_difficulty/UI-0133_max-recall-prs.png", "difficulty/max-recall-prs.png"),
    ("max_recall_pst", "04_difficulty/UI-0134_max-recall-pst.png", "difficulty/max-recall-pst.png"),
    # player (12)
    ("char_diamond", "05_player_information/UI-0149_char_diamond.png", "player/char_diamond.png"),
    ("rating_0", "05_player_information/UI-0151_rating_0.png", "player/rating_0.png"),
    ("rating_1", "05_player_information/UI-0152_rating_1.png", "player/rating_1.png"),
    ("rating_2", "05_player_information/UI-0153_rating_2.png", "player/rating_2.png"),
    ("rating_3", "05_player_information/UI-0154_rating_3.png", "player/rating_3.png"),
    ("rating_4", "05_player_information/UI-0155_rating_4.png", "player/rating_4.png"),
    ("rating_5", "05_player_information/UI-0156_rating_5.png", "player/rating_5.png"),
    ("rating_6", "05_player_information/UI-0157_rating_6.png", "player/rating_6.png"),
    ("roomplayer_basic", "05_player_information/UI-0160_roomplayer-basic.png", "player/roomplayer-basic.png"),
    ("namecard_profile", "05_player_information/UI-0169_namecard-profile.png", "player/namecard-profile.png"),
    ("status_bg", "05_player_information/UI-0170_status_bg.png", "player/status_bg.png"),
    ("tag_host_player1", "08_ranking/UI-0299_tag-host-player1.png", "player/tag-host-player1.png"),
    # results (30)
    ("grade_a", "07_score_and_results/UI-0212_a.png", "results/grade_a.png"),
    ("grade_aa", "07_score_and_results/UI-0214_aa.png", "results/grade_aa.png"),
    ("grade_b", "07_score_and_results/UI-0216_b.png", "results/grade_b.png"),
    ("grade_c", "07_score_and_results/UI-0218_c.png", "results/grade_c.png"),
    ("grade_d", "07_score_and_results/UI-0224_d.png", "results/grade_d.png"),
    ("grade_ex", "07_score_and_results/UI-0226_ex.png", "results/grade_ex.png"),
    ("grade_explus", "07_score_and_results/UI-0227_explus.png", "results/grade_explus.png"),
    ("clear_fail", "07_score_and_results/UI-0220_clear_fail.png", "results/clear_fail.png"),
    ("clear_full", "07_score_and_results/UI-0221_clear_full.png", "results/clear_full.png"),
    ("clear_normal", "07_score_and_results/UI-0222_clear_normal.png", "results/clear_normal.png"),
    ("clear_pure", "07_score_and_results/UI-0223_clear_pure.png", "results/clear_pure.png"),
    ("res_banner", "07_score_and_results/UI-0229_res_banner.png", "results/res_banner.png"),
    ("res_scoresection", "07_score_and_results/UI-0230_res_scoresection.png", "results/res_scoresection.png"),
    ("res_scoresection_high", "07_score_and_results/UI-0231_res_scoresection_high.png", "results/res_scoresection_high.png"),
    ("results_bg", "07_score_and_results/UI-0233_results_bg.png", "results/results_bg.png"),
    ("track_fail", "07_score_and_results/UI-0240_fail.png", "results/track_fail.png"),
    ("far_count", "07_score_and_results/UI-0241_far-count.png", "results/far-count.png"),
    ("track_full", "07_score_and_results/UI-0242_full.png", "results/track_full.png"),
    ("indicator_s_conf", "07_score_and_results/UI-0251_indicator-s-conf.png", "results/indicator-s-conf.png"),
    ("indicator_s_light", "07_score_and_results/UI-0252_indicator-s-light.png", "results/indicator-s-light.png"),
    ("lost_count", "07_score_and_results/UI-0254_lost-count.png", "results/lost-count.png"),
    ("track_normal", "07_score_and_results/UI-0257_normal.png", "results/track_normal.png"),
    ("potentialtext", "07_score_and_results/UI-0259_potentialtext.png", "results/potentialtext.png"),
    ("pure_count", "07_score_and_results/UI-0260_pure-count.png", "results/pure-count.png"),
    ("rating_down", "07_score_and_results/UI-0261_rating_down.png", "results/rating_down.png"),
    ("rating_keep", "07_score_and_results/UI-0262_rating_keep.png", "results/rating_keep.png"),
    ("rating_up", "07_score_and_results/UI-0264_rating_up.png", "results/rating_up.png"),
    ("end_mid_p", "07_score_and_results/UI-0274_end_mid_p.png", "results/end_mid_p.png"),
    ("end_stripe_bottom_p", "07_score_and_results/UI-0276_end_stripe_bottom_p.png", "results/end_stripe_bottom_p.png"),
    ("end_stripe_top_p", "07_score_and_results/UI-0278_end_stripe_top_p.png", "results/end_stripe_top_p.png"),
    # frames (2)
    ("sidedialog_bottom", "10_frames_and_panels/UI-0380_sidedialog_bottom.png", "frames/sidedialog_bottom.png"),
    ("sidedialog_top", "10_frames_and_panels/UI-0381_sidedialog_top.png", "frames/sidedialog_top.png"),
    # bg (3)
    ("bg_select_dark", "12_background_textures/UI-0410_bg_select_dark.jpg", "bg/bg_select_dark.jpg"),
    ("bg_select_light", "12_background_textures/UI-0411_bg_select_light.jpg", "bg/bg_select_light.jpg"),
    ("main_glass", "12_background_textures/UI-0412_main_glass.png", "bg/main_glass.png"),
    # fx (3)
    ("burst", "14_lighting_and_particles/UI-0430_burst.png", "fx/burst.png"),
    ("burst_blue", "14_lighting_and_particles/UI-0431_burst_blue.png", "fx/burst_blue.png"),
    ("jacket_glow", "14_lighting_and_particles/UI-0433_jacket_glow.png", "fx/jacket_glow.png"),
    # transitions (5)
    ("shutter_l", "15_transitions/UI-0438_shutter_l.png", "transitions/shutter_l.png"),
    ("shutter_r", "15_transitions/UI-0440_shutter_r.png", "transitions/shutter_r.png"),
    ("ingame_loadingstrip", "15_transitions/UI-0442_ingame-loadingstrip.png", "transitions/ingame-loadingstrip.png"),
    ("start_icon", "16_loading/UI-0462_start_icon.png", "transitions/start_icon.png"),
    ("start_wreath", "16_loading/UI-0463_start_wreath.png", "transitions/start_wreath.png"),
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def image_dimensions(path: Path) -> tuple[int, int]:
    if Image is not None:
        with Image.open(path) as img:
            return img.size
    data = path.read_bytes()
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                break
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2):
                h, w = struct.unpack(">HH", data[i + 5 : i + 9])
                return (w, h)
            seg_len = struct.unpack(">H", data[i + 2 : i + 4])[0]
            i += 2 + seg_len
    return (0, 0)


def extract_ui_id(src_rel: str) -> str:
    name = os.path.basename(src_rel)
    if name.startswith("UI-") and "_" in name:
        return name.split("_", 1)[0]
    return name


def main() -> int:
    missing: list[str] = []
    if not TOKENS_SRC.is_file():
        missing.append(str(TOKENS_SRC))
    if not FONTS_SRC.is_dir():
        missing.append(str(FONTS_SRC))
    if not MEDIA_SRC.is_dir():
        missing.append(str(MEDIA_SRC))
    for _, src_rel, _ in TEXTURE_SPECS:
        src_path = ASSET_PACK / src_rel
        if not src_path.is_file():
            missing.append(str(src_path))
    if missing:
        print("ERROR: Missing required source files:", file=sys.stderr)
        for item in missing:
            print(f"  - {item}", file=sys.stderr)
        return 1

    fonts_dest_dir = KIT / "public" / "assets" / "fonts"
    ui_dest_dir = KIT / "public" / "assets" / "ui"
    arcaea_dest_dir = KIT / "public" / "assets" / "arcaea"
    media_dest_dir = KIT / "preview" / "sample-media"

    for d in (fonts_dest_dir, ui_dest_dir, arcaea_dest_dir, media_dest_dir):
        d.mkdir(parents=True, exist_ok=True)

    # 1. Fonts
    font_entries = []
    for src_font in sorted(FONTS_SRC.iterdir()):
        if not src_font.is_file():
            continue
        dst_font = fonts_dest_dir / src_font.name
        shutil.copy2(src_font, dst_font)
        font_entries.append(
            {
                "filename": src_font.name,
                "public_path": f"public/assets/fonts/{src_font.name}",
                "sha256": sha256_file(dst_font),
                "bytes": dst_font.stat().st_size,
            }
        )

    # 2. Design tokens (exact copy)
    tokens_dst = ui_dest_dir / "design-tokens.css"
    shutil.copy2(TOKENS_SRC, tokens_dst)

    # 3. Textures
    texture_entries = []
    seen_dests = set()
    for key, src_rel, dst_rel in TEXTURE_SPECS:
        if dst_rel in seen_dests:
            print(f"ERROR: Duplicate dest {dst_rel}", file=sys.stderr)
            return 1
        seen_dests.add(dst_rel)
        src_path = ASSET_PACK / src_rel
        dst_path = arcaea_dest_dir / dst_rel
        dst_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_path, dst_path)
        w, h = image_dimensions(dst_path)
        texture_entries.append(
            {
                "key": key,
                "ui_id": extract_ui_id(src_rel),
                "public_path": f"public/assets/arcaea/{dst_rel}",
                "asset_pack_rel": f"asset_pack/{src_rel}",
                "width": w,
                "height": h,
                "sha256": sha256_file(dst_path),
            }
        )

    asset_map = {
        "schema": "arcaea-asset-map-v1",
        "texture_count": len(texture_entries),
        "font_count": len(font_entries),
        "design_tokens_sha256": sha256_file(tokens_dst),
        "textures": texture_entries,
        "fonts": font_entries,
    }
    map_path = arcaea_dest_dir / "ASSET_MAP.json"
    map_path.write_text(json.dumps(asset_map, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # 4. Preview-only sample media (never placed under public/assets/)
    media_count = 0
    for src_media in sorted(MEDIA_SRC.iterdir()):
        if not src_media.is_file():
            continue
        shutil.copy2(src_media, media_dest_dir / src_media.name)
        media_count += 1

    print(
        f"Built integration_kit assets: {len(texture_entries)} textures, "
        f"{len(font_entries)} fonts, {media_count} preview sample media files."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
