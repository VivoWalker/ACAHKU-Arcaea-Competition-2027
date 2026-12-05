import collections
import csv
import hashlib
import json
import math
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
CANDIDATES_JSON = OUT_ROOT / "research" / "parsed" / "ui_candidates.json"
REFS_JSON = OUT_ROOT / "research" / "RESOURCE_REFERENCES.json"
PACK_DIR = OUT_ROOT / "asset_pack"
EXCLUDED_CSV = OUT_ROOT / "research" / "EXCLUDED_ASSETS.csv"

CATEGORIES_17 = [
    "01_general_ui",
    "02_song_selection",
    "03_song_pack",
    "04_difficulty",
    "05_player_information",
    "06_gameplay_hud",
    "07_score_and_results",
    "08_ranking",
    "09_buttons_and_icons",
    "10_frames_and_panels",
    "11_geometric_elements",
    "12_background_textures",
    "13_masks_and_gradients",
    "14_lighting_and_particles",
    "15_transitions",
    "16_loading",
    "17_miscellaneous",
]

CATEGORY_CN = {
    "01_general_ui": "通用导航与顶栏 UI (General UI)",
    "02_song_selection": "选曲列表与筛选 (Song Selection)",
    "03_song_pack": "曲包选择与分割线 (Song Pack)",
    "04_difficulty": "难度标签与选择器 (Difficulty)",
    "05_player_information": "选手信息、潜力值与搭档框 (Player Info)",
    "06_gameplay_hud": "游玩 HUD 与轨道元素 (Gameplay HUD)",
    "07_score_and_results": "结算面板、评级与通关徽章 (Score & Results)",
    "08_ranking": "联机排名、名次与高亮卡片 (Ranking)",
    "09_buttons_and_icons": "核心交互按钮与功能图标 (Buttons & Icons)",
    "10_frames_and_panels": "弹窗框架、面板底板与卡片 (Frames & Panels)",
    "11_geometric_elements": "菱形/斜切等 Arcaea 几何图形 (Geometric Elements)",
    "12_background_textures": "UI 玻璃质感与通用背景纹理 (Background Textures)",
    "13_masks_and_gradients": "渐隐遮罩、阴影与渐变条 (Masks & Gradients)",
    "14_lighting_and_particles": "发光辉光、爆发星芒与粒子 (Lighting & Particles)",
    "15_transitions": "棱镜对开门快门与转场条 (Transitions)",
    "16_loading": "加载指示器、进度条与开屏徽标 (Loading)",
    "17_miscellaneous": "随机占位封面与杂项状态标 (Miscellaneous)",
}

STATE_VARIANT_TYPES = {
    "pressed", "selected", "disabled", "glow", "glow_light",
    "dark", "light", "colorless", "byd", "byd_dark", "byd_light",
    "locked", "off", "on",
}

LOCALIZED_MARKERS = ("_ja.", "_ko.", "_hans.", "_hant.", "-cn.", "-en.", "-ja.", "-ko.", "_sc.", "_tc.", "_en.", "_jp.")

EXACT_S_NAMES = {
    "shape-mask.svg", "shutter_l.png", "shutter_r.png", "shutter_l_finale.png", "shutter_r_finale.png",
    "bg_select_light.jpg", "bg_select_dark.jpg",
    "results_bg.png", "res_banner.png", "res_scoresection.png", "res_scoresection_high.png",
    "result_stats_bg.png", "main_glass.png", "top_bar_bg.png", "song_score_tab.png", "song_score_tab-byd.png",
    "song_cell_right.png", "song_cell_right_selected.png", "song_cell_right_beyond.png", "song_cell_right_beyond_selected.png",
    "song_cell_corner_light.png", "song_cell_corner_dark.png", "song_cell_corner_colorless.png",
    "song_cell_corner_0.png", "song_cell_corner_1.png", "song_cell_corner_2.png", "song_cell_corner_3.png", "song_cell_corner_4.png",
    "difficulty_selector_0.png", "difficulty_selector_0_selected.png",
    "difficulty_selector_1.png", "difficulty_selector_1_selected.png",
    "difficulty_selector_2.png", "difficulty_selector_2_selected.png",
    "difficulty_selector_3.png", "difficulty_selector_3_selected.png",
    "difficulty_selector_4.png", "difficulty_selector_4_selected.png",
    "grade_diamond_back.png", "char_diamond.png", "rating_0.png", "rating_1.png", "rating_2.png",
    "rating_3.png", "rating_4.png", "rating_5.png", "rating_6.png", "rating_7.png", "rating_lowiro.png",
    "clear_pure.png", "clear_full.png", "clear_normal.png", "clear_fail.png",
    "explus.png", "ex.png", "aa.png", "a.png", "b.png", "c.png", "d.png",
    "top_rank_bg.png", "resultcard_01.png", "resultcard_02.png", "resultcard_03.png", "resultcard_04.png",
    "glow-gold.png", "glow-silver.png", "glow-bronze.png", "glow-purple.png",
    "main_musicplay.png", "main_course.png", "main_network.png", "main_button.png",
    "dialogbase.png", "dialogtop.png", "sidedialog_top.png", "sidedialog_bottom.png",
    "personalcard-basic.png", "roomplayer-basic.png", "search-inner-diamond.png", "search-mid-diamond.png",
    "burst.png", "burst_blue.png", "triangle.png",
}

KEEP_LEGACY_SONGSELECT_FILES = {
    "song_cell_lock.png", "song_cell_lock_beyond.png", "pack.png", "pack_selected.png",
    "pack_top.png", "pack_cutout_pressed.png", "pack_epilogue.png", "pack_selected_epilogue.png",
    "unlock_shadow.png", "unlock_bar_top.png", "unlock_checkbox.png", "jacket_glow.png",
    "hscenter.png", "locked_jacket.png", "locked_jacket_shine.png", "folder_singles.png",
    "song_unlock_glow.png", "song_cell_preferred.png", "song_cell_preferred_pressed.png",
}

KEEP_IMG_SONGSELECT_FILES = {
    "random.png", "random-pressed.png", "random-selected.png", "random_banner.png",
    "folder-jump-up.png", "folder-jump-up-pressed.png", "folder-jump-down.png", "folder-jump-down-pressed.png",
    "unlock_button_blue.png", "unlock_button_blue_pressed.png", "sort_button.png",
    "sort_button_lpressed.png", "sort_button_rpressed.png", "append_overlay_backshape.png",
}

KEEP_MISC_FILES = {
    "default_jacket.jpg", "default_jacket_256.jpg", "voting_random_jacket.png",
    "songselect_random_256.jpg", "signal.png", "unknown_icon.png",
    "audio_bluetooth.png", "audio_headphones.png", "audio_speaker.png",
    "caution-tag.png", "top-message-banner.png",
}


def compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(65536)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def resolve_source_file(c: dict) -> Path:
    sk = c["source_kind"]
    rp = c["rel_path"]
    if sk == "extracted_atlas_sprite":
        fname = rp.split("/")[-1]
        return OUT_ROOT / "research" / "extracted_sprites" / "ingame" / fname
    return SRC_ROOT / Path(rp.replace("/", "\\"))


def inspect_pixel_details(src_path: Path, c: dict) -> dict:
    ext = src_path.suffix.lower()
    if ext == ".svg":
        return {
            "mode": "SVG (Vector)",
            "alpha_info": "矢量 Alpha/Opacity（无位图失真）",
            "dominant_hex": "#4C4555",
            "fg_luminance": 74.0,
        }
    try:
        with Image.open(src_path) as im:
            mode = im.mode
            small = im.copy()
            small.thumbnail((96, 96), Image.Resampling.BILINEAR)
            has_a = mode in ("RGBA", "LA") or ("transparency" in im.info)
            rgba = small.convert("RGBA")
            arr = np.asarray(rgba, dtype=np.uint8)
            a = arr[:, :, 3]
            a_min, a_max = int(a.min()), int(a.max())
            semi_ratio = float(np.mean((a > 0) & (a < 250)))
            mask = a > 24
            if np.any(mask):
                rgb = arr[mask][:, :3]
                mr, mg, mb = rgb.mean(axis=0)
                dom_hex = f"#{int(round(mr)):02X}{int(round(mg)):02X}{int(round(mb)):02X}"
                lum = 0.2126 * mr + 0.7152 * mg + 0.0722 * mb
            else:
                dom_hex = "#FFFFFF"
                lum = 255.0
            if has_a:
                if a_min == 255 and a_max == 255:
                    alpha_desc = f"{mode} 含 Alpha 通道（实测完全不透明 alpha=255）"
                elif semi_ratio > 0.02:
                    alpha_desc = f"{mode} 透明通道（半透明过渡像素占比 {semi_ratio*100:.1f}%, alpha {a_min}..{a_max}）"
                else:
                    alpha_desc = f"{mode} 二值/硬边透明通道（alpha {a_min}..{a_max}）"
            else:
                alpha_desc = f"{mode} 无透明通道（不透明底图）"
            return {
                "mode": mode,
                "alpha_info": alpha_desc,
                "dominant_hex": dom_hex,
                "fg_luminance": round(float(lum), 1),
            }
    except Exception as e:
        return {
            "mode": c.get("image_mode", "UNKNOWN"),
            "alpha_info": f"无法解析像素: {e}",
            "dominant_hex": "#888888",
            "fg_luminance": 128.0,
        }


def find_cross_folder_mirrors(cands: list) -> dict:
    """Detect SD/mirror copies of the exact same logical UI asset across known folder pairs."""
    by_fn = collections.defaultdict(list)
    for c in cands:
        by_fn[c["file_name"].lower()].append(c)

    superseded = {}

    mirror_families = [
        ("songselect_family", ("assets/img/songselect/1080/", "assets/img/songselect/", "assets/layouts/songselect/")),
        ("network_family", ("assets/layouts/mainmenu/network/1080/", "assets/layouts/mainmenu/network/")),
        ("multiplayer_family", ("assets/layouts/1080/multiplayer/", "assets/layouts/multiplayer/", "assets/img/multiplayer/")),
        ("results_coursemode_family", ("assets/layouts/results/coursemode/", "assets/img/results/", "assets/layouts/1080/results/")),
    ]

    for fn, items in by_fn.items():
        if len(items) < 2:
            continue
        # Special canonical badge rules: multiplayer mirrors of grade/mini or clear_type
        if fn in ("explus.png", "pure.png"):
            canon = next((x for x in items if x["rel_path"].lower() in (f"assets/img/grade/mini/{fn}", f"assets/img/clear_type/{fn}")), None)
            if canon:
                for x in items:
                    if x["rel_path"].lower().startswith("assets/layouts/multiplayer/"):
                        superseded[x["rel_path"]] = f"superseded_by_canonical:{canon['rel_path']}"

        # Cross-folder SD vs HD within same logical UI family
        for _, prefixes in mirror_families:
            fam_items = [x for x in items if any(x["rel_path"].lower().startswith(p) for p in prefixes)]
            if len(fam_items) >= 2:
                winner = max(
                    fam_items,
                    key=lambda x: (
                        1 if "/1080/" in x["rel_path"] else 0,
                        x["width"] * x["height"],
                        1 if x["rel_path"].startswith("assets/layouts/") else 0,
                        x["total_refs"],
                    ),
                )
                for x in fam_items:
                    if x["rel_path"] != winner["rel_path"] and x["rel_path"] not in superseded:
                        superseded[x["rel_path"]] = f"superseded_by_hd_or_canonical:{winner['rel_path']}"

        # Explicit assets/img/song_cell_locked.png vs assets/layouts/songselect/song_cell_locked.png and world_pressed.png SD vs HD
        if fn in ("song_cell_locked.png", "world_pressed.png", "song_cell_right.png"):
            winner = max(
                items,
                key=lambda x: (1 if "/1080/" in x["rel_path"] else 0, x["width"] * x["height"], x["total_refs"]),
            )
            for x in items:
                if x["rel_path"] != winner["rel_path"] and x["rel_path"] not in superseded:
                    superseded[x["rel_path"]] = f"superseded_by_hd_or_canonical:{winner['rel_path']}"

    return superseded


def should_exclude(c: dict) -> tuple:
    rp = c["rel_path"].lower()
    fn = c["file_name"].lower()

    if rp.startswith("assets/default/"):
        return True, "cocos_default_placeholder"
    if "/oauth/" in rp or fn.startswith(("oauth-", "bilibili", "facebook", "twitter", "discord-btn", "x-btn")):
        return True, "third_party_social_or_oauth_brand"
    if rp.startswith(("assets/img/bg/1080/", "assets/layouts/bg/")) or (rp.startswith("assets/img/bg/") and fn != "bg_darken.png"):
        return True, "song_gameplay_background_illustration"
    if rp.startswith("assets/img/scenery/"):
        return True, "scenery_background_illustration"
    if rp.startswith("assets/img/multiplayer/stickers/") or fn == "default_sticker.png":
        return True, "character_chat_sticker_illustration"
    if rp.startswith("assets/img/credits/"):
        return True, "story_credits_cg_illustration"
    if rp.startswith(("assets/img/story/", "assets/layouts/story/", "assets/layouts/1080/story/")):
        return True, "story_mode_narrative_or_cg"
    if rp.startswith(("assets/img/epilogue/", "assets/layouts/epilogue/")):
        return True, "epilogue_story_event_or_localized_button"
    if rp.startswith(("assets/img/world/", "assets/layouts/world/", "assets/layouts/1080/world/")):
        return True, "world_mode_map_tile_or_illustration"
    if rp.startswith(("assets/img/aegleseeker/", "assets/img/1080/arghena/", "assets/layouts/1080/arghena/",
                      "assets/layouts/1080/alterego/", "assets/img/1080/nell/")) or fn == "song_cell_jacket_hidden_arghena.jpg":
        return True, "story_boss_anomaly_character_or_cg"
    if "charonly" in fn or fn.startswith(("reward_character", "awaken_bg", "awaken_text")):
        return True, "character_portrait_or_illustration"
    if fn.endswith(("_ak.png", "_ak.jpg")) or fn.startswith(("m1_", "m2_", "m3_", "start_icon_ak", "start_icon_core", "start_wreath_ak", "start_wreath_core")):
        return True, "chapter_skin_or_startup_logo_variant"
    if any(m in fn for m in LOCALIZED_MARKERS):
        return True, "localized_text_image_variant"
    if rp.startswith("assets/startup/") and fn.endswith(".jpg"):
        return True, "startup_full_illustration_jpg"
    if rp.startswith("assets/layouts/vn/"):
        return True, "visual_novel_story_dialog_asset"
    if rp.startswith("assets/img/favorite/"):
        return True, "song_favorite_folder_prop"
    if rp.startswith(("assets/img/1080/skills/", "assets/img/skills/")):
        return True, "partner_skill_specific_icon"
    if rp.startswith("assets/layouts/character/") and not fn.startswith(("char_diamond", "char_icon_border")):
        return True, "character_management_screen_specific"
    if rp.startswith(("assets/layouts/1080/breached/", "assets/img/1080/breached/", "assets/img/breached/")):
        return True, "breached_chapter_event_specific"
    if rp.startswith(("assets/layouts/konzetsu/", "assets/img/konzetsu/", "assets/img/1080/konzetsu/")):
        return True, "konzetsu_boss_event_specific"
    if rp.startswith(("assets/layouts/finale/", "assets/img/finale/")):
        if "diff_bar" not in rp and "color-diff-" not in fn and "frame-dark" not in fn and "center-glow" not in fn:
            return True, "finale_story_boss_event_specific"
    if rp.startswith(("assets/layouts/1080/missions/", "assets/img/1080/customize/", "assets/layouts/1080/customize/")):
        if fn.startswith("theme-"):
            return True, "customize_theme_thumbnail_specific"
        if rp.startswith("assets/layouts/1080/missions/") and fn.startswith(("card-redeemed", "card-inprogress", "card-locked", "card-claimable", "tier-", "song-ticket", "free-ticket")):
            return True, "mission_mode_specific_card"
    if rp.startswith(("assets/img/course/banner/", "assets/img/course/expando/")):
        if fn not in ("course_banner_1.png",):
            return True, "course_numbered_banner_series"
    if rp.startswith("assets/img/") and fn.startswith(("bg_byd_", "bg_colorless", "bg_light", "bg_dark", "bg_konzetsu", "bg_lephon", "byd_chain_", "core_", "jacket_locked_", "song_end_t_text_", "step_", "update_pack_", "update_song_", "cutoff_dia_", "song_folder_arrow_", "song_folder_on_")):
        if fn not in ("jacket_locked_generic.jpg", "jacket_locked_lock.png"):
            return True, "non_broadcast_chapter_or_series_prop"
    if rp.startswith("assets/img/") and fn.startswith(("track_", "note_", "hp_bar_", "skill_trigger_")) and fn not in (
        "track.png", "track_dark.png", "track_colorless.png", "track_lane_divider.png", "track_critical_line.png",
        "note.png", "note_dark.png", "note_hold.png", "note_hold_dark.png",
        "hp_bar_grade.png", "hp_bar_hard.png", "hp_bar_easy.png",
        "skill_trigger_bg.png", "skill_trigger_bg_beyond.png", "skill_trigger_bg_hard.png", "skill_trigger_bg_easy.png",
    ):
        return True, "gameplay_skin_or_skill_variant"
    if rp.startswith("assets/particle/") and fn not in ("challenge_white.png", "particle_arc.png", "note_light.png", "note_conflict.png"):
        return True, "particle_extra_variant"
    if fn in ("empty.png", "grey.png", "white-trans.png"):
        return True, "trivial_1x1_utility_pixel"
    if rp.startswith("assets/img/tutorial") and fn not in ("tutorial-backing.png", "tutorial-arrow.png", "tutorial_banner.png"):
        return True, "tutorial_specific_overlay"
    if rp.startswith("assets/layouts/1080/songselect/packselect/") and fn not in (
        "pack-select-backing.png", "pack_cell_top.png", "limited-tag.png", "limited-tag-pressed.png"
    ):
        return True, "packselect_series_variant"
    if rp.startswith("assets/layouts/songselect/tempestissimo/"):
        return True, "tempestissimo_anomaly_song_specific"
    if rp.startswith("assets/layouts/songselect/") and fn.startswith(("song_cell_locked_", "unlock_", "finale-")):
        if fn not in ("unlock_shadow.png", "unlock_bar_top.png", "unlock_checkbox.png"):
            return True, "song_specific_unlock_variant"
    if fn.startswith(("f1.", "f2.", "f3.", "e1.", "e2.", "e3.")):
        return True, "startup_event_title_variant"
    if fn in ("bg_song_adjust.png", "song_adjust_minus.png", "song_adjust_minus-pressed.png", "song_adjust_plus.png", "song_adjust_plus-pressed.png", "wip.png", "diary_sign_sheet.png", "diary_transposed.png", "byd_scenery_map.png", "light-bestowed.png", "terminal-forgotten.png", "terminal-song-obtained.png", "designant_reward_banner.png", "invade-backing.png", "invade-backing-resized.png", "invade-mask-glow-resized.png", "invade-skill.png", "designant_hp_0.png", "designant_hp_1.png", "designant_hp_2.png", "designant_hp_3.png", "designant_hp_4.png", "designant_hp_5.png", "designant_hp_6.png", "designant_hp_glow.png", "doroc-gauge-node.png", "doroc-gauge-outline.png", "hp-insight-backing.png", "hp-insight-hard-cover.png", "hp-insight-hard-lock.png", "hp-insight-hard.png", "hp-insight.png", "hp-konzetsu-hard-cover.png", "hp_bar_limit_cover_nell.png", "story_next.png", "story_zoomin.png", "story_zoomin-pressed.png", "story_zoomout.png", "story_zoomout-pressed.png", "story_bottombar.png", "story_ex_line.png", "story_pack_lock_message.png", "story_unlock_corner.png"):
        return True, "story_or_boss_ui_specific"
    if fn.startswith(("unlocktext_", "reward_")) and fn not in ("reward-stamina.png", "reward_bar.png"):
        return True, "single_player_reward_prop"
    if rp.startswith("assets/layouts/results/coursemode/") and fn.startswith(("prog-slider_", "condition-")):
        return True, "course_mode_specific_progress"
    if rp.startswith("assets/layouts/1080/results/reward/"):
        return True, "single_player_reward_overlay"
    if fn in ("air_input.png", "height_indicator.png", "lane_hit.png", "red_air_line.png", "redline.png"):
        return True, "gameplay_3d_note_lane_stripe"
    if rp.startswith("assets/layouts/download/") and c["total_refs"] == 0:
        return True, "unused_download_sd_variant"
    return False, ""


def route_category(c: dict) -> str:
    rp = c["rel_path"].lower()
    fn = c["file_name"].lower()

    if fn.startswith(("shutter_", "shutter-", "transition-bg")) or "loadtransition" in rp or fn in ("ingame-loadingstrip.png", "ingame-waiting-shadow.png"):
        return "15_transitions"
    if "shape-mask.svg" in fn or fn.startswith(("triangle", "diamond", "divider-", "divider_", "memory_diamond", "search-inner-diamond", "search-mid-diamond", "search-outer-diamond", "t_difficulty_cut", "side-accent", "splash-botshape", "bg-shapes_", "bg_white_line", "extend_choice_line", "card_overlay_diamond")):
        return "11_geometric_elements"
    if fn in ("bg_select_dark.jpg", "bg_select_light.jpg", "main_glass.png", "mainmenu_left.png", "72_techpattern.png", "bg_darken.png", "vignette_ak.png", "back_texture.png"):
        return "12_background_textures"
    if fn.startswith(("bg_glow_", "t_shadow_", "song_end_shadow", "songload_shadow", "pulse_mask", "unlock_shadow")) or fn in ("card_mask.png", "banner-mask.png", "bg-fade.png", "bg_shadow.png", "bottom-shadow.png", "bottom-shadow2.png", "top_white_shadow.png", "pause_background_shadow.png", "pause_background_shadow_multiplayer.png"):
        return "13_masks_and_gradients"
    if fn.startswith(("burst", "jacket_glow", "allsongs_button_glow", "center-glow", "touch_effect", "progress_glow")) or rp.startswith("assets/particle/") or "flare" in fn or "sparkle" in fn or fn.endswith("_glow.png") or "-glow" in fn:
        return "14_lighting_and_particles"
    if "startup/download/" in rp or fn.startswith(("activity_icon", "saving", "lowiro_white", "start_icon", "start_wreath", "download_loadingbar", "bar-")) or fn in ("m1.png", "m2.png", "m3.png", "download.png", "loading.png"):
        return "16_loading"
    if fn.startswith(("difficulty_selector_", "diff-", "diff_", "max-recall-", "tag-difficulty-", "color-diff-", "byd-left", "byd-right", "diff-panel")) or fn in ("difficulty-past.png", "ingame-diff-pst.png"):
        return "04_difficulty"
    if fn.startswith(("top_rank_", "resultcard_", "glow-", "result-leftrail", "position-", "1-position", "pos-above", "winning_backchip", "top-rank-icon", "tag-host-", "tag_hiscore", "tag_pb", "you-tag")) or fn in ("hash.png", "notif_host_icon.png"):
        return "08_ranking"
    if rp.startswith(("assets/img/grade/", "assets/img/clear_type/")) or fn.startswith(("grade", "clear_", "end_mid_", "end_stripe_", "res_banner", "res_scoresection", "result_stats_bg", "results_bg", "rating_up", "rating_down", "rating_keep", "rating_off", "pure-count", "far-count", "lost-count", "gauge-", "dan-banner", "course_complete", "anomaly_unlock", "anomaly_lost", "indicator-")) or fn in ("percentage_back.png", "potentialtext.png", "keeptext.png", "mid_button.png", "mid_button_pressed.png", "results_glows.png", "exp_bar.png", "exp_label.png", "banner-alpha.png", "banner.png", "notecounts.png", "score.png", "score-banner-l.png", "score-banner-s.png"):
        return "07_score_and_results"
    if fn.startswith(("rating_", "personalcard", "roomplayer-basic", "usercell_shape", "card_overlay", "profile-", "edit-", "char_diamond", "char_icon_border", "top-bar-stamina", "fragstack-", "namecard-")) or fn in ("status_bg.png", "ticket.png", "ticket_top_bg.png", "mutual-tag.png", "mutual.png", "friend-bar.png", "friend-backing.png", "icon-date.png", "icon-device.png", "hidden_char_icon.png", "purple_chara_underlay.png", "yellow_chara_underlay.png"):
        return "05_player_information"
    if fn.startswith(("notecount-", "uileft", "track", "note", "arc_", "hit_", "hp_bar_", "ink_", "pause_", "resume_button", "bgshape-pause", "fr-mp-", "pm-mp-", "skill_trigger_")) or rp.startswith("extracted:ingame.plist/"):
        return "06_gameplay_hud"
    if fn.startswith(("song_cell_", "song_score_tab", "song_folder_", "songfilter-", "song_jacket_back_", "button_all_songs", "scorelist_", "song_title_back", "song-backing", "song-container", "song-vote-backing")) or fn in ("random.png", "random-pressed.png", "random-selected.png", "random_banner.png", "sort_button.png", "sort_button_lpressed.png", "sort_button_rpressed.png", "hscenter.png", "unlock_bar_top.png", "unlock_checkbox.png", "jacket_locked_generic.jpg", "jacket_locked_lock.png", "jacket_shadow.png", "locked_jacket.png", "locked_jacket_shine.png", "archive_song_cell_lock.png", "skylabel.png"):
        return "02_song_selection"
    if fn.startswith(("pack", "folder_", "chronicle_", "song_currentpack", "append_")):
        return "03_song_pack"
    if fn.startswith(("top_button", "top_bar_", "cloud_sync", "settings", "new_badge", "title_back", "title_float")) or fn in ("white.png", "tutorial_notification.png", "title-underline.png", "select-title.png"):
        return "01_general_ui"
    if fn.startswith(("dialog", "sidedialog", "backsheet", "banner_bg", "backing", "card-myparty", "card-banner", "card-justplayed", "banner-bg", "banner-selected", "category-container", "download-backing", "failed-backing", "popup-bg-locked", "character-bracket-shadow", "character-background", "search-text-backing", "search-player-banner", "sync_conflict_card", "sync_conflict_minicard", "notification-", "user_back", "overlay-personalcard", "overlay-roomplayer")):
        return "10_frames_and_panels"
    if fn.startswith(("main_", "world_", "event_", "event-", "close", "help_", "view_button", "confirm-button", "cancel-button", "btn-", "lobby-options", "online-btn", "join-btn", "create-sess", "button_", "button-", "arrow", "home", "map_button", "favorite_", "remove.", "playercard-", "personalcard-", "player-overflow", "invite-", "invited-", "invitemenu-", "skip-vote", "cloudsync", "profile", "check-box", "bgm-btn", "scenery-btn", "themes-btn", "title-btn", "close-btn", "hide-", "show-", "back.", "back_pressed")) or fn in ("tick.png", "warning_icon.png", "caution_icon_var1.png", "caution_icon_var2.png", "icon_back.png", "icon_back_pressed.png", "icon_down.png", "icon_plus.png", "online-sync-btn.png", "arr.png", "approach_arrow.png", "right_arrow_mini.png", "small-arrow.png"):
        return "09_buttons_and_icons"
    return "17_miscellaneous"


def rate_candidate(c: dict, cat: str) -> tuple:
    rp = c["rel_path"].lower()
    fn = c["file_name"].lower()
    refs = c["total_refs"]

    # Explicit visual review overrides -> C
    if rp == "assets/layouts/dialog/clear_pure.png":
        return "C", "legacy_clear_pure_dialog_variant"
    if cat == "15_transitions" and fn.startswith(("shutter_l_", "shutter_r_")) and not fn.startswith(("shutter_l_finale", "shutter_r_finale")):
        return "C", "boss_or_character_art_shutter_reference"
    if fn in ("shutter_l_fractureray.png", "shutter_r_fractureray.png", "shutter_l_grievouslady.png", "shutter_r_grievouslady.png"):
        return "C", "boss_or_character_art_shutter_reference"

    # Low-value broadcast clutter demoted directly to C (while keeping core UI sharp)
    if rp.startswith(("assets/img/1080/customize/", "assets/layouts/dialog_v2/", "assets/img/dialog_v2/")):
        return "C", "tier_C_reference_only_customize_or_dialog_v2"
    if rp.startswith("assets/layouts/1080/profileedit/") and fn.startswith("edit-"):
        return "C", "tier_C_reference_only_profile_edit_btn"
    if rp.startswith("assets/layouts/1080/missions/") and not fn.startswith("card-banner"):
        return "C", "tier_C_reference_only_mission_widget"
    if rp.startswith("assets/img/course/1080/dan-banner_") and fn != "dan-banner_01.png":
        return "C", "tier_C_reference_only_numbered_dan_banner"
    if rp.startswith("assets/layouts/mainmenu/network/") and not rp.startswith("assets/layouts/mainmenu/network/1080/"):
        if fn not in ("icon_back.png", "icon_back_pressed.png", "network_dash.png", "user_back.png"):
            return "C", "tier_C_reference_only_sd_network_or_sync"
    if rp.startswith("assets/layouts/songselect/") and fn not in KEEP_LEGACY_SONGSELECT_FILES:
        return "C", "tier_C_reference_only_legacy_songselect"
    if rp.startswith("assets/img/songselect/") and not rp.startswith("assets/img/songselect/1080/") and not rp.startswith("assets/img/songselect/packselect/"):
        if fn not in KEEP_IMG_SONGSELECT_FILES:
            return "C", "tier_C_reference_only_sd_songselect_prop"
    if rp.startswith("assets/img/songselect/packselect/"):
        return "C", "tier_C_reference_only_chronicle_frame"
    if rp.startswith("assets/layouts/1080/bannerselect/") and fn not in ("banner-selected.png", "category-container.png", "backing-shape.png", "banner-mask.png"):
        return "C", "tier_C_reference_only_bannerselect"
    if rp.startswith("assets/layouts/results/coursemode/") and not fn.startswith(("indicator-", "resultcard-", "notecounts", "side-rail")):
        return "C", "tier_C_reference_only_coursemode_prop"
    if rp.startswith("assets/img/results/") and not fn.startswith("result_stats_bg"):
        return "C", "tier_C_reference_only_sd_results"
    if rp.startswith(("assets/img/multiplayer/", "assets/layouts/multiplayer/")) and fn.startswith(("backing-", "create-sess", "join-btn", "field-", "overlay-", "roomcard", "lobby-", "player-overflow", "btn-hide", "btn-roomcode", "btn-show", "icn-", "dl_dark", "download-ready", "maskshape-", "card-justplayed", "drawer-", "character-")):
        return "C", "tier_C_reference_only_multiplayer_lobby_minor"
    if rp.startswith("assets/layouts/1080/multiplayer/") and fn.startswith(("invite-", "invited-", "invitemenu-", "mutual-", "personalcard-right", "playercard-right")):
        return "C", "tier_C_reference_only_multiplayer_invite"
    if rp.startswith("assets/layouts/mainmenu/") and fn.startswith(("arrow_left", "back.", "update_bg", "world_offline", "world_text_offline")):
        return "C", "tier_C_reference_only_mainmenu_minor"
    if cat == "17_miscellaneous" and fn not in KEEP_MISC_FILES:
        return "C", "tier_C_reference_only_miscellaneous"
    if cat == "01_general_ui" and fn in ("settings_grad.png", "settings_stepper.png", "settings_stepper_disabled.png", "settings_stepper_pressed.png", "white.png", "title_float.png", "select-title.png", "title-underline.png"):
        return "C", "tier_C_reference_only_general_minor"
    if cat == "09_buttons_and_icons" and refs == 0 and fn.startswith(("world_", "map_", "home", "arrow", "main_course_diabled")):
        return "C", "tier_C_reference_only_unreferenced_button"

    # Signature S tier
    if fn in EXACT_S_NAMES:
        return "S", ""

    # High-value direct-use A tier
    a_dirs = (
        "assets/layouts/1080/topbar/",
        "assets/layouts/topbar/",
        "assets/layouts/1080/songselect/",
        "assets/img/songselect/1080/",
        "assets/layouts/1080/diffselect/",
        "assets/layouts/1080/results/",
        "assets/layouts/results/",
        "assets/layouts/multiplayer/results/",
        "assets/layouts/multiplayer/ingame/",
        "assets/layouts/multiplayer/voting/",
        "assets/layouts/1080/multiplayer/",
        "assets/layouts/mainmenu/network/1080/",
        "assets/layouts/1080/pause/",
        "assets/layouts/1080/ingame/",
        "assets/layouts/dialog/",
        "assets/layouts/1080/mainmenu/",
        "assets/startup/download/1080/",
        "assets/img/grade/",
        "assets/img/clear_type/",
        "assets/img/ranking/",
        "extracted:ingame.plist/",
    )
    if any(rp.startswith(p) for p in a_dirs):
        if fn.startswith(("main_story", "main_more", "world_")) or fn in ("pause_background_shadow_multiplayer.png", "back.png"):
            return "B", ""
        return "A", ""

    # Clean B tier
    if cat == "12_background_textures" or cat == "15_transitions" or cat == "11_geometric_elements":
        return "B", ""
    if fn in KEEP_MISC_FILES or fn in KEEP_LEGACY_SONGSELECT_FILES or fn in KEEP_IMG_SONGSELECT_FILES:
        return "B", ""
    if refs >= 1 and cat in ("02_song_selection", "03_song_pack", "04_difficulty", "05_player_information", "06_gameplay_hud", "07_score_and_results", "08_ranking", "09_buttons_and_icons", "10_frames_and_panels", "13_masks_and_gradients", "14_lighting_and_particles", "16_loading"):
        if fn.startswith(("end_mid_", "end_stripe_", "hp_bar_", "note", "track", "arc_", "hit_", "skill_trigger_", "song_jacket_back_", "bg_glow_", "songload_shadow", "sidedialog_", "button_", "close", "help_", "icon_back", "namecard-", "usercell_", "pulse_mask", "activity_icon", "saving", "lowiro_white", "start_icon", "start_wreath")):
            return "B", ""
        if rp.startswith(("assets/particle/", "assets/layouts/finale/overview/diff_bar/", "assets/layouts/finale/overview/song_intro/", "assets/layouts/multiplayer/", "assets/layouts/1080/network/")):
            return "B", ""

    return "C", "tier_C_reference_only"


def build_usage_metadata(c: dict, cat: str, rating: str, pinfo: dict, csb_users: list) -> dict:
    fn = c["file_name"]
    rp = c["rel_path"]
    w, h = c["width"], c["height"]
    ext = Path(fn).suffix.upper().lstrip(".")

    lum_tag = "浅色/高亮元素" if pinfo["fg_luminance"] >= 180 else ("深色/暗调元素" if pinfo["fg_luminance"] <= 85 else "中等明度彩色元素")
    shape_hint = "近似正方形徽标/图标" if 0.8 <= (w / max(1, h)) <= 1.25 else ("横向长条/面板" if w > h * 1.4 else ("纵向侧栏/光效条" if h > w * 1.4 else "矩形界面部件"))
    vis_desc = f"{w}×{h} {ext} {shape_hint}，{lum_tag}（前景色均值 {pinfo['dominant_hex']}，{pinfo['alpha_info']}）。"
    if fn == "shape-mask.svg":
        vis_desc = "1115.63×386.38 矢量 SVG 多边形倒角遮罩，填充色 #4C4555，含实测 -61.36° 与 -120.09° 斜切边界（用于 Link Play 对局与选曲背景装饰面板）。"
    elif rp.startswith("extracted:ingame.plist/"):
        vis_desc = f"从 assets/img/ingame.plist + ingame.png 精灵图集提取并修正旋转/偏移后的 {w}×{h} PNG 轨道精灵。"

    scene_map = {
        "01_general_ui": "全局顶部栏 (TopBar) 与主导航界面",
        "02_song_selection": "Song Selection 选曲列表与曲目详情栏",
        "03_song_pack": "Song Pack Selection 曲包卡片与分类隔断",
        "04_difficulty": "Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)",
        "05_player_information": "Player Info / Multiplayer Room 选手名片与潜力值栏",
        "06_gameplay_hud": "Gameplay Scene 游戏内顶部 HUD 与音符判定轨道",
        "07_score_and_results": "Result Screen 单曲与段位结算页面",
        "08_ranking": "Multiplayer Results & Leaderboard 多人联机排名与实时名次",
        "09_buttons_and_icons": "Main Menu / Dialog / Lobby 通用交互按钮与功能图标",
        "10_frames_and_panels": "Dialog / Room / Card 弹窗面板底板与信息容器",
        "11_geometric_elements": "全游戏通用的 45° 菱形、斜角倒角与分割几何体",
        "12_background_textures": "主菜单、选曲、结算界面的背景纹理与毛玻璃底板",
        "13_masks_and_gradients": "界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层",
        "14_lighting_and_particles": "曲绘外发光、按钮激活光效与击打星芒粒子",
        "15_transitions": "场景切换对开门快门 (TransitionShutter) 与全屏过渡条",
        "16_loading": "StartScreen / Download / LoadingOverlay 加载指示与进度条",
        "17_miscellaneous": "默认占位曲绘、网络状态标及杂项状态标签",
    }

    bcast_map = {
        "01_general_ui": "Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)",
        "02_song_selection": "Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态",
        "03_song_pack": "Song Pool 分组标签与淘汰赛阶段分隔柱",
        "04_difficulty": "Pick & Ban / Song Preview / Match Prep 难度徽章与等级条",
        "05_player_information": "Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章",
        "06_gameplay_hud": "Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底",
        "07_score_and_results": "Result Screen / Match Result 单曲结算成绩、评级与 Clear Type",
        "08_ranking": "Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识",
        "09_buttons_and_icons": "导播/裁判端参照控件、选区高亮按钮与状态图标",
        "10_frames_and_panels": "Player Intro / Match Intro / Intermission 信息容器与半透明背板",
        "11_geometric_elements": "全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准",
        "12_background_textures": "Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）",
        "13_masks_and_gradients": "选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层",
        "14_lighting_and_particles": "Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层",
        "15_transitions": "全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)",
        "16_loading": "Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件",
        "17_miscellaneous": "Song Draw 随机曲库盲盒占位图 / 断线状态提示标识",
    }

    if fn.endswith(".svg"):
        usage_mode = "可直接内联 SVG 或 CSS clip-path 参考其精确斜角几何"
        needs_proc = "否 (原生矢量 SVG，可无损缩放)"
    elif w == 1 or h == 1:
        usage_mode = "水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）"
        needs_proc = "可直接使用或转写为等价 CSS gradient"
    elif any(k in fn for k in ("dialogbase", "card", "backsheet", "tab", "backing", "panel")):
        usage_mode = "作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用"
        needs_proc = "建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本"
    else:
        usage_mode = "直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件"
        needs_proc = "否 (可直接调用原图)" if rating in ("S", "A") else "按需裁切/CSS filter 调色或以高清 SVG 重绘"

    if csb_users:
        evd = f"Verified（已被 {len(csb_users)} 个 CSB 布局引用，示例: {csb_users[0]}）"
    elif c["native_referenced"]:
        evd = "Verified（由 libcocos2dcpp.so 原生字符串直接引用）"
    elif rp.startswith("extracted:"):
        evd = "Verified（从 ingame.plist + ingame.png 图集坐标解析还原）"
    else:
        evd = "Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）"

    return {
        "visual_description": vis_desc,
        "original_scene": scene_map[cat],
        "evidence_level": evd,
        "broadcast_usage": bcast_map[cat],
        "usage_mode": usage_mode,
        "needs_processing": needs_proc,
        "license_status": "Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。",
    }


def make_checker(w: int, h: int, cell: int = 10) -> Image.Image:
    ys = np.arange(h)[:, None] // cell
    xs = np.arange(w)[None, :] // cell
    chk = ((xs + ys) % 2) == 0
    arr = np.empty((h, w, 3), dtype=np.uint8)
    arr[chk] = (104, 104, 104)
    arr[~chk] = (132, 132, 132)
    return Image.fromarray(arr, mode="RGB")


def render_curated_sheets(included_entries: list, out_sheets_dir: Path):
    out_sheets_dir.mkdir(parents=True, exist_ok=True)
    font = ImageFont.load_default()
    by_rating = {"S": [], "A": [], "B": []}
    for e in included_entries:
        by_rating[e["rating"]].append(e)

    generated = []
    for r in ("S", "A", "B"):
        items = by_rating[r]
        per_sheet = 36
        cols = 6
        tile_w, tile_h = 300, 320
        box = 216
        header_h = 48
        num_sheets = max(1, math.ceil(len(items) / per_sheet))
        for si in range(num_sheets):
            chunk = items[si * per_sheet : (si + 1) * per_sheet]
            rows = max(1, math.ceil(len(chunk) / cols))
            canvas = Image.new("RGB", (cols * tile_w, header_h + rows * tile_h), (24, 22, 30))
            draw = ImageDraw.Draw(canvas)
            draw.text((14, 14), f"CURATED TIER {r} | Sheet {si+1}/{num_sheets} ({len(chunk)} assets)", fill=(240, 238, 248), font=font)
            for idx, e in enumerate(chunk):
                row_i, col_i = divmod(idx, cols)
                x0, y0 = col_i * tile_w, header_h + row_i * tile_h
                draw.rectangle([x0 + 4, y0 + 4, x0 + tile_w - 4, y0 + tile_h - 4], fill=(35, 32, 44), outline=(74, 68, 92))
                lum = e["fg_luminance"]
                bg_tag = "BG:DK" if lum >= 185 else ("BG:LT" if lum <= 75 else "BG:CK")
                if bg_tag == "BG:DK":
                    bg_tile = Image.new("RGB", (box, box), (24, 24, 34))
                elif bg_tag == "BG:LT":
                    bg_tile = Image.new("RGB", (box, box), (234, 232, 240))
                else:
                    bg_tile = make_checker(box, box, 10)

                f_abs = PACK_DIR / Path(e["zip_rel_path"].replace("/", "\\"))
                if f_abs.suffix.lower() != ".svg":
                    try:
                        with Image.open(f_abs) as im:
                            im.thumbnail((box - 12, box - 12), Image.Resampling.BILINEAR)
                            im_rgba = im.convert("RGBA")
                            pw, ph = im_rgba.size
                            if pw <= 3 or ph <= 3:
                                pw_s = max(pw, 12 if pw <= 3 else pw)
                                ph_s = max(ph, 12 if ph <= 3 else ph)
                                im_rgba = im_rgba.resize((min(box - 12, pw_s), min(box - 12, ph_s)), Image.Resampling.NEAREST)
                                pw, ph = im_rgba.size
                            bg_rgba = bg_tile.convert("RGBA")
                            ox, oy = (box - pw) // 2, (box - ph) // 2
                            bg_rgba.paste(im_rgba, (ox, oy), im_rgba)
                            canvas.paste(bg_rgba.convert("RGB"), (x0 + 42, y0 + 10))
                    except Exception:
                        canvas.paste(bg_tile, (x0 + 42, y0 + 10))
                else:
                    canvas.paste(bg_tile, (x0 + 42, y0 + 10))
                    draw.rectangle([x0 + 62, y0 + 75, x0 + 238, y0 + 150], fill=(76, 69, 85), outline=(255, 255, 255))
                    draw.text((x0 + 95, y0 + 105), "VECTOR SVG", fill=(255, 255, 255), font=font)

                ty = y0 + 232
                draw.text((x0 + 10, ty), f"{e['asset_id']} [{r}] [{bg_tag}] {e['category'][:12]}", fill=(165, 224, 245), font=font)
                draw.text((x0 + 10, ty + 18), f"{e['width']}x{e['height']} {e['file_name'][:32]}", fill=(232, 230, 240), font=font)
                draw.text((x0 + 10, ty + 36), f"{e['dom_hex']} | refs={e['csb_ref_count']}", fill=(175, 170, 190), font=font)
            sname = f"curated_{r}_{si+1:02d}.png"
            canvas.save(out_sheets_dir / sname, "PNG", compress_level=3)
            generated.append(sname)
    return generated


def main():
    cands_data = json.load(open(CANDIDATES_JSON, encoding="utf-8"))
    cands = cands_data["candidates"]
    refs_data = json.load(open(REFS_JSON, encoding="utf-8"))

    asset_to_csb = collections.defaultdict(list)
    for csb_path, assets in refs_data.get("layout_to_assets", {}).items():
        for a in assets:
            asset_to_csb[a].append(csb_path)
    for a in asset_to_csb:
        asset_to_csb[a].sort()

    # Exact SHA-256 duplicate grouping
    dup_groups = collections.defaultdict(list)
    for c in cands:
        if c["exact_dup_group"]:
            dup_groups[c["exact_dup_group"]].append(c)

    dup_loser_reason = {}
    dup_siblings_map = {}
    for gid, grp in dup_groups.items():
        grp_sorted = sorted(
            grp,
            key=lambda x: (
                1 if "/1080/" in x["rel_path"] else 0,
                x["total_refs"],
                1 if x["rel_path"].startswith("assets/layouts/") else 0,
                -len(x["rel_path"]),
                x["rel_path"],
            ),
            reverse=True,
        )
        winner = grp_sorted[0]
        dup_siblings_map[winner["rel_path"]] = [g["rel_path"] for g in grp_sorted[1:]]
        for loser in grp_sorted[1:]:
            dup_loser_reason[loser["rel_path"]] = f"exact_sha256_duplicate_of:{winner['rel_path']}"

    cross_mirrors = find_cross_folder_mirrors(cands)

    prelim = {}
    for c in cands:
        rp = c["rel_path"]
        if rp in dup_loser_reason:
            prelim[rp] = ("Excluded", dup_loser_reason[rp], "")
            continue
        if "/1080/" not in rp and c["res_pair"] and "/1080/" in c["res_pair"]:
            prelim[rp] = ("Excluded", f"superseded_by_1080_variant:{c['res_pair']}", "")
            continue
        if rp in cross_mirrors:
            prelim[rp] = ("Excluded", cross_mirrors[rp], "")
            continue
        excl, reason = should_exclude(c)
        if excl:
            prelim[rp] = ("Excluded", reason, "")
            continue
        cat = route_category(c)
        rate, note = rate_candidate(c, cat)
        prelim[rp] = (rate, note, cat)

    # State Variant Coherence Pass: keep valid state variants of any retained S/A/B stem
    stem_groups = collections.defaultdict(list)
    for c in cands:
        dir_p = "/".join(c["rel_path"].split("/")[:-1])
        stem_groups[(dir_p, c["variant_stem"])].append(c)

    for key, grp in stem_groups.items():
        ratings = [prelim[x["rel_path"]][0] for x in grp]
        best_rank = min((("S", "A", "B", "C", "Excluded").index(r) for r in ratings), default=4)
        if best_rank <= 2:
            best_cat = next((prelim[x["rel_path"]][2] for x in grp if prelim[x["rel_path"]][0] in ("S", "A", "B")), "")
            inherit_rating = "A" if best_rank == 0 else ("S", "A", "B")[best_rank]
            for x in grp:
                rp = x["rel_path"]
                if x["variant_type"] in STATE_VARIANT_TYPES and prelim[rp][0] == "C":
                    prelim[rp] = (inherit_rating, "retained_state_variant", best_cat)

    if PACK_DIR.exists():
        shutil.rmtree(PACK_DIR)
    PACK_DIR.mkdir(parents=True, exist_ok=True)
    for cat in CATEGORIES_17:
        (PACK_DIR / cat).mkdir(parents=True, exist_ok=True)

    included = []
    excluded_rows = []
    rank_order = {"S": 0, "A": 1, "B": 2}
    kept_cands = [c for c in cands if prelim[c["rel_path"]][0] in ("S", "A", "B")]
    kept_cands.sort(key=lambda x: (CATEGORIES_17.index(prelim[x["rel_path"]][2]), rank_order[prelim[x["rel_path"]][0]], x["file_name"].lower(), x["rel_path"]))

    stem_to_ids = collections.defaultdict(list)
    ui_entries_pre = []
    for idx, c in enumerate(kept_cands, start=1):
        ui_id = f"UI-{idx:04d}"
        rp = c["rel_path"]
        rate, note, cat = prelim[rp]
        src_path = resolve_source_file(c)
        if not src_path.exists():
            raise FileNotFoundError(f"Missing source file for {rp}: {src_path}")
        orig_name = Path(rp).name
        dest_rel = f"{cat}/{ui_id}_{orig_name}"
        dest_abs = PACK_DIR / Path(dest_rel.replace("/", "\\"))
        shutil.copy2(src_path, dest_abs)
        copied_sha = compute_sha256(dest_abs)
        src_sha = compute_sha256(src_path)
        assert copied_sha == src_sha, f"SHA mismatch copying {src_path}"

        pinfo = inspect_pixel_details(dest_abs, c)
        csb_users = asset_to_csb.get(rp, [])
        meta = build_usage_metadata(c, cat, rate, pinfo, csb_users)
        dir_p = "/".join(rp.split("/")[:-1])
        stem_to_ids[(dir_p, c["variant_stem"])].append(ui_id)

        ui_entries_pre.append({
            "asset_id": ui_id,
            "cand_id": c["cand_id"],
            "original_filename": orig_name,
            "file_name": orig_name,
            "original_rel_path": rp,
            "zip_rel_path": dest_rel,
            "category": cat,
            "rating": rate,
            "format": Path(orig_name).suffix.upper().lstrip("."),
            "width": c["width"],
            "height": c["height"],
            "resolution": f"{c['width']}x{c['height']}",
            "image_mode": pinfo["mode"],
            "alpha_info": pinfo["alpha_info"],
            "dom_hex": pinfo["dominant_hex"],
            "fg_luminance": pinfo["fg_luminance"],
            "sha256": copied_sha,
            "source_kind": c["source_kind"],
            "variant_type": c["variant_type"],
            "variant_stem": c["variant_stem"],
            "dir_key": dir_p,
            "csb_ref_count": c["csb_ref_count"],
            "csb_layouts": csb_users[:8],
            "native_referenced": c["native_referenced"],
            "duplicate_paths": dup_siblings_map.get(rp, []),
            "visual_description": meta["visual_description"],
            "original_scene": meta["original_scene"],
            "evidence_level": meta["evidence_level"],
            "broadcast_usage": meta["broadcast_usage"],
            "usage_mode": meta["usage_mode"],
            "needs_processing": meta["needs_processing"],
            "license_status": meta["license_status"],
            "processing_note": "Extracted from ingame.plist+ingame.png (rotated/trimmed)" if c["source_kind"] == "extracted_atlas_sprite" else "Direct lossless copy from Arcaea 7.3.1c APK",
        })

    for e in ui_entries_pre:
        siblings = [sid for sid in stem_to_ids[(e["dir_key"], e["variant_stem"])] if sid != e["asset_id"]]
        e["related_assets"] = ", ".join(siblings) if siblings else ("CSB 布局同组协同素材" if e["csb_layouts"] else "独立素材")
        del e["dir_key"]
        del e["variant_stem"]
        included.append(e)

    for c in cands:
        rp = c["rel_path"]
        rate, reason, cat = prelim[rp]
        if rate in ("S", "A", "B"):
            continue
        final_reason = reason if reason else (f"tier_C_reference_only:{cat}" if rate == "C" else "excluded")
        excluded_rows.append({
            "cand_id": c["cand_id"],
            "rel_path": rp,
            "file_name": c["file_name"],
            "classification": rate,
            "width": c["width"],
            "height": c["height"],
            "sha256": c["sha256"],
            "csb_ref_count": c["csb_ref_count"],
            "group": c["group"],
            "reason": final_reason,
        })

    with open(EXCLUDED_CSV, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["cand_id", "rel_path", "file_name", "classification", "width", "height", "sha256", "csb_ref_count", "group", "reason"])
        w.writeheader()
        w.writerows(excluded_rows)

    sheet_files = render_curated_sheets(included, PACK_DIR / "contact-sheets")
    tier_counts = collections.Counter(e["rating"] for e in included)
    cat_counts = collections.Counter(e["category"] for e in included)
    excl_counts = collections.Counter(r["classification"] for r in excluded_rows)

    manifest_obj = {
        "schema_version": "1.0",
        "source_apk_version": "Arcaea 7.3.1c",
        "total_ui_candidates": len(cands),
        "included_count": len(included),
        "excluded_and_tier_c_count": len(excluded_rows),
        "tier_counts": dict(sorted(tier_counts.items())),
        "excluded_breakdown": dict(sorted(excl_counts.items())),
        "category_counts": {k: cat_counts.get(k, 0) for k in CATEGORIES_17},
        "curated_contact_sheets": [f"contact-sheets/{s}" for s in sheet_files],
        "assets": included,
    }

    with open(PACK_DIR / "ASSET_MANIFEST.json", "w", encoding="utf-8") as f:
        json.dump(manifest_obj, f, indent=2, ensure_ascii=False)

    csv_fields = [
        "asset_id", "cand_id", "original_filename", "original_rel_path", "zip_rel_path",
        "category", "rating", "format", "resolution", "image_mode", "alpha_info",
        "dom_hex", "sha256", "variant_type", "csb_ref_count", "original_scene",
        "evidence_level", "broadcast_usage", "usage_mode", "needs_processing",
        "related_assets", "license_status", "processing_note",
    ]
    with open(PACK_DIR / "ASSET_MANIFEST.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=csv_fields)
        w.writeheader()
        for e in included:
            w.writerow({k: e[k] for k in csv_fields})

    cat_md = [
        "# Arcaea 7.3.1c UI Asset Pack 目录清单 (`ASSET_CATALOG.md`)\n",
        f"- **素材包版本**：Arcaea 7.3.1c（受控筛选子集）",
        f"- **候选总数**：{len(cands)}（100% 源自 APK 图集与图标审计池；排除 + C 级保留见 `research/EXCLUDED_ASSETS.csv`）",
        f"- **正式收录总数（S/A/B 级）**：{len(included)}（S={tier_counts['S']}, A={tier_counts['A']}, B={tier_counts['B']}）",
        f"- **C 级参考保留**：{excl_counts.get('C', 0)} | **Excluded（重复/底图/立绘/无关）**：{excl_counts.get('Excluded', 0)}\n",
        "## 目录数量统计\n",
        "| 目录 | 中文说明 | 收录数 |",
        "|---|---|---:|",
    ]
    for cat in CATEGORIES_17:
        cat_md.append(f"| `{cat}/` | {CATEGORY_CN[cat]} | {cat_counts.get(cat, 0)} |")
    cat_md.append("\n---\n")

    current_cat = None
    for e in included:
        if e["category"] != current_cat:
            current_cat = e["category"]
            cat_md.append(f"\n## `{current_cat}/` — {CATEGORY_CN[current_cat]}\n")
        dup_str = f"；兼并重复路径: {', '.join(e['duplicate_paths'])}" if e["duplicate_paths"] else ""
        rel_str = f"{e['related_assets']}{dup_str}"
        cat_md.extend([
            f"### {e['asset_id']} — `{e['original_filename']}` [{e['rating']}级]\n",
            f"- **Asset ID**：`{e['asset_id']}`",
            f"- **原始文件名**：`{e['original_filename']}`",
            f"- **原始相对路径**：`{e['original_rel_path']}`",
            f"- **ZIP 中的相对路径**：`{e['zip_rel_path']}`",
            f"- **素材预览**：![{e['asset_id']}]({e['zip_rel_path']})",
            f"- **图片格式**：{e['format']} (`{e['image_mode']}`, SHA-256 `{e['sha256'][:12]}...`)",
            f"- **分辨率**：{e['resolution']} px",
            f"- **透明通道信息**：{e['alpha_info']}",
            f"- **视觉描述**：{e['visual_description']}",
            f"- **原游戏用途**：{e['original_scene']}（状态变体：`{e['variant_type']}`）",
            f"- **证据等级**：{e['evidence_level']}",
            f"- **推荐直播使用场景**：{e['broadcast_usage']}",
            f"- **推荐使用方式**：{e['usage_mode']}",
            f"- **适用性评级**：`{e['rating']}`",
            f"- **是否需要裁切或二次加工**：{e['needs_processing']}",
            f"- **是否存在其他相关素材**：{rel_str}",
            f"- **版权来源及授权状态**：{e['license_status']}\n",
        ])

    with open(PACK_DIR / "ASSET_CATALOG.md", "w", encoding="utf-8") as f:
        f.write("\n".join(cat_md))

    lic_md = """# 版权来源、素材还原方法与授权边界 (`LICENSE_AND_PROVENANCE.md`)

## 1. 素材版权归属
- 本素材包中全部图像与矢量图形均提取自离线静态资源包 **Arcaea v7.3.1c**（原始根目录 `E:\\我的文件\\arcaea_7.3.1c` 只读归档）。
- 原游戏全部官方美术、UI 图形、Logo、背景纹理及字体设计著作权均归 **lowiro limited**（及其授权曲师/画师/联动版权方）所有。

## 2. 授权与合规边界
- 本整理包及其配套索引仅用于 **离线本地技术分析、视觉研究与内部原型验证**。
- **不得** 未经 lowiro limited 明确书面许可，将任何游戏官方原图、角色/曲绘元素或含商标字样资产直接用于公开商业分发、第三方开源仓库公开发布或公开赛事商业转播物料。
- 对外发布或公开大型赛事直播系统时，建议依据本包配套的 `research/DESIGN_TOKENS.css`、斜切角度规范及 `docs/09-Web-Implementation-Guide.md`，使用 **纯 CSS3 / SVG 几何复刻组件** 与 **OFL 授权字体 (`Exo 2` / `Noto Sans SC`)** 替换未获授权的位图素材。

## 3. 提取与加工说明
- 所有静态 PNG / JPG / SVG 素材均为 **原始二进制无损复制**，与原 APK 源文件保持 100% SHA-256 哈希一致。
- 例外说明：`06_gameplay_hud/` 下源自 `assets/img/ingame.plist + assets/img/ingame.png` 的 3 个音符精灵经图集元数据（旋转 90° 与修剪偏移）精确裁切还原为独立 PNG。
"""
    with open(PACK_DIR / "LICENSE_AND_PROVENANCE.md", "w", encoding="utf-8") as f:
        f.write(lic_md)

    readme_md = f"""# Arcaea 7.3.1c UI Asset Pack

本目录包含经视觉核查、SHA-256 去重及跨目录 `1080` 高清优胜筛选后的 **Arcaea 7.3.1c UI 核心素材包**（S/A/B 三级共 **{len(included)}** 项，全部归入 17 个功能子目录）。

## 文件导航
- [`ASSET_PREVIEW.html`](ASSET_PREVIEW.html)：离线可交互浏览器预览页（支持按分类、评级、用途、文件名、ID 实时搜索筛选与深浅背景切换）
- [`ASSET_CATALOG.md`](ASSET_CATALOG.md)：全部 **{len(included)}** 项素材逐条 17 字段权威说明书
- [`ASSET_MANIFEST.json`](ASSET_MANIFEST.json) / [`ASSET_MANIFEST.csv`](ASSET_MANIFEST.csv)：机器可读清单元数据与 SHA-256 校验值
- [`LICENSE_AND_PROVENANCE.md`](LICENSE_AND_PROVENANCE.md)：著作权归属、提取还原方式与直播授权警示
- [`contact-sheets/`](contact-sheets/)：分等级总览大图（`curated_S_*.png`, `curated_A_*.png`, `curated_B_*.png`）

## 等级分布
- **S 级（核心签名视觉）**：{tier_counts['S']} 项
- **A 级（高清晰度直用组件）**：{tier_counts['A']} 项
- **B 级（可适配/可调色部件）**：{tier_counts['B']} 项
- **未纳入但完整索引的 C 级 / Excluded**：{len(excluded_rows)} 项（见 `research/EXCLUDED_ASSETS.csv`）
"""
    with open(PACK_DIR / "README.md", "w", encoding="utf-8") as f:
        f.write(readme_md)

    cards_data = [
        {
            "id": e["asset_id"],
            "name": e["original_filename"],
            "orig": e["original_rel_path"],
            "path": e["zip_rel_path"],
            "cat": e["category"],
            "rating": e["rating"],
            "res": e["resolution"],
            "scene": e["original_scene"],
            "bcast": e["broadcast_usage"],
            "evd": e["evidence_level"],
            "hex": e["dom_hex"],
            "lum": e["fg_luminance"],
        }
        for e in included
    ]
    cards_json_str = json.dumps(cards_data, ensure_ascii=False)
    cats_options = "\n".join(f'<option value="{c}">{c} ({cat_counts.get(c, 0)})</option>' for c in CATEGORIES_17)
    preview_html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>Arcaea 7.3.1c UI Asset Pack - Offline Preview</title>
<style>
  :root {{
    --bg: #16111e; --card: #221c2e; --border: #463c55; --text: #eee7ef;
    --muted: #b0a4bf; --accent: #30b5df; --s-badge: #c09b3b; --a-badge: #7547a1; --b-badge: #50a0a0;
  }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }}
  header {{ position: sticky; top: 0; z-index: 20; background: rgba(22,17,30,0.95); border-bottom: 1px solid var(--border); padding: 14px 20px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }}
  h1 {{ margin: 0; font-size: 18px; letter-spacing: 0.5px; }}
  .controls {{ display: flex; flex-wrap: wrap; gap: 8px; flex: 1; align-items: center; }}
  input, select, button {{ background: #2d253d; color: var(--text); border: 1px solid var(--border); padding: 6px 10px; font-size: 13px; border-radius: 3px; }}
  input {{ min-width: 240px; flex: 1; }}
  button {{ cursor: pointer; }}
  button.active {{ background: var(--accent); color: #12101a; border-color: var(--accent); font-weight: 700; }}
  #stats {{ font-size: 13px; color: var(--muted); }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; padding: 18px 20px; }}
  .card {{ background: var(--card); border: 1px solid var(--border); padding: 10px; display: flex; flex-direction: column; gap: 6px; }}
  .thumb {{ height: 156px; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid #352d44; position: relative; }}
  .bg-checker {{ background-image: linear-gradient(45deg,#666 25%,transparent 25%),linear-gradient(-45deg,#666 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#666 75%),linear-gradient(-45deg,transparent 75%,#666 75%); background-size: 16px 16px; background-position: 0 0,0 8px,8px -8px,-8px 0; background-color: #848484; }}
  .bg-dark {{ background: #14101a; }}
  .bg-light {{ background: #e8e2ef; }}
  .thumb img {{ max-width: 92%; max-height: 92%; object-fit: contain; }}
  .row {{ display: flex; justify-content: space-between; align-items: center; font-size: 12px; gap: 6px; }}
  .id {{ font-weight: 700; color: #9adbf0; font-family: monospace; }}
  .badge {{ padding: 2px 7px; font-weight: 700; font-size: 11px; color: #fff; border-radius: 2px; }}
  .badge-S {{ background: var(--s-badge); }} .badge-A {{ background: var(--a-badge); }} .badge-B {{ background: var(--b-badge); }}
  .fname {{ font-size: 13px; font-weight: 600; word-break: break-all; }}
  .meta {{ font-size: 11px; color: var(--muted); line-height: 1.4; }}
</style>
</head>
<body>
<header>
  <h1>Arcaea 7.3.1c UI Asset Pack Preview</h1>
  <div class="controls">
    <input id="q" type="text" placeholder="搜索 ID (UI-0001) / 文件名 / 场景 / 直播用途...">
    <select id="cat"><option value="">全部目录 (17)</option>{cats_options}</select>
    <select id="rat">
      <option value="">全部评级 (S/A/B)</option>
      <option value="S">S 级 ({tier_counts['S']})</option>
      <option value="A">A 级 ({tier_counts['A']})</option>
      <option value="B">B 级 ({tier_counts['B']})</option>
    </select>
    <button data-bg="auto" class="active">智能底色</button>
    <button data-bg="checker">棋盘格</button>
    <button data-bg="dark">纯黑</button>
    <button data-bg="light">纯白</button>
  </div>
  <div id="stats"></div>
</header>
<main class="grid" id="grid"></main>
<script>
const ASSETS = {cards_json_str};
let bgMode = 'auto';
const grid = document.getElementById('grid');
const stats = document.getElementById('stats');
const qEl = document.getElementById('q');
const catEl = document.getElementById('cat');
const ratEl = document.getElementById('rat');

function esc(s) {{ return String(s).replace(/[&<>"]/g, c => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c])); }}

function render() {{
  const q = qEl.value.trim().toLowerCase();
  const c = catEl.value;
  const r = ratEl.value;
  const list = ASSETS.filter(a => {{
    if (c && a.cat !== c) return false;
    if (r && a.rating !== r) return false;
    if (q) {{
      const hay = (a.id + ' ' + a.name + ' ' + a.orig + ' ' + a.scene + ' ' + a.bcast + ' ' + a.cat).toLowerCase();
      if (!hay.includes(q)) return false;
    }}
    return true;
  }});
  stats.textContent = `显示 ${{list.length}} / ${{ASSETS.length}} 项`;
  const frag = document.createDocumentFragment();
  for (const a of list) {{
    const card = document.createElement('div');
    card.className = 'card';
    const clsBg = bgMode === 'auto'
      ? (a.lum >= 185 ? 'bg-dark' : (a.lum <= 75 ? 'bg-light' : 'bg-checker'))
      : 'bg-' + bgMode;
    card.innerHTML = `
      <div class="row"><span class="id">${{esc(a.id)}}</span><span class="badge badge-${{esc(a.rating)}}">${{esc(a.rating)}} 级</span></div>
      <div class="thumb ${{clsBg}}"><img src="${{esc(a.path)}}" loading="lazy" alt="${{esc(a.id)}}"></div>
      <div class="fname">${{esc(a.name)}}</div>
      <div class="meta">目录: ${{esc(a.cat)}} | 尺寸: ${{esc(a.res)}} | 主色: ${{esc(a.hex)}}<br>直播场景: ${{esc(a.bcast)}}</div>
    `;
    frag.appendChild(card);
  }}
  grid.innerHTML = '';
  grid.appendChild(frag);
}}
[qEl, catEl, ratEl].forEach(el => el.addEventListener('input', render));
document.querySelectorAll('button[data-bg]').forEach(btn => {{
  btn.addEventListener('click', () => {{
    document.querySelectorAll('button[data-bg]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    bgMode = btn.dataset.bg;
    render();
  }});
}});
render();
</script>
</body>
</html>
"""
    with open(PACK_DIR / "ASSET_PREVIEW.html", "w", encoding="utf-8") as f:
        f.write(preview_html)

    assert len(included) + len(excluded_rows) == len(cands), f"Mismatch: {len(included)}+{len(excluded_rows)} != {len(cands)}"
    print("=== CURATION SUMMARY ===")
    print(f"Total candidates : {len(cands)}")
    print(f"Included S/A/B   : {len(included)}  ({dict(sorted(tier_counts.items()))})")
    print(f"C (reference)    : {excl_counts.get('C', 0)}")
    print(f"Excluded         : {excl_counts.get('Excluded', 0)}")
    print("Per-category counts:")
    for cat in CATEGORIES_17:
        print(f"  {cat:28s}: {cat_counts.get(cat, 0)}")
    print("Contact sheets generated:", sheet_files)


if __name__ == "__main__":
    main()
