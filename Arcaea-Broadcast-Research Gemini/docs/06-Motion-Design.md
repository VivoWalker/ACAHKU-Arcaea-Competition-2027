# Arcaea 7.3.1c 动画参数、时间轴与动效复现规范 (`06-Motion-Design.md`)

> 本文档对应 `WP-05`，全部结构化动画条目严格对齐 `research/ANIMATION_CATALOG.json`（总计 **22** 条：`ANIM-001..ANIM-022`，其中 `18` Verified、`1` Observed、`1` Inferred、`2` Proposed）。所有从 `.csb` 时间轴与 `.fsh` 源码直接读取的参数均标为 **`[Verified]`**；未公开的 C++ 运行期计时明确标注 **`Unknown`**，Web 端适配数值标为 **`[Proposed]`**。

---

## 1. Arcaea 动效核心节奏特征

1. **快入缓止的棱镜惯性（`Out` 族曲线主导）**：全量 CSB 动画关键帧以 `Sine_EaseOut`（402 次）、`Quad_EaseOut`（251 次）与 `Cubic_EaseOut`（139 次）为绝对主力——初段高速切入、末段冷静柔和停驻，呈现“水晶片快速嵌入卡槽”的干脆感，极少使用弹性回弹（`Bounce`/`Elastic`）。
2. **明确分离的快慢双轨时长**：
   - **短交互/微转场**：`240ms`（选曲/难度切换 `--arc-motion-fast`）~ `500ms`（暂停弹入/解锁闪烁 `--arc-motion-medium`）~ `667ms`（侧边抽屉/双斜条撞击 `--arc-motion-scene`）。
   - **多段叙事级结算**：`Results.csb` (`ANIM-010`, `3583ms`) 与 `WorldResult.csb` (`ANIM-013`, `4083ms`) 遵循 `5 frames (≈83ms)` 等差梯次交错延迟。
3. **仅合成层渲染规范**：CSB 时间轴驱动 `Position`、`Scale`、`RotationSkew` 与 `Alpha` 四属性，100% 可平替为 GPU 合成的 CSS `transform` 与 `opacity`（禁止在 OBS 中动画化 `width`/`height`/`top`/`left`）。

---

## 2. Cocos2d-x `TweenType` -> Web CSS `cubic-bezier` 对照全表（`[Verified]`）

交叉校验自 `lib/arm64-v8a/libcocos2dcpp.so`（`CCActionEase.h` RTTI）与 `199` 个 `.csb` 时间轴实测枚举，与 `research/ANIMATION_CATALOG.json#cocos_to_css_easing_map` 完全一致：

| Cocos `TweenType` 名 | CSS 3 `cubic-bezier()` 映射值 | 典型应用原游戏界面 |
|---|---|---|
| `Linear` | `linear` | 均匀光束、基础显影与透明底板渐变 |
| `Sine_EaseIn` | `cubic-bezier(0.470, 0.000, 0.745, 0.715)` | 退场加速（`FinaleOverviewMajorNode`） |
| `Sine_EaseOut` | `cubic-bezier(0.390, 0.575, 0.565, 1.000)` | `SideDialog` 滑入、`MainMenu` 按钮入场 |
| `Sine_EaseInOut` | `cubic-bezier(0.445, 0.050, 0.550, 0.950)` | 柔和对称位移（`StartScreen` 角色、`WorldResult` 旋转菱形） |
| `Quad_EaseIn` | `cubic-bezier(0.550, 0.085, 0.680, 0.530)` | `GameEnd` 末段收束撤出 |
| `Quad_EaseOut` | `cubic-bezier(0.250, 0.460, 0.450, 0.940)` | `Results` 判定数字 (`pure/far/lost`) 飞入 |
| `Quad_EaseInOut` | `cubic-bezier(0.455, 0.030, 0.515, 0.955)` | `StartScreen` 角色透明度过渡 |
| `Cubic_EaseIn` | `cubic-bezier(0.550, 0.055, 0.675, 0.190)` | `SongSelectionCell` 锁定态退出前加速 |
| `Cubic_EaseOut` | `cubic-bezier(0.215, 0.610, 0.355, 1.000)` | **核心主力曲线**（`PauseOverlay`、`GameEnd` 斜条、`AnomalyUnlock` 脉冲） |
| `Cubic_EaseInOut` | `cubic-bezier(0.645, 0.045, 0.355, 1.000)` | 快门重启/开门与对称状态翻转 |
| `Quart_EaseOut` | `cubic-bezier(0.165, 0.840, 0.440, 1.000)` | `CharacterPreviewLayer` 与直播分数滚动减速段 (`ANIM-021`) |
| `Quint_EaseIn` | `cubic-bezier(0.755, 0.050, 0.855, 0.060)` | `StartScreen` 白幕蓄力冲刺 |
| `Quint_EaseOut` | `cubic-bezier(0.230, 1.000, 0.320, 1.000)` | 大立绘强减速急停到位 |
| `Expo_EaseIn` | `cubic-bezier(0.950, 0.050, 0.795, 0.035)` | `LoadingOverlay` 旋转核前段蓄力 |
| `Expo_EaseOut` | `cubic-bezier(0.190, 1.000, 0.220, 1.000)` | `LoadingOverlay` 旋转核爆发式展开 |
| `Expo_EaseInOut` | `cubic-bezier(1.000, 0.000, 0.000, 1.000)` | `StartScreen` 主玻璃碎片瞬间缩放切变 |

---

## 3. 完整 22 项动画与时间轴拆解（`ANIM-001` .. `ANIM-022`）

> 以下严格保留第 6.2 节规定全部 **18 项字段**；完整逐节点毫秒级 JSON 数组见 `research/ANIMATION_CATALOG.json`。

### ANIM-001 — `StartScreen Loading Pulse & Fade`
- **Animation ID**: `ANIM-001` | **Name**: `StartScreen Loading Pulse & Fade`
- **Original Scene**: 启动加载界面 | **Trigger**: 游戏启动资源加载期间触发 (`0..54f`)
- **Initial State**: 玻璃纹理透明度 `0`，加载文本渐显 | **Final State**: 过渡至主入场动画起始态 (frame 54)
- **Duration**: `900ms` (54 frames @ 60fps * speed 1.0) | **Delay**: `0ms`
- **Easing**: `Linear` (`linear`) | **Keyframes**: `copyright_symbol`, `copyright_text`, `m1..m3`, `titleGlow` 初始可见性设为 `false`，`loadingText` / 背景幕渐显
- **Transform**: `Position`, `RotationSkew`, `Scale`（`m1..m3` 预设 `Scale 0.5`）
- **Opacity**: `0 -> 255` | **Mask / Clip**: 无硬裁切 | **Layer Order**: `mainWhite2 < mainGlass < titleGlow < loadingText`
- **Dependencies**: `assets/startup/StartScreen.csb`, `UI-0460`, `UI-0412` | **Interruption**: 加载完成即切换至 `intro` 或点击跳至 `introSkip`
- **Evidence**: **`[Verified]`** `assets/startup/StartScreen.csb` (`loading` clip) | **Broadcast Usage**: `Opening` / `Waiting Screen` 后台预载指示

### ANIM-002 — `StartScreen Multi-Layer Glass & Title Reveal`
- **Animation ID**: `ANIM-002` | **Name**: `StartScreen Multi-Layer Glass & Title Reveal`
- **Original Scene**: Arcaea 主标题片头演出 | **Trigger**: 加载结束后进入 (`55..1020f`)，点击支持跳至 `introSkip` (`996..1020f = 400ms`)
- **Initial State**: `mainGlass` 透明度 `0`、`Scale [0.85, 0.85]`；角色与标题透明离场 | **Final State**: `mainGlass` (`Scale [1.0, 1.0]`) 展开，双主角错峰切入，`title_4` 与辉光稳定呈现
- **Duration**: `16083ms` (965 frames @ 60fps * speed 1.0) | **Delay**: 子元素阶梯延迟（如 `mainGlass` 136f、`title_4` 634f、`mainCharT/H` 965f）
- **Easing**: `Cubic_EaseInOut`, `Cubic_EaseOut`, `Expo_EaseInOut`, `Linear`, `Quad_EaseInOut`, `Quad_EaseOut`, `Quint_EaseIn`, `Quint_EaseOut`, `Sine_EaseInOut`, `Sine_EaseOut`
- **Transform**: `AnchorPoint`, `Position`, `RotationSkew`, `Scale` | **Opacity**: `0 -> 255`
- **Mask / Clip**: 全屏 `1280×720` 设计框 | **Layer Order**: `mainWhite2 < mainGlass/2 < characterContainer < titleGlow < title_4 < m1..m3`
- **Dependencies**: `StartScreen.csb`, `UI-0412` (`main_glass.png`), `UI-0460..0463` | **Interruption**: 支持 `introSkip` (`400ms`) 收束至终态
- **Evidence**: **`[Verified]`** `StartScreen.csb` (`intro`, 59 条时间轴) | **Broadcast Usage**: `Opening` 赛事主题片头（建议缩减至 3.2s 快节奏版本）

**多阶段 Timeline 关键节拍（`[Verified]`）**：

| 阶段节点 | Start (ms) | Duration (ms) | 核心动画内容与缓动 |
|---|---:|---:|---|
| `mainGlass` | 1350 | 14350 | `Cubic_EaseOut` 位移 + 983→991f 触发 `Expo_EaseInOut` 爆发缩放 |
| `mainWhite` / `Insight` | 1350 | 14733 | 水平白幕从 `x=0` 扫入至 `x=640`，973→1020f 快速透明闪烁 |
| `title_4` | 9650 | 5917 | 渐显与微幅下滑入场 |
| `mainCharT` / `mainCharH` | 15167 | 500 | `Sine_EaseInOut` / `Quint_EaseOut` 双侧高对比切入 |

### ANIM-003 — `MainMenu Staggered Button & Diamond Entry`
- **Animation ID**: `ANIM-003` | **Name**: `MainMenu Staggered Button & Diamond Entry`
- **Original Scene**: 主菜单 | **Trigger**: 进入 `MainMenuScene` (`0..50f`)
- **Initial State**: 各主功能斜切按钮位于左侧屏幕外（如 `course_button` `x=250`, `moreButton` `x=154`） | **Final State**: 依次向右滑入停驻 (`587` / `510`)
- **Duration**: `833ms` (50 frames) | **Delay**: 分元素错峰（`stamina_node` 25f = `417ms` 后起步）
- **Easing**: `Cubic_EaseOut`, `Linear`, `Sine_EaseOut` | **Keyframes**: `soloButton`/`networkButton`/`moreButton` (`0→35f`, `583ms`), `storyButton` (`0→39f`, `650ms`), `course_button` (`0→43f`, `717ms`), `stamina_node` (`25→50f`, `417ms`)
- **Transform**: `Position`, `Scale`, `RotationSkew`, `AnchorPoint` | **Opacity**: `0 -> 255`
- **Mask / Clip**: 无 | **Layer Order**: `背景 < stamina_node < 主功能斜条组 < new_badge/event_node`
- **Dependencies**: `MainMenu.csb`, `UI-0302..0305`, `UI-0331..0340` | **Interruption**: 切出立即交由转场快门接管
- **Evidence**: **`[Verified]`** `MainMenu.csb` (74 条时间轴) | **Broadcast Usage**: `Opening` / `Intermission` 导航项梯次入场

### ANIM-004 — `SongSelectionCell Unlock Flash & Reveal`
- **Animation ID**: `ANIM-004` | **Name**: `SongSelectionCell Unlock Flash & Reveal`
- **Original Scene**: 选曲条目解锁过渡 | **Trigger**: `unlock` (`5..30f`) 相对 `normal` (`0`) 触发
- **Initial State**: `lockedOverlay` (`alpha=178`) + 锁 icon (`Scale 0.5`) 遮盖曲目 | **Final State**: 文本右移 `30px` (`170→200`) 后隐藏，锁标放大淡出
- **Duration**: `417ms` (25 frames @ `5→30f`) | **Delay**: `0ms` | **Easing**: `Cubic_EaseIn`, `Cubic_EaseInOut`, `Cubic_EaseOut`, `Linear`
- **Keyframes**: `lockedCondition1/2Label` (`5→26f`, `350ms`), `lockedIcon` / `lockedOverlay` (`5→30f`, `417ms`)
- **Transform**: `Position`, `RotationSkew`, `Scale` | **Opacity**: `178/255 -> 0` | **Mask / Clip**: 曲条容器裁切
- **Layer Order**: `cellRight < corner < text < lockedOverlay < lockedIcon` | **Dependencies**: `SongSelectionCell.csb`, `UI-0022..0025`, `UI-0060`
- **Interruption**: 立即切回 `normal(0)` 静止态 | **Evidence**: **`[Verified]`** `SongSelectionCell.csb` (`unlock`) | **Broadcast Usage**: `Pick & Ban` 解禁 / 隐藏曲目开启闪效

### ANIM-005 — `CharacterPreviewLayer Entrance`
- **Animation ID**: `ANIM-005` | **Name**: `CharacterPreviewLayer Entrance`
- **Original Scene**: 搭档预览页 | **Trigger**: 打开预览层 (`in: 0..90f`)
- **Initial State**: 立绘右偏 `700->640`，背景条拉伸倍缩放 `Scale [4.0, 2.5]` | **Final State**: 立绘归位 `x=640`，`title_back` 收缩至 `[2.52, 1.6]`
- **Duration**: `1500ms` (90 frames) | **Delay**: `0ms` | **Easing**: `Cubic_EaseOut`, `Quad_EaseOut`, `Quart_EaseOut`, `Sine_EaseOut`
- **Keyframes**: `character` (`0→40f`, `667ms`), `close` (`0→25f`, `417ms`), `title_back` (`0→30f`, `500ms`)
- **Transform**: `Position`, `RotationSkew`, `Scale` | **Opacity**: `255 -> 191` (`close`) / `0 -> 255` | **Mask / Clip**: 视口边界
- **Layer Order**: `darken < character < title_back < 描述文本` | **Dependencies**: `CharacterPreviewLayer.csb`, `UI-0350`
- **Interruption**: 关闭立即退场 | **Evidence**: **`[Verified]`** `CharacterPreviewLayer.csb` | **Broadcast Usage**: `Player Introduction` 选手/搭档定妆滑入

### ANIM-006 — `LoadingOverlay Diamond Spinner Loop`
- **Animation ID**: `ANIM-006` | **Name**: `LoadingOverlay Diamond Spinner Loop`
- **Original Scene**: 全局加载旋转遮罩 | **Trigger**: 等待请求期间循环运行 (`0..50f`)
- **Initial State**: `spinner` (`activity_icon.png`) 缩放 `0.8`, 角度 `0°` | **Final State**: 脉冲旋转一周期循环并保持 `alpha=76` 半透暗幕
- **Duration**: `833ms` (50 frames @ `1.0x`) | **Delay**: `0ms` | **Easing**: `Expo_EaseIn`, `Expo_EaseOut`, `Linear`
- **Keyframes**: `Sprite_11` (静态背景 `f0`), `spinner` (`0→50f`: 含 3 个关键帧控制呼吸旋停节奏)
- **Transform**: `AnchorPoint`, `Position`, `RotationSkew`, `Scale` | **Opacity**: `alpha=76` 底幕 + `spinner` 脉动 | **Mask / Clip**: 全屏
- **Layer Order**: `Sprite_11 < spinner < text` | **Dependencies**: `LoadingOverlay.csb`, `UI-0459` | **Interruption**: 请求完成直出淡消
- **Evidence**: **`[Verified]`** `LoadingOverlay.csb` | **Broadcast Usage**: `Waiting Screen` / 赛果同步中轻量等待标

### ANIM-007 — `PauseOverlay Multiplayer/In-Game Entry`
- **Animation ID**: `ANIM-007` | **Name**: `PauseOverlay Multiplayer/In-Game Entry`
- **Original Scene**: 暂停/联机断线遮罩 | **Trigger**: 按下暂停或断线 (`in: 0..30f`)
- **Initial State**: 文字与按钮缩小/透明 | **Final State**: `Scale 0.6666 -> 1` 弹入并定位 `x=332.8 / 640 / 947.2`
- **Duration**: `500ms` (30 frames) | **Delay**: `0ms` | **Easing**: `Cubic_EaseOut`
- **Keyframes**: `pauseText`, `resumeButton`, `retryButton`, `quitButton`
- **Transform**: `Position`, `Scale`, `RotationSkew` | **Opacity**: `0 -> 255` | **Mask / Clip**: 全屏暗化阴影
- **Layer Order**: `darken < pause_backing < pauseText < buttons` | **Dependencies**: `PauseOverlay.csb`, `UI-0181..0185`, `UI-0416`, `UI-0426`
- **Interruption**: Resume 点击立刻撤销 | **Evidence**: **`[Verified]`** `PauseOverlay.csb` | **Broadcast Usage**: 比赛暂停提示 / 选手断线警报带

### ANIM-008 — `SideDialog Drawer Slide In/Out`
- **Animation ID**: `ANIM-008` | **Name**: `SideDialog Drawer Slide In/Out`
- **Original Scene**: 侧滑抽屉弹窗 | **Trigger**: `in` (`0..30f`), `out` (`30..55f`)
- **Initial State**: `sidedialog_top` 于 `x=-100`, `sidedialog_bottom` 于 `x=500`（延迟 10f 启动） | **Final State**: Top 抵达 `x=0`、Bottom 抵达 `x=605.3`
- **Duration**: **`667ms`** (`30 frames @ 60fps * speed 0.75`，退场 `out` 为 `556ms`) | **Delay**: `sidedialog_bottom` 延迟 **10 frames (`222ms`)** 启动
- **Easing**: `Linear`, `Sine_EaseOut` | **Keyframes**: 双段非同步交叉进场 | **Transform**: `Position`, `Scale`, `RotationSkew` | **Opacity**: `0 -> 255`
- **Mask / Clip**: 屏幕边界 | **Layer Order**: `sidedialog_bottom_3 < sidedialog_top_1 < 内容` | **Dependencies**: `SideDialog.csb`, `UI-0380`, `UI-0381`
- **Interruption**: 重触发取消 `out` 计时器并插值回拉 `in` | **Evidence**: **`[Verified]`** `SideDialog.csb` (特别实测 `action.speed = 0.75`!) | **Broadcast Usage**: `Tournament Bracket` / `Song Pool` 侧边抽屉细节框

### ANIM-009 — `GameEnd Clear Banner Strike & Exit`
- **Animation ID**: `ANIM-009` | **Name**: `GameEnd Clear Banner Strike & Exit`
- **Original Scene**: 通关瞬间全屏演出 | **Trigger**: 演奏结束 (`end: 0..50f`, `out: 50..80f`)
- **Initial State**: 上下条纹距屏幕上下外延 (`y=500` / `y=190`) 错开 | **Final State**: `stripeBottom` 从 `x=980,y=190` 对角扫至 `x=640,y=270`；`mid` 菱形 (`10..75f`) 与 `clearImage` (`20..75f`) 显隐
- **Duration**: `833ms` (`end`: 50f; 退场 `out`: `500ms`) | **Delay**: `mid` +`167ms` (10f)、`clearImage` +`333ms` (20f)
- **Easing**: `Cubic_EaseOut`, `Linear`, `Quad_EaseIn`, `Quad_EaseOut`, `Sine_EaseOut`
- **Keyframes**: `Sprite_8` (0→50f), `back` & `stripeTop/Bottom` (0→40f), `mid` (10→75f), `clearImage` (20→75f)
- **Transform**: `Position`, `RotationSkew`, `Scale`（`back` Scale 2.5→1.3） | **Opacity**: `0 -> 255 -> 0` | **Mask / Clip**: 横贯屏幕中间带
- **Layer Order**: `Sprite_8 < back < stripeTop/Bottom < mid < clearImage` | **Dependencies**: `GameEnd.csb`, `UI-0220..0223`, `UI-0271..0278`
- **Interruption**: 退场结束无缝移交 `Results` 场景 | **Evidence**: **`[Verified]`** `GameEnd.csb` (24 条时间轴) | **Broadcast Usage**: 单局结束 (`LIVE` -> `RESULT`) 胜利横幅

### ANIM-010 — `Results Screen Staggered Cascade`
- **Animation ID**: `ANIM-010` | **Name**: `Results Screen Staggered Cascade`
- **Original Scene**: 单曲结算主页 | **Trigger**: 进入结算自动播放 (`in: 0..215f`)
- **Initial State**: 曲绘、判定数、历史高分与分差偏移淡出 | **Final State**: 四阶段瀑布式定格（曲绘/大Pure -> Far -> Lost -> 历史对比/评级）
- **Duration**: `3583ms` (215 frames @ 60fps * `1.0x`) | **Delay**: 每档严格 **+5 frames (`+83.3ms`)** 递增
- **Easing**: `Cubic_EaseOut`, `Linear`, `Quad_EaseOut`, `Quint_EaseOut`
- **Keyframes（验证 Timeline 时序）**:
  - `T+0ms (0→25f)`: `hpNode`, `songImage`, `maxComboCountLabel`, `perfectCountLabel` (`dx=-20px`, `Quad_EaseOut` `417ms`)
  - `T+83ms (5→30f)`: `nearCountLabel` (Far) (`417ms`)
  - `T+167ms (10→35f)`: `missCountLabel` (Lost) (`417ms`)
  - `T+1583ms (95→120f)`: `pastScoreLabel` (`417ms`)
  - `T+1750ms (105→130f)`: `scoreDiffLabel` (`417ms`)
- **Transform**: 仅短距水平平移 (`20..60px`) | **Opacity**: `0 -> 255` | **Mask / Clip**: 全屏容器
- **Layer Order**: `results_bg < res_banner < res_scoresection < song/judgements < grade/clearType` | **Dependencies**: `Results.csb`, `UI-0229..0233`, `UI-0241`, `UI-0254`, `UI-0260`
- **Interruption**: 点击立刻全部落定至 `f215` 终态 | **Evidence**: **`[Verified]`** `Results.csb` (40 条时间轴) | **Broadcast Usage**: `Result Screen` 逐段揭示（直播推荐浓缩 `pastScore` 延迟至 `750ms` 内以保持紧凑）

### ANIM-011 — `Course Mode Results Cascade`
- **Animation ID**: `ANIM-011` | **Name**: `Course Mode Results Cascade`
- **Original Scene**: 段位模式结算 | **Trigger**: 段位完赛 (`in: 0..215f`) | **Initial/Final State**: 4 曲联奏卡随主结算节奏 (`3583ms`) 展开
- **Duration**: `3583ms` (215 frames) | **Delay**: `0ms` | **Easing**: `Linear` | **Keyframes**: 与 `Results.csb` 时帧框对称（独立子节点由父层及 C++ 调度）
- **Transform**: `None`（容器驱动） | **Opacity**: `Inherited` | **Mask / Clip**: 全屏容器 | **Layer Order**: `banner < 4-song cards < 总分与徽章`
- **Dependencies**: `Results_CourseMode.csb`, `UI-0248..0252`, `UI-0258` | **Interruption**: 同 `ANIM-010`
- **Evidence**: **`[Verified]`** `Results_CourseMode.csb` | **Broadcast Usage**: `Match Result` BO3/BO5 多局总结视图

### ANIM-012 — `Anomaly / AlterEgo Unlock Reveal`
- **Animation ID**: `ANIM-012` | **Name**: `Anomaly / AlterEgo Unlock Reveal`
- **Original Scene**: 异象解锁演出 | **Trigger**: 达到解锁条件 (`start 0..20f`, `unlock 20..50f`)
- **Initial State**: 百分比数字 (`Scale 1.0`) 与锁态文本居中 | **Final State**: 白幕叠加闪烁 (`242->255`)，`percent` 放大至 **`1.6x`**，`label_unlocked` 替换淡入
- **Duration**: `500ms` (unlock: 30 frames) | **Delay**: `label_unlocked` 自 `f30` (+`167ms`) 启动 | **Easing**: `Cubic_EaseOut`, `Quad_EaseOut`, `Linear`
- **Keyframes**: `label_lost` (`20→30f`), `overlay` (`20→40f`), `percent` (`20→40f`: `1.0->1.6`), `label_unlocked` (`30→50f`)
- **Transform**: `Scale 1.0 -> 1.6` | **Opacity**: 白幕闪光 `242 -> 255 -> 0` | **Mask / Clip**: 全屏遮罩
- **Layer Order**: `anomaly_unlock_bg < jacket < overlay < percent < labels` | **Dependencies**: `AnomalyUnlock.csb`, `UI-0234..0236`
- **Interruption**: 单次触发支持强制跳过 | **Evidence**: **`[Verified]`** `AnomalyUnlock.csb` (18 条时间轴) | **Broadcast Usage**: `Grand Final` 决赛曲揭晓脉冲 / `Champion` 瞬态白光揭示

### ANIM-013 — `WorldResult Step & Progress Cascade`
- **Animation ID**: `ANIM-013` | **Name**: `WorldResult Step & Progress Cascade`
- **Original Scene**: 世界模式步数总结 | **Trigger**: World 结算 (`0..245f`)
- **Initial State**: 背景缩放 `1.2613`、透明度 `32`；旋转方形 `spinsquare` `-180°` | **Final State**: 缩放回 `1.0`、透明度 `255`、颜色微调 `#FFFFFF -> #E284E2`、`spinsquare` 旋至 `+225°`
- **Duration**: `4083ms` (245 frames, 56 条时间轴) | **Delay**: `spinsquare` `167ms` (f10 启动) | **Easing**: `Cubic_EaseOut`, `Quad_EaseOut`, `Sine_EaseInOut`, `Sine_EaseOut`, `Linear`
- **Keyframes**: `label_memoryboost` / `world_result_bg_6` (`0→245f`), `spinsquare` (`10→245f`, `-180°->225°`, `3916ms`)
- **Transform**: `Scale`, `RotationSkew` (`405°` 总旋角), `CColor` | **Opacity**: `32 -> 255` | **Mask / Clip**: 面板区域
- **Layer Order**: `底板 < spinsquare < 数值加成行` | **Dependencies**: `WorldResult.csb`, `UI-0391` | **Interruption**: 支持点击直跳终态
- **Evidence**: **`[Verified]`** `WorldResult.csb` | **Broadcast Usage**: 小组积分/胜场累加进度可视化

### ANIM-014 — `Finale Overview Major & Minor Node Transitions`
- **Animation ID**: `ANIM-014` | **Name**: `Finale Overview Major & Minor Node Transitions`
- **Original Scene**: 终章多阶段节点状态跃迁 | **Trigger**: 进度阶段切换 (`initialLoopToStage1` 240..435f 等共 8 段)
- **Initial State**: `initialLoop` (`0..240f`) | **Final State**: 过渡至下一 stageLoop（`black_half` 旋转 `-20°`、碎片外扩、`particles` 缩放 `1.0->1.05`）
- **Duration**: `3250ms` (195 frames @ `1.0x`) | **Delay**: `0ms` | **Easing**: `Cubic_EaseInOut`, `Cubic_EaseOut`, `Quad_EaseOut`, `Sine_*`, `Linear`
- **Keyframes**: `bg`, `black_half`, `black_particles`, `black_shard_1..3` 等 12 层同步展开 (`240→435f`)
- **Transform**: `Position`, `RotationSkew` (`-20°` / `+5°`), `Scale` | **Opacity**: `0 -> 255` | **Mask / Clip**: 节点中心辐射圈
- **Layer Order**: `bg < particles < shards < black/white_half` | **Dependencies**: `FinaleOverviewMajorNode.csb` | **Interruption**: 按状态枚举即时对齐至目标 Loop
- **Evidence**: **`[Verified]`** `FinaleOverviewMajorNode.csb` (67 条时间轴) | **Broadcast Usage**: `Grand Final` 决赛阶段动态主题背景环

### ANIM-015 — `Diagonal Crystal Beam Scene Sweep`（`scene_beam_transition.fsh`）
- **Animation ID**: `ANIM-015` | **Name**: `Diagonal Crystal Beam Scene Sweep`
- **Original Scene**: 场景间 45° 斜向高能光束扫屏转场 | **Trigger**: C++ 引擎推入 `uniform float u_progress`
- **Initial State**: `u_progress` 在屏幕左侧外，待显画面全透明 | **Final State**: 对角光束扫过整个画面并揭示目标场景
- **Duration**: **`Original: Unknown`**（由 C++ 传参控制）；**`Proposed Web: 620ms`** | **Delay**: `0ms`
- **Easing**: **`Original: Unknown`**；**`Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000)`**
- **Keyframes**: 连续 `u_progress: -1.2 -> +2.2`（全覆盖屏幕空间 `screenPos.y ∈ [0, 1]`）
- **Transform & GLSL 精确公式（`[Verified]` `scene_beam_transition.fsh#L21-L67`）**:
  - `y = gl_FragCoord.y / u_resolution.y`
  - 波纹扰动：`ySin = 0.5 * (sin(y * 50.0) * 0.05 + sin(y * 70.0) * 0.05)`
  - **`45°` 斜线坐标**：`targetX = u_progress + ySin + (2.0 * y - 1.0)`
  - 与光束距离：`dist = distance(min(targetX, screenPos.x), targetX)`；`dist < 0.05` 时计算亮条衰减 `barA = 1.0 - pow(distance(dist, 0.025) / 0.025, 0.65)` 并混入纯白强光。
- **Opacity**: 光束前沿前 (`x > targetX + 0.05`) `sample *= 0.0` 全透，扫过后 `1.0` | **Mask / Clip**: 片元光束距离遮罩
- **Layer Order**: 全屏场景 FBO 顶层 | **Dependencies**: `assets/img/scene_beam_transition.fsh`
- **Interruption**: 将 `u_progress` 直接推至终点并退出绘制 | **Evidence**: **`[Verified]`** 片元数学公式（C++ 总时长未公开故记 `Unknown`）
- **Broadcast Usage**: **Arcaea 赛事最高辨识度独有转场（区分于 Phigros 斜切黑块）**，`Opening -> Song Pool -> Match -> Result` 全屏转场

### ANIM-016 — `Flowing Mask Glow Shimmer`（`sprite_mask_exact.fsh`）
- **Animation ID**: `ANIM-016` | **Name**: `Flowing Mask Glow Shimmer`
- **Original Scene**: UI 卡片与高亮边框微光流动 | **Trigger**: 连续帧渲染 `CC_Time[1]` 更新
- **Initial/Final State**: `u_glowmask` 沿 X 轴连续漂移 (`uvAmountPerSecond = -0.005`, 200 秒一个满纹理周期) 并叠加 2D 噪声扰动 `glowSample * (noise² * 0.35)`
- **Duration**: Continuous Loop (`200s/cycle`) | **Delay**: `0ms` | **Easing**: `linear` | **Keyframes**: 无离散帧，片元着色器连续求值
- **Transform**: 纹理 UV 慢速滚动 + 对角采样 (`timeAdj = CC_Time[1] * 0.25`) | **Opacity**: `u_exactmask.r` 裁剪叠加
- **Mask / Clip**: 精确通道遮罩 | **Layer Order**: 高亮卡片顶层微光 | **Dependencies**: `assets/img/sprite_mask_exact.fsh`
- **Interruption**: OBS `visibilityState === 'hidden'` 或 `prefers-reduced-motion` 下暂停 RAF / CSS 动画
- **Evidence**: **`[Verified]`** `assets/img/sprite_mask_exact.fsh#L69-L89` | **Broadcast Usage**: 第一名金卡 `UI-0283`、`Grand Final` 框低功耗流光呼吸

### ANIM-017 — `Vertical Linear Reveal Wipe`（`glitch_image_in.fsh`）
- **Animation ID**: `ANIM-017` | **Name**: `Vertical Linear Reveal Wipe`
- **Original Scene**: 曲绘与角色卡自上而下显影 | **Trigger**: `u_progress: 0.0 -> 1.2` | **Initial/Final State**: 全透 -> `100%` 显露
- **Duration**: **`Original: Unknown`**；**`Proposed Web: 480ms`** | **Delay**: `0ms` | **Easing**: `linear`
- **Keyframes**: `u_progress` 线性推入，沿 Y 轴形成 `20%` 高度羽化带 | **Transform**: 无几何位移 | **Opacity**: `0 -> 1` 垂直擦除
- **Mask / Clip**: Web 中可用 CSS `mask-image: linear-gradient(to bottom, #000 p-20%, transparent p)` 低耗平替 | **Layer Order**: 目标曲绘层
- **Dependencies**: `assets/img/glitch_image_in.fsh` | **Interruption**: 立即设置 `progress = 1.2` 完成显影
- **Evidence**: **`[Verified]`** `assets/img/glitch_image_in.fsh#L12-L29` | **Broadcast Usage**: `Song Pool` 新曲封面揭示、`Player Intro` 立绘扫入

### ANIM-018 — `Chromatic Aberration & Glitch Pulse`
- **Animation ID**: `ANIM-018` | **Name**: `Chromatic Aberration & Glitch Pulse`
- **Original Scene**: 异象与终曲色散抖动 | **Trigger**: 事件脉冲触发 | **Initial/Final State**: R/B 偏移 `0` -> 多倍频三角波 `(6, 16, 19, 27 rad/s)` 乘积三维调制错位后归零
- **Duration**: Continuous / Event-gated；**`Proposed Web burst: 320ms`** | **Delay**: `0ms` | **Easing**: 谐波正弦周期
- **Keyframes**: `chromatic_abo_time_shift.fsh` 输出 `0.05` 最大偏移；`deinos_glitch.fsh` 中心设置 **`safeRadius = 0.5`** 保护中心主体可读
- **Transform**: 仅 R/B 偏移采样或轻量 `text-shadow` 错位 | **Opacity**: 暗部同步压暗 `*= (1.0 - amount * 0.5)` | **Mask / Clip**: 仅画面边缘生效
- **Layer Order**: 顶层后处理或局部文字节点 | **Dependencies**: `chromatic_abo_time_shift.fsh`, `deinos_glitch.fsh`, `glitch_modular.fsh`
- **Interruption**: 瞬时置强度为 `0`；严格受 `prefers-reduced-motion` 关闭 | **Evidence**: **`[Verified]`** GLSL 源码
- **Broadcast Usage**: 仅限 `Grand Final` 揭晓瞬间（320ms 脉冲，禁止常驻闪烁以防止直播编码掉码率或光敏不适）

### ANIM-019 — `Interlocking Dual-Chevron Shutter Transition` (`TransitionShutter`)
- **Animation ID**: `ANIM-019` | **Name**: `Interlocking Dual-Chevron Shutter Transition`
- **Original Scene**: 场景间左右菱形尖角对开/闭合快门转场 | **Trigger**: 切换选曲/入曲/结算由原生 `TransitionShutter` 类调度
- **Initial State**: `UI-0438` (`shutter_l.png`) 停驻左屏外、`UI-0440` (`shutter_r.png`) 停驻右屏外 | **Final State**: 向中央咬合封闭全屏 (`COVERED`) 停驻换页后再反向滑开
- **Duration**: **`Original: Unknown`**（封装于 `libcocos2dcpp.so`）；**`Proposed Web: 420ms close + 120ms hold + 420ms open = 960ms`** | **Delay**: `0ms`
- **Easing**: **`Original: Unknown`**；**`Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000)` 关门 / `cubic-bezier(0.645, 0.045, 0.355, 1.000)` 开门**
- **Keyframes (`Timeline`)**: `[CLOSING: 0..420ms]` -> `[COVERED_SWAP: 420..540ms]` -> `[OPENING: 540..960ms]`
- **Transform**: 纯水平 `translateX` | **Opacity**: 不透明实底遮蔽 (`1.0`) | **Mask / Clip**: `~60°` 左右互补大尖角拼接缝
- **Layer Order**: 最高层 `z-index: 9000` | **Dependencies**: `libcocos2dcpp.so`, `UI-0438..0441`
- **Interruption**: 支持 Epoch 抢占闭门，绝不半路卡死或留出拼接缝 | **Evidence**: **`[Observed]`** C++ 类名及静态双门贴图均真实确认；运行毫秒数为直播 **`Proposed`**
- **Broadcast Usage**: **全局场景切换 & OBS Stinger 转场主力**

### ANIM-020 — `Song List Scroll & Difficulty Selector Switch`
- **Animation ID**: `ANIM-020` | **Name**: `Song List Scroll & Difficulty Selector Switch`
- **Original Scene**: 选曲表滚动高亮与难度切换 | **Trigger**: 选定曲目改变或难度切至 PST/PRS/FTR/BYD/ETR
- **Initial State**: 普通底图 `UI-0022` 与 `UI-0027` (`596×226`) | **Final State**: 左移高亮并切换 `_selected` 边角 `UI-0045`；选至 BYD/ETR 时 Tab 展宽为 `760px` (`UI-0026`)
- **Duration**: **`Original: Unknown`**；**`Proposed Web: 240ms`** | **Delay**: `0ms` | **Easing**: **`Original: Unknown`**；**`Proposed Web: cubic-bezier(0.215, 0.610, 0.355, 1.000)`**
- **Keyframes**: `240ms` 状态互切与外框淡入 | **Transform**: `translateX(-18px) scale(1.03)` | **Opacity**: 高亮边框 `0 -> 1` | **Mask / Clip**: `61.36°` 斜切卡片
- **Layer Order**: `常规列 < 当前选中条 < 难度切换悬浮组` | **Dependencies**: `DifficultySelector.csb`, `SongSelectionCell.csb`, `UI-0022..0027`, `UI-0045`, `UI-0094..0103`
- **Interruption**: Web Animations API `.cancel()` 最新目标覆写 | **Evidence**: **`[Inferred]`** 依据 CSB 节点差宽与多态贴图归纳 | **Broadcast Usage**: `Song Pool` / `Pick & Ban` / `Song Preview` 选区聚焦

### ANIM-021 — `Broadcast Score Rollup & Score Diff Pulse`（直播工程设计）
- **Animation ID**: `ANIM-021` | **Name**: `Broadcast Score Rollup & Score Diff Pulse`
- **Original Scene**: 直播端结算分数递增与实况反超差值闪烁（参考 `Results.csb` 与 `MultiplayerInGameLayer.csb` 格式化规则扩展）
- **Trigger**: 进入结算或实况比分化为新领先状态 | **Initial/Final State**: `00'000'000` -> `09'984'120`；差值标签 `+00'123'456` 脉冲强调
- **Duration**: **`Proposed Web: 900ms (rollup) + 280ms (diff pulse)`** | **Delay**: `150ms` | **Easing**: **`cubic-bezier(0.165, 0.840, 0.440, 1.000)` (`Quart_EaseOut`)**
- **Keyframes**: `requestAnimationFrame` 插值数字递增 + `transform: scale(1 -> 1.08 -> 1)` | **Transform**: 数字无抖动位移 (`tabular-nums`) | **Opacity**: `0 -> 1` | **Mask / Clip**: 无
- **Layer Order**: 计分卡片最顶文字层 | **Dependencies**: `Results.csb`, `MultiplayerInGameLayer.csb`, `UI-0230..0231`, `UI-0295`
- **Interruption**: 新分推入时自当前可视显示数值继续插值 | **Evidence**: **`[Proposed]`**（数字格式为 **`[Verified]`**）
- **Broadcast Usage**: `Live Scoreboard`、`Result Screen`、`Match Result`

### ANIM-022 — `Broadcast Match Countdown & Faceted Song Draw Roulette`（直播工程设计）
- **Animation ID**: `ANIM-022` | **Name**: `Broadcast Match Countdown & Faceted Song Draw Roulette`
- **Original Scene**: 融合参考系统 `countdown.js` / `selection-roulette.js` 与 Arcaea 棱镜美学的赛事专属演出
- **Trigger**: 主控端推入服务器对齐时间戳 `targetEpochMs` 与抽取结果
- **Initial/Final State**: 倒计时闭门遮挡 -> `3 · 2 · 1 · START` 45° 菱形脉动 -> 开门展露采集卡；抽曲由 16 步减速切换至终选曲目
- **Duration**: **`Proposed Web: 4700ms (Countdown) / 2305ms per roll (Song Draw)`** | **Delay**: `0ms` | **Easing**: `Cubic_EaseOut` / STEP 步进减速 `[70..320ms]`
- **Keyframes**: `[0..500ms 棱镜闭门]` -> `[500..4200ms 菱形倒数]` -> `[4200..4700ms 开门揭示]` | **Transform**: 水平快门 + 45° 菱形中心脉冲 (`scale 0.8 -> 1.15 -> 1.0`) | **Opacity**: `0 -> 1 -> 0`
- **Mask / Clip**: 菱形蒙版与全屏快门遮罩 | **Layer Order**: 全屏最高覆盖层 (`z=10000`) | **Dependencies**: `ref_repo` 同步时钟协议、`UI-0388..0389`, `UI-0438..0441`
- **Interruption**: 接收取消事件即清空覆层；OBS 重刷按 `serverNow()` 自动跳至准确时间余量 | **Evidence**: **`[Proposed]`**
- **Broadcast Usage**: `Match Preparation` 开赛倒计时、`Song Draw` 随机轮盘抽曲
