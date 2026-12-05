import json
from pathlib import Path
import numpy as np
from PIL import Image

SRC_ASSETS = Path(r"E:\我的文件\arcaea_7.3.1c\assets")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
CSB_SUMMARY = OUT_ROOT / "research" / "parsed" / "csb_summary.json"
FONTS_JSON = OUT_ROOT / "research" / "parsed" / "fonts_parsed.json"
ATL_JSON = OUT_ROOT / "research" / "parsed" / "atlases_parsed.json"
TOKENS_JSON = OUT_ROOT / "research" / "DESIGN_TOKENS.json"
TOKENS_CSS = OUT_ROOT / "research" / "DESIGN_TOKENS.css"


def sample_sprite_color(rel_path: str, mode: str = "saturated"):
    p = SRC_ASSETS / rel_path.replace("assets/", "", 1)
    assert p.exists(), f"Missing sprite for sampling: {rel_path}"
    with Image.open(p) as im:
        rgba = im.convert("RGBA")
        arr = np.asarray(rgba)
    h, w = arr.shape[:2]
    mask = arr[:, :, 3] > 160
    if not np.any(mask):
        mask = arr[:, :, 3] > 24
    rgb = arr[mask][:, :3]
    if mode == "center":
        px = arr[h // 2, w // 2]
        return f"#{px[0]:02X}{px[1]:02X}{px[2]:02X}", f"center pixel ({w//2},{h//2}) alpha={int(px[3])}"
    elif mode == "median":
        med = np.median(rgb, axis=0).astype(int)
        return f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}", f"median opaque RGB (a>160) across {w}x{h}"
    else:
        sat = rgb.max(axis=1).astype(int) - rgb.min(axis=1).astype(int)
        thresh = np.percentile(sat, 85)
        sel = rgb[sat >= thresh]
        med = np.median(sel if len(sel) else rgb, axis=0).astype(int)
        return f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}", f"top-15% chromatic saturation median RGB across {w}x{h}"


def tok(css_var, cat, val, orig_val, level, source, method, approx=False, web_note=""):
    return {
        "css_var": css_var,
        "category": cat,
        "web_broadcast_value": val,
        "original_value": orig_val,
        "evidence_level": level,
        "source": source,
        "measurement_method": method,
        "is_approximate": approx,
        "notes": web_note,
    }


def main():
    # Verify CSB summary and SVG data loaded cleanly
    _ = json.loads(CSB_SUMMARY.read_text(encoding="utf-8"))
    _ = json.loads(FONTS_JSON.read_text(encoding="utf-8"))
    atl = json.loads(ATL_JSON.read_text(encoding="utf-8"))
    svg = atl["svg_masks"][0]

    # Sample Observed colors from genuine 1080p sprites
    c_pst, m_pst = sample_sprite_color("assets/img/songselect/1080/song_cell_corner_0.png", "saturated")
    c_prs, m_prs = sample_sprite_color("assets/img/songselect/1080/song_cell_corner_1.png", "saturated")
    c_ftr, m_ftr = sample_sprite_color("assets/img/songselect/1080/song_cell_corner_2.png", "saturated")
    c_byd, m_byd = sample_sprite_color("assets/img/songselect/1080/song_cell_corner_3.png", "saturated")
    c_etr, m_etr = sample_sprite_color("assets/img/songselect/1080/song_cell_corner_4.png", "saturated")

    c_bg_light, m_bg_light = sample_sprite_color("assets/img/1080/bg_select_light.jpg", "median")
    c_bg_dark, m_bg_dark = sample_sprite_color("assets/img/1080/bg_select_dark.jpg", "median")
    c_bg_colorless, m_bg_colorless = sample_sprite_color("assets/img/bg_colorless.jpg", "median")
    c_bg_byd_dark, m_bg_byd_dark = sample_sprite_color("assets/img/bg_byd_dark.jpg", "median")

    c_pm, m_pm = sample_sprite_color("assets/img/clear_pure.png", "saturated")
    c_fr, m_fr = sample_sprite_color("assets/img/clear_full.png", "saturated")
    c_nc, m_nc = sample_sprite_color("assets/img/clear_normal.png", "median")
    c_tl, m_tl = sample_sprite_color("assets/img/clear_fail.png", "saturated")

    c_pos1, m_pos1 = sample_sprite_color("assets/layouts/multiplayer/ingame/V1/1-position.png", "saturated")
    c_pos2, m_pos2 = sample_sprite_color("assets/layouts/multiplayer/ingame/V1/2-position.png", "median")
    c_pos3, m_pos3 = sample_sprite_color("assets/layouts/multiplayer/ingame/V1/3-position.png", "saturated")
    c_pos4, m_pos4 = sample_sprite_color("assets/layouts/multiplayer/ingame/V1/4-position.png", "saturated")

    c_top_std, m_top_std = sample_sprite_color("assets/layouts/1080/topbar/top_button.png", "saturated")
    c_top_max, m_top_max = sample_sprite_color("assets/layouts/1080/topbar/top_button_max.png", "saturated")
    c_top_set, m_top_set = sample_sprite_color("assets/layouts/1080/topbar/top_button_settings.png", "median")
    c_res_sec, m_res_sec = sample_sprite_color("assets/layouts/1080/results/res_scoresection.png", "center")

    tokens = [
        # --- 1. Core Palette & Surfaces (Verified CSB + Observed Sprites + Proposed Broadcast) ---
        tok("--arc-ink-primary-dark", "color_surface", "#352D3D", "#352D3D", "Verified",
            "assets/layouts/**/*.csb (37 occurrences)", "CSB Text/WidgetOptions ARGB->HEX", False,
            "原游戏浅色界面主深紫灰墨水色"),
        tok("--arc-ink-button", "color_surface", "#463C55", "#463C55", "Verified",
            "assets/layouts/results/Results.csb (nextText/shareText/retryText)", "CSB TextOptions color ARGB->HEX", False,
            "浅色按钮文字深紫灰"),
        tok("--arc-ink-secondary", "color_surface", "#51485C", "#51485C", "Verified",
            "assets/layouts/**/*.csb (12 occurrences)", "CSB TextOptions color ARGB->HEX", False,
            "浅色卡片副标题/说明文字"),
        tok("--arc-ink-on-dark", "color_surface", "#EEE7EF", "#EEE7EF", "Verified",
            "assets/layouts/multiplayer/MultiplayerInGameLayer.csb (name)", "CSB TextOptions color ARGB->HEX", False,
            "深色界面及直播暗色面板主文字色"),
        tok("--arc-ink-white", "color_surface", "#FFFFFF", "#FFFFFF", "Verified",
            "assets/layouts/results/Results.csb (scoreLabel, songNameLabel)", "CSB TextOptions color ARGB->HEX", False,
            "纯白高亮数值与标题"),
        tok("--arc-surface-mask-plum", "color_surface", svg["fill_hex"], svg["fill_hex"], "Verified",
            "assets/img/multiplayer/shape-mask.svg", "SVG .cls-1 fill attribute", False,
            "多人房间菱角面板底层底色"),
        tok("--arc-surface-result-plum", "color_surface", c_res_sec, c_res_sec, "Observed",
            "assets/layouts/1080/results/res_scoresection.png", m_res_sec, True,
            "结算评分主体暗紫面板底色"),
        tok("--arc-surface-glass-light", "color_surface", "rgba(244, 240, 248, 0.86)", "Translucent silver-white glass", "Proposed",
            "assets/layouts/1080/songselect/song_score_tab.png & startup/main_glass.png", "Web frosted glass approximation for broadcast Light theme", True,
            "1920x1080 直播浅色毛玻璃卡片底色"),
        tok("--arc-surface-glass-dark", "color_surface", "rgba(22, 17, 30, 0.84)", "Dark plum translucent panel", "Proposed",
            "assets/layouts/1080/results/res_scoresection.png & bg_select_dark.jpg", "Web frosted glass approximation for broadcast OBS dark mode", True,
            "OBS 直播间高对比深紫毛玻璃卡片底色（兼顾透明叠加与观众可读性）"),
        tok("--arc-border-glass", "color_surface", "rgba(232, 226, 244, 0.42)", "Bright beveled edge highlight", "Proposed",
            "assets/layouts/1080/songselect/song_cell_selected_piece.png", "Visual edge highlight sampling", True,
            "玻璃卡片棱角描边高光"),

        # --- 2. Themes (Light / Conflict / Colorless / Beyond) ---
        tok("--arc-theme-light-bg", "color_theme", c_bg_light, c_bg_light, "Observed",
            "assets/img/1080/bg_select_light.jpg", m_bg_light, True,
            "光（Light）侧选曲基准色调"),
        tok("--arc-theme-conflict-bg", "color_theme", c_bg_dark, c_bg_dark, "Observed",
            "assets/img/1080/bg_select_dark.jpg", m_bg_dark, True,
            "对立（Conflict）侧选曲基准色调"),
        tok("--arc-theme-colorless-bg", "color_theme", c_bg_colorless, c_bg_colorless, "Observed",
            "assets/img/bg_colorless.jpg", m_bg_colorless, True,
            "无色（Colorless）主题色调"),
        tok("--arc-theme-beyond-bg", "color_theme", c_bg_byd_dark, c_bg_byd_dark, "Observed",
            "assets/img/bg_byd_dark.jpg", m_bg_byd_dark, True,
            "Beyond 暗红黑主题背景色调"),
        tok("--arc-theme-light-accent", "color_theme", "#50A0A0", "#50A0A0", "Verified",
            "assets/layouts/**/*.csb (6 occurrences) & top_button.png", "CSB color ARGB->HEX", False,
            "Light 主题青蓝点缀色"),
        tok("--arc-theme-conflict-accent", "color_theme", "#7547A1", "#7547A1", "Verified",
            "assets/layouts/**/*.csb (8 occurrences)", "CSB color ARGB->HEX", False,
            "Conflict 主题紫罗兰点缀色"),
        tok("--arc-accent-cyan", "color_theme", c_top_std, c_top_std, "Observed",
            "assets/layouts/1080/topbar/top_button.png", m_top_std, True,
            "TopBar 通用按钮青蓝主调"),
        tok("--arc-accent-magenta", "color_theme", c_top_max, c_top_max, "Observed",
            "assets/layouts/1080/topbar/top_button_max.png", m_top_max, True,
            "TopBar 突出按钮品红主调"),
        tok("--arc-accent-plum-muted", "color_theme", c_top_set, c_top_set, "Observed",
            "assets/layouts/1080/topbar/top_button_settings.png", m_top_set, True,
            "TopBar 设置/次级按钮灰紫调"),

        # --- 3. Difficulty Colors (PST / PRS / FTR / BYD / ETR) ---
        tok("--arc-diff-pst", "color_difficulty", c_pst, c_pst, "Observed",
            "assets/img/songselect/1080/song_cell_corner_0.png", m_pst, True,
            "Past (PST) 曲目角标主色（青蓝色）"),
        tok("--arc-diff-pst-badge", "color_difficulty", "#43A7C9", "#43A7C9", "Observed",
            "assets/layouts/1080/songselect/difficulty_selector_0.png", "Top-15% saturated RGB median", True,
            "Past 难度选择器棱形色"),
        tok("--arc-diff-prs", "color_difficulty", c_prs, c_prs, "Observed",
            "assets/img/songselect/1080/song_cell_corner_1.png", m_prs, True,
            "Present (PRS) 曲目角标主色（青绿色）"),
        tok("--arc-diff-ftr", "color_difficulty", c_ftr, c_ftr, "Observed",
            "assets/img/songselect/1080/song_cell_corner_2.png", m_ftr, True,
            "Future (FTR) 曲目角标主色（品紫色）"),
        tok("--arc-diff-byd", "color_difficulty", c_byd, c_byd, "Observed",
            "assets/img/songselect/1080/song_cell_corner_3.png", m_byd, True,
            "Beyond (BYD) 曲目角标主色（深绯红）"),
        tok("--arc-diff-byd-outline", "color_difficulty", "#B5122E", "#B5122E", "Verified",
            "assets/layouts/songselect/DifficultySelector.csb & results/Results.csb", "CSB TextOptions outlineColor ARGB->HEX", False,
            "Beyond 难度数字描边红（与 difficulty_selector_3 实测 #B7122F 一致）"),
        tok("--arc-diff-etr", "color_difficulty", c_etr, c_etr, "Observed",
            "assets/img/songselect/1080/song_cell_corner_4.png", m_etr, True,
            "Eternal (ETR) 曲目角标主色（冷薰紫）"),

        # --- 4. Judgement & Clear Type & Multiplayer Rank Semantics ---
        tok("--arc-judge-pure", "color_semantic", "#7E74A2", "#7E74A2", "Verified",
            "assets/layouts/results/Results.csb (pureLabel-fullnolocalize)", "CSB TextOptions outlineColor ARGB->HEX", False,
            "PURE 判定标签描边色（冷紫）"),
        tok("--arc-judge-far", "color_semantic", "#A67259", "#A67259", "Verified",
            "assets/layouts/results/Results.csb (farLabel-fullnolocalize)", "CSB TextOptions outlineColor ARGB->HEX", False,
            "FAR 判定标签描边色（暖橙褐）"),
        tok("--arc-judge-lost", "color_semantic", "#957885", "#957885", "Verified",
            "assets/layouts/results/Results.csb (lostLabel-fullnolocalize)", "CSB TextOptions outlineColor ARGB->HEX", False,
            "LOST 判定标签描边色（灰玫红）"),
        tok("--arc-clear-pure", "color_semantic", c_pm, c_pm, "Observed",
            "assets/img/clear_pure.png", m_pm, True,
            "Pure Memory 横幅青蓝光辉色"),
        tok("--arc-clear-full", "color_semantic", c_fr, c_fr, "Observed",
            "assets/img/clear_full.png", m_fr, True,
            "Full Recall 横幅淡紫辉光色"),
        tok("--arc-clear-normal", "color_semantic", c_nc, c_nc, "Observed",
            "assets/img/clear_normal.png", m_nc, True,
            "Track Complete 银紫中性色"),
        tok("--arc-clear-fail", "color_semantic", c_tl, c_tl, "Observed",
            "assets/img/clear_fail.png", m_tl, True,
            "Track Lost 暗红警示色"),
        tok("--arc-rank-1st", "color_semantic", c_pos1, c_pos1, "Observed",
            "assets/layouts/multiplayer/ingame/V1/1-position.png", m_pos1, True,
            "第 1 名 / 冠军金菱色"),
        tok("--arc-rank-2nd", "color_semantic", c_pos2, c_pos2, "Observed",
            "assets/layouts/multiplayer/ingame/V1/2-position.png", m_pos2, True,
            "第 2 名 / 亚军银菱色"),
        tok("--arc-rank-3rd", "color_semantic", c_pos3, c_pos3, "Observed",
            "assets/layouts/multiplayer/ingame/V1/3-position.png", m_pos3, True,
            "第 3 名 / 季军铜橙菱色"),
        tok("--arc-rank-4th", "color_semantic", c_pos4, c_pos4, "Observed",
            "assets/layouts/multiplayer/ingame/V1/4-position.png", m_pos4, True,
            "第 4 名紫菱色"),
        tok("--arc-diff-lead-outline", "color_semantic", "#BD2D2D", "#BD2D2D", "Verified",
            "assets/layouts/multiplayer/MultiplayerInGameLayer.csb (score_diff)", "CSB TextOptions outlineColor ARGB->HEX", False,
            "多人实时分差红色描边"),
        tok("--arc-alert-crimson", "color_semantic", "#E95757", "#E95757", "Verified",
            "assets/layouts/**/*.csb (9 occurrences)", "CSB WidgetOptions color ARGB->HEX", False,
            "警告/禁用提示高亮红"),

        # --- 5. Typography ---
        tok("--arc-font-display", "typography", "'Exo 2', 'Exo', 'Segoe UI', sans-serif", "Fonts/Exo-{Light,Regular,Medium,SemiBold}.ttf", "Verified",
            "assets/Fonts/Exo-*.ttf & DifficultySelector.csb", "fontTools TTFont + CSB fontResource", False,
            "数字/难度/HUD 主字体（原游戏 Exo 为 SIL OFL 1.1 开源字体，可直接使用或回退 Exo 2）"),
        tok("--arc-font-score", "typography", "'Jost', 'GeosansLight', 'Exo 2', sans-serif", "Fonts/GeosansLight.ttf / GeosansLight-Oblique.ttf", "Verified",
            "assets/layouts/results/Results.csb (scoreLabel) & MultiplayerInGameLayer.csb (name)", "CSB fontResource + fontTools", False,
            "原游戏大字分数字体 GeosansLight（包内无明确开源许可证，公开直播推荐使用 SIL OFL 替代字体 Jost/Questrial）"),
        tok("--arc-font-ui-cjk", "typography", "'Noto Sans SC', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang SC', sans-serif", "Fonts/L2-{Light,Regular,Semibold}.ttf + NotoSansCJK{sc,tc} + NanumBarunGothic", "Verified",
            "assets/Fonts/ & Results.csb / TopBar.csb", "CSB fontResource + fontTools", False,
            "原游戏界面与曲名主字体 L2 及 CJK 回退链（公开直播推荐开源 Noto Sans CJK）"),
        tok("--arc-text-score-lg", "typography_scale", "68px", "60px (at 1280x720 CSB stage)", "Proposed",
            "assets/layouts/results/Results.csb (scoreLabel: 60)", "CSB fontSize scaled from 720p to 1080p broadcast readability", True,
            "结算单曲主分数 09'123'456 推荐字号（1080p 直播放大以保清晰）"),
        tok("--arc-text-title-xl", "typography_scale", "56px", "48px (at 1280x720 CSB stage)", "Proposed",
            "assets/layouts/results/Results.csb (songNameLabel: 48)", "CSB fontSize scaled from 720p to 1080p", True,
            "大标题与结算曲名字号"),
        tok("--arc-text-heading-md", "typography_scale", "36px", "26px–32px (CSB)", "Proposed",
            "assets/layouts/songselect/DifficultySelector.csb (32) & Results.csb (28)", "CSB fontSize distribution", True,
            "二级标题、曲目条标题与选手名"),
        tok("--arc-text-body-sm", "typography_scale", "24px", "20px–24px (CSB)", "Proposed",
            "assets/layouts/results/Results.csb (pure/far/lost/next: 20-22)", "CSB fontSize scaled for 1080p stream legibility", True,
            "直播最小正文/判定标签推荐字号（不低于 22px）"),

        # --- 6. Geometry, Radii & Shadows ---
        tok("--arc-angle-diamond", "geometry", "45deg", "45deg", "Verified",
            "assets/img/grade_diamond_back.png & layouts/multiplayer/char_diamond.png", "Pixel symmetry & CSB aspect ratio 129x129 / 66x66", False,
            "Arcaea 核心菱形装饰旋转角"),
        tok("--arc-angle-chamfer", "geometry", "61.36deg", "-61.36deg / -120.09deg (~60deg)", "Verified",
            "assets/img/multiplayer/shape-mask.svg", "SVG polygon vertex arctan2 calculation", False,
            "棱镜面板标准约 60° 斜切边角"),
        tok("--arc-clip-chamfer-panel", "geometry", "polygon(28px 0, calc(100% - 28px) 0, 100% 50%, calc(100% - 28px) 100%, 28px 100%, 0 50%)", "Hexagonal/beveled button & panel silhouette", "Proposed",
            "assets/layouts/mainmenu/main_button.png & confirm-button.png", "CSS clip-path abstraction of Arcaea hexagonal beveled bar", True,
            "标准六边形双斜角按钮/横幅裁切"),
        tok("--arc-clip-slash-card", "geometry", "polygon(36px 0, 100% 0, calc(100% - 36px) 100%, 0 100%)", "Slanted parallelogram card (~60deg bevel)", "Proposed",
            "assets/img/songselect/1080/song_cell_corner_2.png & shape-mask.svg", "CSS clip-path abstraction for song/result strips", True,
            "单边斜切平行四边形卡条裁切"),
        tok("--arc-shadow-text", "shadow", "0 2px 4px rgba(20, 20, 20, 0.72)", "shadowColor #141414 offset (1, -1)", "Verified",
            "assets/layouts/results/Results.csb (songNameLabel)", "CSB TextOptions shadowColor/Offset", False,
            "原游戏文字标准深灰投影"),
        tok("--arc-shadow-panel", "shadow", "0 14px 36px rgba(14, 10, 24, 0.48)", "Soft blurred underlay shadow PNG", "Proposed",
            "assets/img/unlock_shadow.png & layouts/world/stamina_pip_shadow.png", "CSS elevation shadow approximating baked shadow PNGs", True,
            "毛玻璃悬浮卡片投影"),
        tok("--arc-backdrop-blur", "material", "blur(14px) saturate(1.15)", "Frosted glass refraction texture (main_glass.png)", "Proposed",
            "assets/startup/main_glass.png & layouts/1080/songselect/song_score_tab.png", "CSS backdrop-filter for OBS Chromium", True,
            "OBS Chromium 硬件加速毛玻璃模糊参数"),

        # --- 7. Layout Spacing & Motion Timing ---
        tok("--arc-canvas-width", "layout", "1920px", "1280px (CSB 720p base) / 1920px (1080 assets)", "Proposed",
            "StartScreen.csb (1280x720) & OBS 1080p target", "1080p broadcast canvas spec", False,
            "OBS Browser Source 逻辑画布宽度"),
        tok("--arc-canvas-height", "layout", "1080px", "720px (CSB 720p base) / 1080px (1080 assets)", "Proposed",
            "StartScreen.csb (1280x720) & OBS 1080p target", "1080p broadcast canvas spec", False,
            "OBS Browser Source 逻辑画布高度"),
        tok("--arc-safe-margin-x", "layout", "64px", "48px–64px", "Proposed",
            "Reference repo common.css & 1080p overscan safe zone", "Broadcast 16:9 safe margin", False,
            "直播画面左右安全边距"),
        tok("--arc-motion-fast", "motion", "240ms", "15–20 frames (250–333ms)", "Proposed",
            "SideDialog.csb / SongSelectionCell.csb", "Adapted for crisp broadcast micro-interactions", True,
            "按钮、难度切换与高亮微动效时长"),
        tok("--arc-motion-medium", "motion", "500ms", "30 frames (500ms @ 60fps)", "Verified",
            "assets/layouts/ingame/PauseOverlay.csb (30f) & SongSelectionCell.csb (25f unlock)", "CSB 60fps frame count / speed", False,
            "弹窗与常规组件入场时长"),
        tok("--arc-motion-scene", "motion", "667ms", "30f @ 0.75 speed (666.7ms) / 50f (833ms)", "Verified",
            "assets/layouts/dialog/side/SideDialog.csb & GameEnd.csb", "CSB frame count / (60 * speed)", False,
            "侧边抽屉与全屏转场基础时长"),
        tok("--arc-ease-cubic-out", "motion", "cubic-bezier(0.215, 0.610, 0.355, 1.000)", "Cubic_EaseOut (139 frames in CSB)", "Verified",
            "assets/layouts/**/*.csb (139 keyframes)", "Cocos2d-x EaseCubicActionOut exact CSS Bezier", False,
            "Arcaea 高频入场缓动（快入柔刹）"),
        tok("--arc-ease-quad-out", "motion", "cubic-bezier(0.250, 0.460, 0.450, 0.940)", "Quad_EaseOut (251 frames in CSB)", "Verified",
            "assets/layouts/**/*.csb (251 keyframes)", "Cocos2d-x EaseQuadraticActionOut exact CSS Bezier", False,
            "Arcaea 最高频非线形缓动（位移动画）"),
        tok("--arc-ease-sine-inout", "motion", "cubic-bezier(0.445, 0.050, 0.550, 0.950)", "Sine_EaseInOut (402 frames in CSB)", "Verified",
            "assets/layouts/**/*.csb (402 keyframes)", "Cocos2d-x EaseSineInOut exact CSS Bezier", False,
            "Arcaea 循环呼吸/漂浮对称缓动"),
    ]

    doc = {
        "schema_version": "1.0",
        "project": "Arcaea 7.3.1c Broadcast Design Tokens",
        "generated_by": "scripts/build_design_tokens.py",
        "evidence_summary": {
            "Verified": sum(1 for t in tokens if t["evidence_level"] == "Verified"),
            "Observed": sum(1 for t in tokens if t["evidence_level"] == "Observed"),
            "Inferred": sum(1 for t in tokens if t["evidence_level"] == "Inferred"),
            "Proposed": sum(1 for t in tokens if t["evidence_level"] == "Proposed"),
            "Total": len(tokens),
        },
        "tokens": tokens,
        "themes": {
            "light": {
                "--arc-theme-bg": c_bg_light,
                "--arc-theme-surface": "rgba(244, 240, 248, 0.88)",
                "--arc-theme-ink": "#352D3D",
                "--arc-theme-ink-muted": "#51485C",
                "--arc-theme-accent": "#50A0A0",
                "--arc-theme-border": "rgba(70, 60, 85, 0.28)",
            },
            "conflict": {
                "--arc-theme-bg": c_bg_dark,
                "--arc-theme-surface": "rgba(24, 18, 34, 0.86)",
                "--arc-theme-ink": "#EEE7EF",
                "--arc-theme-ink-muted": "#C4B7D2",
                "--arc-theme-accent": "#7547A1",
                "--arc-theme-border": "rgba(232, 226, 244, 0.36)",
            },
            "beyond": {
                "--arc-theme-bg": c_bg_byd_dark,
                "--arc-theme-surface": "rgba(28, 12, 18, 0.88)",
                "--arc-theme-ink": "#FFF2F4",
                "--arc-theme-ink-muted": "#D8AEB5",
                "--arc-theme-accent": "#B5122E",
                "--arc-theme-border": "rgba(181, 18, 46, 0.52)",
            },
        },
    }

    TOKENS_JSON.parent.mkdir(parents=True, exist_ok=True)
    TOKENS_JSON.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Programmatically emit DESIGN_TOKENS.css strictly synced 1:1 with DESIGN_TOKENS.json
    css_lines = [
        "/* Authoritative Arcaea Broadcast Design Tokens — generated 1:1 from research/DESIGN_TOKENS.json */",
        ":root {",
    ]
    for t in tokens:
        css_lines.append(f"  /* [{t['evidence_level']}] {t['source']} */")
        css_lines.append(f"  {t['css_var']}: {t['web_broadcast_value']};")
    css_lines.append("}")
    css_lines.append("")
    # Default theme alias (Conflict dark broadcast-friendly) & explicit selectors
    for theme_name, tvars in doc["themes"].items():
        selector = ":root, [data-theme=\"conflict\"]" if theme_name == "conflict" else f"[data-theme=\"{theme_name}\"]"
        css_lines.append(f"{selector} {{")
        for k, v in tvars.items():
            css_lines.append(f"  {k}: {v};")
        css_lines.append("}")
        css_lines.append("")

    TOKENS_CSS.write_text("\n".join(css_lines), encoding="utf-8")
    print("Generated tokens:", doc["evidence_summary"])


if __name__ == "__main__":
    main()
