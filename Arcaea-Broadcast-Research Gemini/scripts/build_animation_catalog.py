import json
from pathlib import Path

OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
CSB_JSON = OUT_ROOT / "research" / "parsed" / "csb_parsed.json"
SHADERS_JSON = OUT_ROOT / "research" / "parsed" / "shaders_parsed.json"
CATALOG_JSON = OUT_ROOT / "research" / "ANIMATION_CATALOG.json"

COCO_BEZIER_MAP = {
    "Linear": "linear",
    "Sine_EaseIn": "cubic-bezier(0.470, 0.000, 0.745, 0.715)",
    "Sine_EaseOut": "cubic-bezier(0.390, 0.575, 0.565, 1.000)",
    "Sine_EaseInOut": "cubic-bezier(0.445, 0.050, 0.550, 0.950)",
    "Quad_EaseIn": "cubic-bezier(0.550, 0.085, 0.680, 0.530)",
    "Quad_EaseOut": "cubic-bezier(0.250, 0.460, 0.450, 0.940)",
    "Quad_EaseInOut": "cubic-bezier(0.455, 0.030, 0.515, 0.955)",
    "Cubic_EaseIn": "cubic-bezier(0.550, 0.055, 0.675, 0.190)",
    "Cubic_EaseOut": "cubic-bezier(0.215, 0.610, 0.355, 1.000)",
    "Cubic_EaseInOut": "cubic-bezier(0.645, 0.045, 0.355, 1.000)",
    "Quart_EaseOut": "cubic-bezier(0.165, 0.840, 0.440, 1.000)",
    "Quint_EaseIn": "cubic-bezier(0.755, 0.050, 0.855, 0.060)",
    "Quint_EaseOut": "cubic-bezier(0.230, 1.000, 0.320, 1.000)",
    "Expo_EaseIn": "cubic-bezier(0.950, 0.050, 0.795, 0.035)",
    "Expo_EaseOut": "cubic-bezier(0.190, 1.000, 0.220, 1.000)",
    "Expo_EaseInOut": "cubic-bezier(1.000, 0.000, 0.000, 1.000)",
}


def frame_to_ms(frame_idx: int, speed: float = 1.0) -> int:
    spd = speed if speed and speed > 0 else 1.0
    return round((frame_idx / (60.0 * spd)) * 1000)


def summarize_csb_timelines(doc: dict, start_f: int = 0, end_f: int = 99999, max_tracks: int = 12):
    act = doc.get("action") or {}
    spd = act.get("speed", 1.0) or 1.0
    by_node = {}
    for tl in act.get("timelines", []):
        frs = [fr for fr in tl.get("frames", []) if start_f <= fr["frame_index"] <= end_f]
        if not frs:
            continue
        node = tl["target_name"]
        by_node.setdefault(node, {"start_f": 999999, "end_f": -1, "props": {}, "easings": set()})
        by_node[node]["start_f"] = min(by_node[node]["start_f"], frs[0]["frame_index"])
        by_node[node]["end_f"] = max(by_node[node]["end_f"], frs[-1]["frame_index"])
        by_node[node]["props"][tl["property"]] = {
            "start_val": frs[0].get("value"),
            "end_val": frs[-1].get("value"),
            "keyframe_count": len(frs),
        }
        for fr in frs:
            en = fr.get("easing", {}).get("type_name")
            if en:
                by_node[node]["easings"].add(en)

    timeline_stages = []
    for node, info in sorted(by_node.items(), key=lambda kv: (kv[1]["start_f"], kv[0])):
        s_ms = frame_to_ms(info["start_f"] - start_f, spd)
        e_ms = frame_to_ms(info["end_f"] - start_f, spd)
        timeline_stages.append({
            "element": node,
            "start_frame": info["start_f"],
            "end_frame": info["end_f"],
            "start_ms": s_ms,
            "duration_ms": max(0, e_ms - s_ms),
            "easings": sorted(info["easings"]),
            "properties": info["props"],
        })
    return timeline_stages[:max_tracks], sorted({e for st in timeline_stages for e in st["easings"]})


def main():
    csb = json.loads(CSB_JSON.read_text(encoding="utf-8"))
    by_path = {d["rel_path"]: d for d in csb["files"]}
    shaders = {s["relpath"]: s for s in json.loads(SHADERS_JSON.read_text(encoding="utf-8"))["shaders"]}

    def make_csb_entry(anim_id, name, csb_path, anim_clip_name, orig_scene, trigger, init_st, final_st, mask_clip, layer_ord, interruption, broadcast_use, start_f=0, end_f=None):
        doc = by_path[csb_path]
        act = doc["action"]
        spd = act.get("speed", 1.0) or 1.0
        clip = next((a for a in doc.get("animations", []) if a["name"] == anim_clip_name), None)
        sf = clip["start_frame"] if clip else start_f
        ef = clip["end_frame"] if clip else (end_f if end_f is not None else act.get("duration_frames", 0))
        if ef <= sf:
            ef = act.get("duration_frames", sf)
        stages, easings = summarize_csb_timelines(doc, sf, ef, max_tracks=16)
        dur_ms = frame_to_ms(ef - sf, spd)
        css_easings = [f"{e} -> {COCO_BEZIER_MAP.get(e, e)}" for e in easings]
        props_used = sorted({p for st in stages for p in st["properties"]})
        return {
            "animation_id": anim_id,
            "name": name,
            "original_scene": orig_scene,
            "trigger": trigger,
            "initial_state": init_st,
            "final_state": final_st,
            "duration": f"{dur_ms}ms ({ef - sf} frames @ 60fps * speed {spd})",
            "duration_ms_verified": dur_ms,
            "delay": "0ms (sub-elements staggered per timeline)",
            "easing": "; ".join(css_easings) if css_easings else "Linear",
            "keyframes": [
                {
                    "stage": st["element"],
                    "start_ms": st["start_ms"],
                    "duration_ms": st["duration_ms"],
                    "properties": st["properties"],
                }
                for st in stages[:8]
            ],
            "transform": ", ".join(p for p in props_used if p in ("Position", "Scale", "RotationSkew", "AnchorPoint")) or "None",
            "opacity": "0 -> 255 (Alpha timeline)" if "Alpha" in props_used else "Constant / Inherited",
            "mask_clip": mask_clip,
            "layer_order": layer_ord,
            "dependencies": [csb_path] + doc["assets_referenced"][:10],
            "interruption": interruption,
            "evidence": {
                "level": "Verified",
                "source": csb_path,
                "clip": anim_clip_name or "<default_action>",
                "timeline_count": act.get("timeline_count", 0),
                "note": "帧时间按 Cocos Studio 默认 60fps / action.speed 换算；实际客户端若存在动态 C++ 叠加速度可能微调。",
            },
            "broadcast_usage": broadcast_use,
            "timeline": stages,
        }

    catalog = [
        make_csb_entry(
            "ANIM-001", "StartScreen Loading Pulse & Fade", "assets/startup/StartScreen.csb", "loading",
            "启动加载界面", "游戏启动资源加载期间触发", "玻璃纹理透明度 0，加载文本渐显", "过渡到主入场动画起始态 (frame 54)",
            "无硬裁切", "mainWhite2 < mainGlass < titleGlow < loadingText",
            "加载完成即切换至 intro 片段或由点击跳过至 introSkip", "Opening / Waiting Screen 后台预载指示",
        ),
        make_csb_entry(
            "ANIM-002", "StartScreen Multi-Layer Glass & Title Reveal", "assets/startup/StartScreen.csb", "intro",
            "Arcaea 主标题片头演出", "资源加载完成后自动进入 (55..1020f)；用户点击可跳至 introSkip (996..1020f)",
            "玻璃碎片与搭档立绘透明离场位置", "mainGlass 缩放展开 (Expo_EaseInOut)、双主角色错峰切入 (Sine_EaseInOut / Quint_EaseOut)、ARCAEA 标题与辉光稳定",
            "全屏 1280x720 设计框", "mainWhite2 < mainGlass/2 < characterContainer(T/H) < titleGlow < title_4 < m1..m3",
            "支持 introSkip (996..1020f = 400ms) 快进收束至最终态", "Opening 赛事开场主题片头与 Grand Final 视觉升华",
        ),
        make_csb_entry(
            "ANIM-003", "MainMenu Staggered Button & Diamond Entry", "assets/layouts/mainmenu/MainMenu.csb", None,
            "主菜单界面", "进入 MainMenuScene 时触发", "soloButton / storyButton / course_button / networkButton / stamina_node 错位偏移且透明",
            "主按钮与体力菱形各就其位 (0..50f, 74 条时间轴)", "无额外遮罩", "背景 < stamina_node < 主模式按钮组 < new_badge / event_node",
            "切出场景时打断并交由转场门覆盖", "比赛主目录、中场休息主菜单卡片错峰入场",
        ),
        make_csb_entry(
            "ANIM-004", "SongSelectionCell Unlock Flash & Reveal", "assets/layouts/songselect/SongSelectionCell.csb", "unlock",
            "选曲列表曲目解锁过渡", "曲目在选曲界面解锁时从 normal(0) 播放 unlock(5..30f)", "lockedOverlay (alpha 178) 与锁图标覆盖曲目条",
            "锁图标缩放消隐，lockedOverlay 淡出，曲目信息完全显露", "曲目条局部裁切", "cellRight < difficulty_corner < title/level < lockedOverlay < lockedIcon",
            "可瞬间切回 normal(0) 静止态", "Pick & Ban 解禁 / 加赛曲目揭晓卡条揭示",
        ),
        make_csb_entry(
            "ANIM-005", "CharacterPreviewLayer Entrance", "assets/layouts/songselect/CharacterPreviewLayer.csb", "in",
            "搭档预览侧栏/浮层", "打开或切换搭档预览时触发 (0..90f)", "透明且略微偏移", "搭档立绘与信息面板稳定显露 (1500ms)",
            "界面视口", "背景遮罩 < 搭档立绘 < 信息面板", "关闭预览立即退出或反向隐藏", "Player Introduction 选手信息与代表立绘入场",
        ),
        make_csb_entry(
            "ANIM-006", "LoadingOverlay Diamond Spinner Loop", "assets/layouts/dialog/LoadingOverlay.csb", None,
            "全局网络/下载加载遮罩", "网络请求或资源校验等待期间循环触发 (0..50f)", "activity_icon 初始旋转与缩放", "50 帧循环旋转闪烁并伴随进度文本",
            "全屏半透明遮罩", "Sprite_11(半透白/蓝底) < spinner(activity_icon) < text",
            "请求结束后直接淡出销毁", "Results Processing 统计中等待指示",
        ),
        make_csb_entry(
            "ANIM-007", "PauseOverlay Multiplayer/In-Game Entry", "assets/layouts/ingame/PauseOverlay.csb", "in",
            "游戏暂停 / 多人断线提示遮罩", "按下暂停或 Link Play 断线时触发 (0..30f)", "pauseText 与按钮组缩小/透明",
            "Cubic_EaseOut 弹入到位，PAUSED 标题与 Resume/Retry/Quit 按钮可交互", "全屏暗化背景", "darken < bg(pause_backing) < pauseText < buttons",
            "点击 Resume 反向或立即收起", "Match Preparation / 暂停或裁判中断提示浮层",
        ),
        make_csb_entry(
            "ANIM-008", "SideDialog Drawer Slide In/Out", "assets/layouts/dialog/side/SideDialog.csb", "in",
            "侧边滑出面板 / 规则弹窗", "调用侧边弹窗时播放 in(0..30f @ 0.75x = 667ms)，关闭播放 out(30..55f = 556ms)",
            "面板缩于屏幕侧边外", "sidedialog_top 与 sidedialog_bottom 分层斜切滑入停驻", "屏幕边界", "sidedialog_bottom_3 < sidedialog_top_1 < 内容节点",
            "支持播完 in 后停驻，随时触发 out 收回；快速重触发需取消前段计时", "Tournament Bracket 侧边路径详情 / 选曲池筛选抽屉",
        ),
        make_csb_entry(
            "ANIM-009", "GameEnd Clear Banner Strike & Exit", "assets/layouts/ingame/end/GameEnd.csb", "end",
            "演奏结束 Clear 横幅演出", "曲目演奏结束判定完成后触发 end(0..50f) 与退场 out(50..80f)",
            "上下双斜条 stripeTop/stripeBottom 位于画外，mid 菱形与 clearImage 透明", "Sine_EaseOut 与线性错帧推进：背景灰幕渐现、双斜光条对向扫入、菱形纹章与 CLEAR 文字显影后撤出",
            "全屏横贯带", "Sprite_8(grey) < back < stripeTop/Bottom < mid(end_mid_*) < clearImage",
            "out(50..80f = 500ms) 自动衔接进入 Results 场景", "Gameplay 结束至 Result Screen 结算衔接过场",
        ),
        make_csb_entry(
            "ANIM-010", "Results Screen Staggered Cascade", "assets/layouts/results/Results.csb", "in",
            "单曲结算界面 (ResultsScene)", "进入结算界面自动播放 (0..215f 声明 / 0..180f 主关键帧 = 3000ms)",
            "songImage、pure/far/lost 计数、分数差、按钮与评级徽章处于隐藏或偏移状态", "先入场曲绘与 maxRecall/Pure(0-25f) -> Far(5-30f) -> Lost(10-35f) 错峰 83ms 依次滑入 -> 新纪录/pastScore(95-120f) -> scoreDiff(105-130f) -> 评级与 ClearType 压印",
            "全屏结算容器", "results_bg < res_banner < res_scoresection < songImage/judgements < gradeImage/clearTypeImage < 底部按钮",
            "点击跳过或直接切换场景时终止未完成动画并直达终态", "Result Screen 单曲赛果分段揭示核心动效模板",
        ),
        make_csb_entry(
            "ANIM-011", "Course Mode Results Cascade", "assets/layouts/results/Results_CourseMode.csb", "in",
            "段位模式结算界面", "段位挑战完成后进入", "段位卡片与总分隐去", "与 Results.csb 同步采用 0..215f 分段展示 4 首曲目卡及总评价",
            "全屏容器", "背景 < 4 曲卡容器 < 段位总分与徽章",
            "与 ANIM-010 一致", "Multi-Song Match Result 多曲累计赛果展示",
        ),
        make_csb_entry(
            "ANIM-012", "Anomaly / AlterEgo Unlock Reveal", "assets/layouts/results/AnomalyUnlock.csb", "unlock",
            "异象解锁 / 特殊挑战演出", "达成特定条件后进入结算解锁界面 (start 0..20f, unlock 20..50f)",
            "label_lost 显示且百分比淡出", "白色全屏闪烁覆盖、比例放大过渡、label_unlocked 淡入揭晓曲绘",
            "全屏遮罩", "anomaly_unlock_bg < jacket < overlay(white) < percent < label_lost/unlocked",
            "仅用于特殊单次演出，可手动跳过", "Grand Final 隐藏曲/决赛决胜曲目特殊揭晓演出",
        ),
        make_csb_entry(
            "ANIM-013", "WorldResult Step & Progress Cascade", "assets/layouts/world/map/WorldResult.csb", None,
            "世界模式步数结算面板", "World 模式每局结束后进入 (0..245f, 56 条时间轴)", "步数面板与奖励节点收起",
            "依次展开基础步数、搭档加成、体力倍数与残片奖励", "面板区域", "底板 < 步数条 < 奖励弹框",
            "支持点击加速跳过等待", "Qualifier / 晋级积分进度条递增展示参考",
        ),
        make_csb_entry(
            "ANIM-014", "Finale Overview Major & Minor Node Transitions", "assets/layouts/finale/FinaleOverviewMajorNode.csb", "initialLoopToStage1",
            "终章主线节点总览与阶段演进", "Finale 进度推进时触发多段循环与解锁动画", "初始封锁态或循环呼吸态",
            "多阶段脉冲循环 (240f 周期) 与破碎/开启状态跃迁", "节点中心光环", "center-glow < 节点底图 < 裂纹碎片",
            "支持按阶段枚举 (initialLoop -> stage1..4 -> broken) 切换状态机", "Grand Final 专属阶段氛围背景/节点视觉",
        ),
    ]

    # Add Shader-driven Verified animations (ANIM-015 .. ANIM-018)
    s_beam = shaders["assets/img/scene_beam_transition.fsh"]
    catalog.append({
        "animation_id": "ANIM-015",
        "name": "Diagonal Crystal Beam Scene Sweep",
        "original_scene": "场景间斜向光束扫屏转场",
        "trigger": "SceneControl 场景切换渲染阶段由 C++ 驱动 uniform float u_progress",
        "initial_state": "u_progress 处于画面左侧外，旧画面或透明态完整覆盖",
        "final_state": "u_progress 扫过全屏 (targetX = u_progress + 0.5*(sin(50y)+sin(70y))*0.05 + (2y-1))，沿斜线 dist<0.05 处绘制 pow(withinDist, 0.65) 白色强光束边沿并揭示新画面",
        "duration": "Unknown in source (由 C++ 动态传参 u_progress)；Proposed Web: 620ms",
        "duration_ms_verified": None,
        "delay": "0ms",
        "easing": "Unknown in source；Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000)",
        "keyframes": [
            {"stage": "u_progress = -1.2 -> +2.2", "formula": "targetX = u_progress + 0.025*(sin(50y)+sin(70y)) + (2y-1)", "beam_width": "dist < 0.05, core glow pow(dist_norm, 0.65)"}
        ],
        "transform": "45° 斜向屏幕空间扫描线 (2y - 1 项决定 1:1 斜率) + 高频正弦微扰 (freq 50 & 70)",
        "opacity": "光束前方 sample *= 0.0 (完全隐去)，光束后方逐像素揭示",
        "mask_clip": "逐像素片元着色器阈值裁剪 (dist < 0.025 原图混合光束，0.025..0.05 纯光束，>0.05 透明)",
        "layer_order": "覆盖当前场景顶层帧缓冲 (FBO / RenderTexture)",
        "dependencies": ["assets/img/scene_beam_transition.fsh", "assets/img/scene_beam_transition_label.fsh", "assets/img/scene_beam_transition_label_outline.fsh"],
        "interruption": "立即将 u_progress 推进至目标终态或反向扫回，不保留半截遮罩",
        "evidence": {
            "level": "Verified",
            "source": "assets/img/scene_beam_transition.fsh#L21-L67",
            "uniforms": s_beam["uniforms"],
            "note": "片元数学公式 100% Verified；动画总毫秒数由原生 C++ 控制记为 Unknown，Web 参数为 Proposed。",
        },
        "broadcast_usage": "全屏核心场景切换（Opening -> Song Pool -> Match -> Result），作为 Arcaea 赛事区别于 Phigros 斜切黑块的核心视觉签名转场",
        "timeline": [],
    })

    catalog.append({
        "animation_id": "ANIM-016",
        "name": "Flowing Mask Glow Shimmer",
        "original_scene": "UI 菱形/徽章流光纹理遮罩",
        "trigger": "持续待机或悬停高亮组件渲染期间每帧更新 CC_Time[1]",
        "initial_state": "u_glowmask 起始 UV 偏移 (0.1, 0.1)",
        "final_state": "连续流光：横向偏移速度 uvAmountPerSecond = -0.005，叠加 2D 噪声扰动 glowSample * (noise^2 * 0.35)",
        "duration": "Continuous loop (每 200 秒完成一次完整 UV 平移周期)",
        "duration_ms_verified": None,
        "delay": "0ms",
        "easing": "linear (CC_Time[1] 匀速驱动)",
        "keyframes": [{"stage": "continuous", "uv_offset_x": "0.1 + (CC_Time[1] - u_targetTime) * -0.005"}],
        "transform": "纹理 UV 平移与对角线噪声流动 (timeAdj = CC_Time[1] * 0.25)",
        "opacity": "受 u_exactmask.r 通道精确裁剪，alphaBlend 叠加辉光",
        "mask_clip": "u_exactmask 精确遮罩轮廓",
        "layer_order": "UI 卡片/徽章底图之上层叠",
        "dependencies": ["assets/img/sprite_mask_exact.fsh"],
        "interruption": "组件失活或 OBS 不可见时暂停 requestAnimationFrame / CSS animation",
        "evidence": {"level": "Verified", "source": "assets/img/sprite_mask_exact.fsh#L69-L89"},
        "broadcast_usage": "冠军卡片、S 级晋级牌、Grand Final 标题框低功耗慢速流光",
        "timeline": [],
    })

    catalog.append({
        "animation_id": "ANIM-017",
        "name": "Vertical Linear Reveal Wipe",
        "original_scene": "异象或剧情插画/立绘自上而下显影",
        "trigger": "uniform float u_progress 从 0.0 递增至 1.2",
        "initial_state": "u_progress = 0.0 时全透明 (rgba = 0)",
        "final_state": "u_progress >= 1.2 时全图 100% 显影",
        "duration": "Unknown in source；Proposed Web: 480ms",
        "duration_ms_verified": None,
        "delay": "0ms",
        "easing": "linear",
        "keyframes": [{"stage": "wipe", "formula": "alpha_mult = clamp(u_progress - (1.0 - screenPos.y), 0.0, 0.2) / 0.2"}],
        "transform": "无几何位移动画，纯粹屏幕空间纵坐标 Alpha 渐进扫过",
        "opacity": "0 -> 1 沿 Y 轴 20% 屏幕高度羽化带平滑显影",
        "mask_clip": "线性渐变垂直遮罩",
        "layer_order": "目标立绘或横幅节点",
        "dependencies": ["assets/img/glitch_image_in.fsh"],
        "interruption": "支持直接设 u_progress = 1.2 完成显影",
        "evidence": {"level": "Verified", "source": "assets/img/glitch_image_in.fsh#L12-L29"},
        "broadcast_usage": "选手立绘卡片 / 曲池新曲封面揭晓自上而下遮罩显影",
        "timeline": [],
    })

    catalog.append({
        "animation_id": "ANIM-018",
        "name": "Chromatic Aberration & Glitch Pulse",
        "original_scene": "异常/高潮阶段画面色散与行错位脉冲",
        "trigger": "特殊剧情或异象演出期间由 CC_Time 或 params/u_intensity 驱动",
        "initial_state": "RGB 三通道对齐 (amount = 0)",
        "final_state": "多倍频正弦叠加 ((1+sin(6t))/2 * ...)^3 * 0.05 驱动 R/B 通道水平错位色散及 FBM 水平偏移",
        "duration": "Continuous / Event-gated；Proposed Web burst: 320ms",
        "duration_ms_verified": None,
        "delay": "0ms",
        "easing": "Sine harmonic pulse (6/16/19/27 rad/s)",
        "keyframes": [{"stage": "harmonic_rgb_split", "max_uv_shift": "0.05 (chromatic_abo_time_shift.fsh)"}],
        "transform": "UV 水平像素采样偏移，非整块 DOM 移位",
        "opacity": "保留原图结构，暗部微调亮度 *= (1.0 - amount * 0.5)",
        "mask_clip": "deinos_glitch 使用 safeRadius=0.5 保护中心谱面区，仅边缘施加故障",
        "layer_order": "全屏后处理或文字局部特效层",
        "dependencies": ["assets/img/chromatic_abo_time_shift.fsh", "assets/img/glitch_modular.fsh", "assets/img/deinos_glitch.fsh", "assets/img/gate.fsh", "assets/img/ssr.fsh"],
        "interruption": "立即将 u_intensity 归零恢复清晰画面，prefers-reduced-motion 强制禁用",
        "evidence": {"level": "Verified", "source": "assets/img/chromatic_abo_time_shift.fsh#L13-L30 & deinos_glitch.fsh#L45-L92"},
        "broadcast_usage": "Grand Final 决赛揭晓瞬态、Tiebreak 加赛警告脉冲（禁用持续全屏高频闪烁以保观赛舒适度）",
        "timeline": [],
    })

    # Add Observed/Native + Proposed Broadcast animations (ANIM-019 .. ANIM-022)
    catalog.extend([
        {
            "animation_id": "ANIM-019",
            "name": "Interlocking Dual-Chevron Shutter Transition",
            "original_scene": "场景进出双开门快门转场 (TransitionShutter)",
            "trigger": "主菜单、选曲、进曲加载及结算切换由原生 TransitionShutter 类触发",
            "initial_state": "左右两扇菱形尖角大门 shutter_l / shutter_r 位于屏幕两侧外",
            "final_state": "双门向中央对撞咬合完全遮蔽画面 (Covered)，随后反向滑开揭示新场景",
            "duration": "Original: Unknown (封装于 libcocos2dcpp.so)；Proposed Web: 420ms close + 120ms hold + 420ms open (total 960ms)",
            "duration_ms_verified": None,
            "delay": "0ms",
            "easing": "Original: Unknown；Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000) 关门 / cubic-bezier(0.645, 0.045, 0.355, 1.000) 开门",
            "keyframes": [
                {"stage": "close (0..420ms)", "left_door": "translateX(-105%) -> translateX(0%)", "right_door": "translateX(105%) -> translateX(0%)"},
                {"stage": "hold_swap (420..540ms)", "action": "替换下层 DOM 与 OBS Capture Mask 开孔"},
                {"stage": "open (540..960ms)", "left_door": "translateX(0%) -> translateX(-105%)", "right_door": "translateX(0%) -> translateX(105%)"},
            ],
            "transform": "纯粹水平 translateX GPU 合成位移动画",
            "opacity": "实体门板不透明遮蔽 (alpha=1)",
            "mask_clip": "门板边缘采用实测 60° 菱形尖角切边 (shutter_l/r 1920x1440 原始形态)",
            "layer_order": "顶层全屏转场遮罩 (z-index: 9000)",
            "dependencies": ["lib/arm64-v8a/libcocos2dcpp.so (TransitionShutter)", "assets/img/shutter_l.png", "assets/img/shutter_r.png"],
            "interruption": "Epoch 抢占机制：若在开门期间再次触发新转场，立即从当前门板位置闭合或重新对齐至 COVERED 后再展示最新状态",
            "evidence": {"level": "Observed", "source": "libcocos2dcpp.so (17TransitionShutter) & assets/img/shutter_*.png (静态贴图已验证，C++运行时长未公开故标 Unknown，Web 方案为 Proposed)"},
            "broadcast_usage": "Opening -> Match、Match -> Result、Grand Final 重大环节切换（可无缝接管 OBS 采集框替换）",
            "timeline": [
                {"phase": "CLOSING", "start_ms": 0, "duration_ms": 420},
                {"phase": "COVERED_SWAP", "start_ms": 420, "duration_ms": 120},
                {"phase": "OPENING", "start_ms": 540, "duration_ms": 420},
            ],
        },
        {
            "animation_id": "ANIM-020",
            "name": "Song List Scroll & Difficulty Selector Switch",
            "original_scene": "Song Select 曲目选中放大与难度标签切换",
            "trigger": "切换曲目焦点或点击 PST/PRS/FTR/BYD/ETR 按钮",
            "initial_state": "未选中曲条呈标准态，难度按钮显示基础底板",
            "final_state": "选中曲条向左突出并点亮白色发光框 (song_cell_selected_piece)，难度按钮切换为 _selected 高亮态、BYD 展开背景延伸条 (song_score_tab-byd)",
            "duration": "Original: Unknown；Proposed Web: 240ms",
            "duration_ms_verified": None,
            "delay": "0ms",
            "easing": "Original: Unknown；Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000)",
            "keyframes": [
                {"stage": "cell_focus", "transform": "translateX(0 -> -24px) scale(1 -> 1.03)", "glow_opacity": "0 -> 1"},
                {"stage": "diff_tab_byd", "width": "596px -> 760px (ratio 1.275x)", "bg_swap": "song_score_tab -> song_score_tab-byd"},
            ],
            "transform": "水平微位移 + 轻量缩放",
            "opacity": "选中框边沿发光 0 -> 1",
            "mask_clip": "60° 菱形斜角曲绘框裁切",
            "layer_order": "未选中曲条 < 选中发光边框 < 难度标签与分数角标",
            "dependencies": ["assets/layouts/songselect/DifficultySelector.csb", "assets/layouts/songselect/SongSelectionCell.csb"],
            "interruption": "使用最新目标索引覆写 CSS transition / cancel 前一个 WAAPI 动画",
            "evidence": {"level": "Inferred", "source": "DifficultySelector.csb (bg 596px vs bg_byd 760px, _selected 贴图变体) & SongSelectionCell.csb；具体运行曲线为 Proposed"},
            "broadcast_usage": "Song Pool、Pick & Ban 焦点曲目切换与难度标高亮",
            "timeline": [],
        },
        {
            "animation_id": "ANIM-021",
            "name": "Broadcast Score Rollup & Score Diff Pulse",
            "original_scene": "结算与对阵分差数字滚动展示（直播增强）",
            "trigger": "进入 Result Screen 或 Live Scoreboard 分数更新",
            "initial_state": "分数显示 00'000'000",
            "final_state": "按 Arcaea 撇号千分位格式 (09'123'456) 滚动定格，差值芯片 (+00'123'456) 轻微弹跳高亮",
            "duration": "Proposed Web: 900ms (rollup) + 280ms (diff pulse)",
            "duration_ms_verified": None,
            "delay": "150ms",
            "easing": "Proposed Web: cubic-bezier(0.165, 0.840, 0.440, 1.000) (Quart_EaseOut)",
            "keyframes": [
                {"stage": "0..900ms", "text_value": "interpolated integer formatted as XX'XXX'XXX"},
                {"stage": "750..1030ms", "diff_chip": "scale(0.92 -> 1.04 -> 1.0), opacity 0 -> 1"},
            ],
            "transform": "数字本体无位移（严格 tabular-nums 防抖动），差值角标 scale 脉冲",
            "opacity": "0 -> 1",
            "mask_clip": "无",
            "layer_order": "结算主体卡片最上层文字平面",
            "dependencies": ["assets/layouts/results/Results.csb", "assets/layouts/multiplayer/MultiplayerInGameLayer.csb"],
            "interruption": "若快速更新分数，直接从当前展示值插值至新目标值或 reduced-motion 下瞬间直出",
            "evidence": {"level": "Proposed", "source": "格式 09'123'456 与 +10'123'456 已从 Results.csb / MultiplayerInGameLayer.csb Verified；滚动插值为直播工程 Proposed 设计"},
            "broadcast_usage": "Live Scoreboard、Result Screen、Match Result 胜负分差揭晓",
            "timeline": [],
        },
        {
            "animation_id": "ANIM-022",
            "name": "Broadcast Match Countdown & Faceted Song Draw Roulette",
            "original_scene": "赛事开赛 3-2-1-GO 倒计时与随机抽曲轮盘（参考系统迁移）",
            "trigger": "主控台通过 Socket.IO 下发服务器时间戳锚定指令 countdown-command / selectionPreviewCue",
            "initial_state": "全屏透明待机或候选池高亮静止态",
            "final_state": "倒计时：Arcaea 双斜角菱镜光门覆盖 500ms -> 3/2/1/START 菱形脉动 3700ms -> 展开揭示比赛机位 500ms；抽曲：16 步减速高亮定格于中签曲目",
            "duration": "Proposed Web: 4700ms (Countdown) / 2305ms per roll (Song Draw)",
            "duration_ms_verified": None,
            "delay": "0ms",
            "easing": "Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000) / STEP deceleration [70..320ms]",
            "keyframes": [
                {"stage": "countdown_cover", "ms": "0..500", "effect": "Diamond shutter close + beam glow"},
                {"stage": "countdown_beats", "ms": "500..4200", "beats": "3 / 2 / 1 / START (1000ms each, START 700ms)"},
                {"stage": "countdown_reveal", "ms": "4200..4700", "effect": "Shutter open revealing OBS gameplay apertures"},
            ],
            "transform": "门板水平开合 + 中央菱形数字缩放旋转 (45deg -> 0deg)",
            "opacity": "0 -> 1 -> 0",
            "mask_clip": "中央菱形数字裁剪框",
            "layer_order": "覆盖全屏含 OBS Capture Mask (z-index: 10000)",
            "dependencies": ["ref_repo/public/js/countdown.js", "ref_repo/public/js/selection-roulette.js"],
            "interruption": "收到取消指令或场景变更时立即中止时钟循环并清除覆盖层，OBS 刷新按 serverNow 自动追帧",
            "evidence": {"level": "Proposed", "source": "参考系统服务器时间同步协议 (EVD-0006) + Arcaea 棱镜快门与菱形视觉语言融合方案"},
            "broadcast_usage": "Match Preparation 开赛倒计时、Song Draw 随机抽曲直播演出",
            "timeline": [],
        },
    ])

    doc = {
        "schema_version": "1.0",
        "project": "Arcaea 7.3.1c Motion Design & Broadcast Animation Catalog",
        "total_animations": len(catalog),
        "evidence_summary": {
            "Verified": sum(1 for a in catalog if a["evidence"]["level"] == "Verified"),
            "Observed": sum(1 for a in catalog if a["evidence"]["level"] == "Observed"),
            "Inferred": sum(1 for a in catalog if a["evidence"]["level"] == "Inferred"),
            "Proposed": sum(1 for a in catalog if a["evidence"]["level"] == "Proposed"),
        },
        "cocos_to_css_easing_map": COCO_BEZIER_MAP,
        "animations": catalog,
    }
    CATALOG_JSON.parent.mkdir(parents=True, exist_ok=True)
    CATALOG_JSON.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Generated ANIMATION_CATALOG.json:", doc["total_animations"], doc["evidence_summary"])


if __name__ == "__main__":
    main()
