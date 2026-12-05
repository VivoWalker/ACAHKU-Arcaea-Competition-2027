# Arcaea 7.3.1c UI 组件系统与图层拆解 (`05-UI-Components.md`)

> 本文档对应 `WP-04`，严格依据 `research/parsed/csb_parsed.json`（`199` 份 CSB 布局源码）、`research/parsed/component_probe.txt`、`research/DESIGN_TOKENS.css` 与 `asset_pack/ASSET_MANIFEST.json` 中已视觉核查的 `UI-xxxx` ID，对 **16 类经实证确认的核心界面与 UI 组件** 按第 5.3 节 **9 项必答维度** 逐一拆解。

---

## 组件总览与 Mermaid 层级结构图

```mermaid
flowchart TB
    Root["Arcaea UI Component Hierarchy"] --> Nav["全局导航与框架: C01 MainMenu / C02 TopBar / C16 Dialog&SideDialog"]
    Root --> Select["选曲决策域: C03 SongSelection / C04 PackSelect / C05 SongCell / C06 DiffSelector"]
    Root --> Player["选手资料域: C07 ScoreDisplay / C08 PotentialBadge / C09 PlayerInfoCard"]
    Root --> Play["游玩与实时域: C10 GameplayHUD / C11 PauseOverlay / C14 LinkPlayMultiplayer"]
    Root --> Result["结算与演播域: C12 ResultScreen&GameEnd / C13 Ranking&Grade / C15 LoadingScreen"]
```

---

## C01. 主菜单 (`Main Menu`)

1. **组件用途**：承载游戏一级功能入口（游玩、故事、段位、联机、活动、任务）、全局体力条与左右非对称背景玻璃透视构图。
2. **原游戏使用场景**：启动过场结束后常驻入口层（`assets/layouts/mainmenu/MainMenu.csb`）。
3. **组成元素**：底图（`bg_select_light/dark.jpg`）、玻璃碎晶 overlay、斜切长条主按钮（Music Play / Story / Course / Network / More）、左下/右上斜置活动棱形按钮（Event / Missions / World）与 `stamina_node` 体力胶囊。
4. **对应素材及来源路径**：
   - `UI-0304` `main_musicplay.png` (629×175)、`UI-0338` `main_musicplay_pressed.png` (`assets/layouts/1080/mainmenu/`)
   - `UI-0303` `main_course.png` (726×175)、`UI-0335..0337`（Normal/Disabled/Pressed）
   - `UI-0305` `main_network.png` (381×174)、`UI-0339..0340`
   - `UI-0361..0363` `main_story*.png` (635×175)、`UI-0358..0360` `main_more*.png` (406×174)
   - `UI-0302` `main_button.png` (492×150) 及 `UI-0333..0334`
   - `UI-0331..0332` `event_button_purple*.png` (319×319)、`UI-0329..0330` `event-parallel*.png` (174×174)
   - `UI-0003` `new_badge.png` (119×120)、`UI-0412` `main_glass.png` (1458×820)、`UI-0414` `mainmenu_left.png` (1006×965)
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `MainMenu.csb` 设计画布 `1280×720`；按钮自上而下阶梯斜排列：`soloButton` (`y=492`), `storyButton` (`y=387`), `course_button` (`y=279`), `networkButton` (`y=175`)，右端呈 `~61°` 向左递增退让。
   - 文字使用 `GeosansLight@56` (`#FFFFFF`)，事件计时标签 `L2-Regular@23` (`5d 2h`)，体力计数 `Exo-SemiBold@26`。
6. **图层结构**：`[z0 bg_select_*]` -> `[z1 main_glass / mainmenu_left]` -> `[z2 event_node / missions_node 菱形挂件]` -> `[z3 Staggered Buttons (solo -> story -> course -> network)]` -> `[z4 new_badge / stamina_node]`。
7. **不同交互状态下的变化**：具备独立 `normal`、`_pressed`（内发光加深或反白边框）与 `_disabled`（低饱和灰阶）三态贴图（如 `UI-0335`..`UI-0337`）。
8. **推荐的 HTML/CSS 实现方式**：使用 Flexbox 竖向菜单列 + 逐行左偏移 `margin-left`，单键以 `--arc-clip-chamfer-panel` 切角并附加 `--arc-backdrop-blur`、`border: 1px solid var(--arc-border-glass)` 与 `mix-blend-mode: screen` 内高光伪元素。
9. **赛事直播适用场景**：**`Opening`、`Waiting Screen`、`Intermission` 导航/节目菜单栏**（可替换为赛事模块：Match Info / Song Pool / Bracket / Live Overlay，保留斜切阶梯视觉）。

---

## C02. 全局顶部栏 (`Top Bar`)

1. **组件用途**：跨页面常驻信息顶栏，显示当前所在页面标题、网络状态/同步状态、碎片/源韵强化及设置按钮。
2. **原游戏使用场景**：主菜单、选曲、联机等除游戏内以外的全部核心界面（`assets/layouts/topbar/TopBar.csb`）。
3. **组成元素**：白透光横向长底条、状态胶囊条、云同步图标、设置六边形按钮与双数值六边形按钮。
4. **对应素材及来源路径**：
   - `UI-0001` `top_bar_bg.png` (1561×69, `assets/layouts/topbar/top_bar_bg.png`)
   - `UI-0005..0008` `top_button*.png` (147×74)、`UI-0009..0010` `top_button_settings*.png`、`UI-0011..0012` `top_button_special*.png`、`UI-0013` `top_button_sync_failed.png`
   - `UI-0002` `cloud_sync.png` (64×64)、`UI-0004` `settings.png` (31×31)、`UI-0170` `status_bg.png` (232×28)、`UI-0161..0164` `fragstack-*.png`、`UI-0171..0172` `top-bar-stamina*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `TopBar.csb` 容器 `1280×300`，核心横条位于顶部 `y=300.5`、`1561×69`；左侧 `titleLabel` (`L2-Regular@24`, `#351827`)，中段 `statusLabel` (`L2-Semibold@22`, `#666666`)，右侧三颗对称六角切边按键（青 `#006BAA` `UI-0005`、紫灰 `#6B5072` `UI-0009`、粉紫 `#872160` `UI-0007`）。
6. **图层结构**：`[z1 top_bar_bg 白条]` -> `[z2 status_bg 凹槽]` -> `[z3 top_button* 六边形徽标]` -> `[z4 Exo-SemiBold@20 白字数值与图标]`。
7. **交互状态**：覆盖 `normal`、`_pressed`、`_disabled` (`top_button_disable_solid.png` `UI-0006`)、满溢 `max` (`UI-0007`) 与同步失败警报态 `sync_failed` (`UI-0013`)。
8. **HTML/CSS 实现**：固定顶部栏 `height: 64px`（1080p 安全缩放），内嵌三块 `clip-path: polygon(18px 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0 50%)` 六角状态徽章。
9. **赛事直播适用场景**：**全部赛前/赛间场景顶部赛事状态栏**（展示当前轮次如 `SEMIFINAL BO5`、`LIVE` 状态、当前比分比 2:1 及服务器同步指示灯）。

---

## C03. 选曲主视图容器 (`Song Selection`)

1. **组件用途**：组织左侧排行榜/曲绘焦点区、顶部过滤检索条、随机选曲旋钮及右侧可滚动曲目列。
2. **原游戏使用场景**：单人与多人模式音乐选曲主舞台（`assets/layouts/songselect/*.csb`、`ScoreHeader.csb`）。
3. **组成元素**：主题背景、搜索栏、排序开关、全部曲目按钮、随机曲目菱形卡与局部排行榜卡。
4. **对应素材及来源路径**：
   - `UI-0410` `bg_select_dark.jpg`、`UI-0411` `bg_select_light.jpg` (1920×1440)
   - `UI-0028..0029` `button_all_songs*.png` (426×115)、`UI-0049..0050` `songfilter-filter-button*.png` (399×127)
   - `UI-0051..0052` `songfilter-search-bar*.png` (568×55)、`UI-0070..0072` `sort_button*.png` (349×91)
   - `UI-0056..0059` `random*.png` (143×143) & `random_banner.png` (439×48)、`UI-0053` `hscenter.png` (562×562)
   - `UI-0030` `scorelist_bg.png` (490×445)、`UI-0031` `scorelist_header.png` (346×56)
5. **布局、颜色、字体及几何参数**：双栏不对称划分——左区承载曲绘框、难度选项卡与历史排行（`ScoreHeader.csb` 文字 `L2-Regular@20`, `#503B56`），右区承载斜切曲目单元格流与底部筛选条；主题背景随 Light/Conflict 动态切换。
6. **图层结构**：`[z0 bg_select_*]` -> `[z1 bg_glow_*]` -> `[z2 左曲绘/scorelist 面板 + 右 ListView 容器]` -> `[z3 筛选/随机悬浮控件]`。
7. **交互状态**：`random` 含 default / `-pressed` / `-selected` 三态；`sort_button` 含左/右半区按下状态（`lpressed`/`rpressed`）；筛选激活呈高对比高亮描边。
8. **HTML/CSS 实现**：`1920×1080` 双栏 CSS Grid (`grid-template-columns: 760px 1fr; gap: 36px; padding: 88px 64px 48px`)，右侧滚动视口通过 `overflow: hidden` 实现单行平滑位移动画。
9. **赛事直播适用场景**：**`Song Pool`、`Pick & Ban`、`Song Draw` 核心舞台容器**。

---

## C04. 曲包选择视图 (`Song Pack Selection`)

1. **组件用途**：按章节/系列分类展示曲包立体长卡，呈现曲包通关（CLR）/全连（FR）/理论（PM）统计数。
2. **原游戏使用场景**：`PackSelectCell.csb`（横排斜列曲包墙）。
3. **组成元素**：曲包外框、限定标识、顶部统计角标、曲包锁、分类竖向分割线、切包/返回按钮。
4. **对应素材及来源路径**：
   - `UI-0088..0093` `pack.png` (309×559), `pack_selected.png`, `pack_cutout_pressed.png`, `pack_top.png` (252×158), `pack_epilogue*.png`
   - `UI-0075..0079` `folder_singles*.png` (442×525), `folder_singles_info_button*.png` (142×91), `folder_smallpack_selected.png`
   - `UI-0080..0086` `pack_selector_restriction.png`, `pack_swap_button*.png` (107×97), `song_currentpack*.png` (439×173)
   - `UI-0400`, `UI-0403..0407` `divider_story/sidestory/collab/free/variety.png` (110×457)
5. **布局、颜色、字体及几何参数（`[Verified]`）**：`PackSelectCell.csb` 单卡 `309×559`，顶部标题 `Exo-Medium@27`，统计数字 `Exo-SemiBold@24` + 标签 `Exo-SemiBold@14` (`FR/PM`, `CLR`, `ALL`)，`LIMITED` 标签条 `230×35`（`Exo-Medium@18`）。
6. **图层结构**：`[z0 pack.png]` -> `[z1 packImage 曲包插画]` -> `[z2 pack_top.png + stats 文字]` -> `[z3 lock_icon / new_badge / limited_button]`。
7. **交互状态**：未选中微暗；选中态切换为白色发光内框 `UI-0091` (`pack_selected.png`)；锁定曲包叠加暗化蒙版与锁徽标 `UI-0060`。
8. **HTML/CSS 实现**：等比竖卡阵列配合 `border: 2px solid` 与 `box-shadow` 发光状态类 `.is-selected`，无需加载海量原图即可展现赛事曲库分区。
9. **赛事直播适用场景**：**`Song Pool` 按段位/主题包分组陈列**（如 `GROUP A: MAIN STORY` / `FINAL TIEBREAKER POOL`）。

---

## C05. 曲目列表条目与曲绘卡 (`Song Cell & Detail`)

1. **组件用途**：在选曲列表中展示单曲曲名、难度颜色角标、定数、评级、Clear Type、解锁态及高精度曲绘衬底。
2. **原游戏使用场景**：`SongSelectionCell.csb` 列表单元格与左侧大图展示区。
3. **组成元素**：左侧难度色角、主体斜切右侧长条、侧边主题三角切片、选中亮片、曲绘背板、锁定灰遮罩与外发光。
4. **对应素材及来源路径**：
   - `UI-0014..0018` `song_cell_corner_0..4.png` (167×105)、`UI-0019..0021` 主题角标、`UI-0038..0040`
   - `UI-0022..0025` `song_cell_right*.png` (819×184)、`UI-0041..0044` special/world 变体
   - `UI-0045..0046` `song_cell_selected_piece*.png` (127×187 选中左亮折边)
   - `UI-0064..0069` `song_jacket_back_*.png` (522×523 曲绘菱角衬底)、`UI-0433` `jacket_glow.png`
   - `UI-0060..0061` `song_cell_lock*.png`、`UI-0054..0055` `locked_jacket*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `SongSelectionCell.csb`：难度角 `120×73` 贴左侧 `x=0, y=31`，定数 `Exo-Medium@46` (`#E9E9E9`) + `+` 号 `@35`；右侧信息底条 `819×184`，歌名 `L2-Regular@24` (`#FFFFFF`)；右侧 `335` 与 `414` 横坐标并排放置 `gradeImage` 与 `clearImage` (`110×110`)。
6. **图层结构**：`[z0 cellRight]` -> `[z1 difficulty_corner + side_corner]` -> `[z2 jacket / new_tag]` -> `[z3 selectedPiece 选中折角 + 文本与迷你评级]` -> `[z4 lockedOverlay]`。
7. **交互状态**：普通、选中（叠加白边折角 `UI-0045` 与整体位移左突）、BYD 红黑异化态（`UI-0023/0024`）、Banned/锁定态（`UI-0060` 锁 icon）。
8. **HTML/CSS 实现**：`--arc-clip-slash-card` 左右斜切条、`background` 左侧以 18px 难度色带替代重图纹理，状态切换通过 CSS `.is-picked` / `.is-banned` / `.is-selected` 一键控制。
9. **赛事直播适用场景**：**`Song Pool` 选曲表、`Pick & Ban` 条目状态（Pick/Ban 变色与划线锁头 `UI-0060`）、`Song Preview` 曲绘主卡**。

---

## C06. 难度选择器 (`Difficulty Selector`)

1. **组件用途**：切换 Past (0)、Present (1)、Future (2)、Beyond (3) 与 Eternal (4) 五档难度，并包裹对应难度成绩信息。
2. **原游戏使用场景**：`DifficultySelector.csb` 选曲左区中段、`MultiplayerReadyUpLayer.csb`、`assets/layouts/1080/diffselect/`。
3. **组成元素**：背板斜切长条、四/五档交互难度徽章与右侧小定数标、结算页面 Max Recall 难度角标。
4. **对应素材及来源路径**：
   - `UI-0094..0103` `difficulty_selector_0..4*.png` (`293x124`, `218x124`, `209x124`)
   - `UI-0113..0128` 全部锁定 (`_locked`) 与隐藏 (`_hidden`) 状态变体
   - `UI-0026` `song_score_tab-byd.png` (760×226)、`UI-0027` `song_score_tab.png` (596×226)、`UI-0047..0048` locked 态
   - `UI-0104..0112` `diff-pst/prs/ftr/ins*.png` (112×112) & `diff-panel.png` (508×121)
   - `UI-0129..0134` `max-recall-*.png` (391×110)、`UI-0135..0139` `color-diff-*.png`、`UI-0145..0148` `tag-difficulty-*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `DifficultySelector.csb` 揭示 3/4 槽与 5 槽自适应宽度：常规 `bg = 596×226`，当歌曲含 Beyond/Eternal 时切换 `bg_byd = 760×226`（宽度增加 **+164px**）；各档定数采用 `Exo-Medium@32` (`#FFFFFF`)；对应 5 档语义色 `--arc-diff-pst/prs/ftr/byd/etr`。
6. **图层结构**：`[z0 bg / bg_byd 底托]` -> `[z1 diff_0..4 横向错位叠放胶囊]` -> `[z2 定数数字 label]` -> `[z3 选中态外发光描边]`。
7. **交互状态**：每档严格具备 `base`、`selected`（边框加亮饱满）、`locked`（灰暗加锁）与 `hidden`（占位暗格）最多 4 种独立贴图。
8. **HTML/CSS 实现**：Flex 横排负左间距斜切页签，激活档通过 `transform: translateY(-4px) scale(1.04)` + 对应 `--arc-diff-*` 光晕突出。
9. **赛事直播适用场景**：**`Song Preview`、`Pick & Ban`（选定特定难度，如锁定 FTR/BYD）、`Match Preparation` 与 `Result Screen` 难度指示**。

---

## C07. 分数与精确计数面板 (`Score Display`)

1. **组件用途**：高对比度呈现单局 8 位撇号格式化得分、NEW BEST / HIGH SCORE 标识、Pure/Far/Lost 三项判定精确统计。
2. **原游戏使用场景**：`Results.csb`、`DifficultySelector.csb` 成绩卡区域。
3. **组成元素**：分数主底板（常规/破纪录/Beyond/Parallel）、统计暗卡、PURE/FAR/LOST 计数标签行与 Max Recall 角标。
4. **对应素材及来源路径**：
   - `UI-0230` `res_scoresection.png` (691×394)、`UI-0231` `res_scoresection_high.png` (HIGH SCORE 态)、`UI-0265` `res_scoresection_beyond.png` (776×431)、`UI-0266` `res_scoresection_parallel.png`
   - `UI-0232` `result_stats_bg.png` (833×413)、`UI-0267..0268` easy/hard 变体
   - `UI-0260` `pure-count.png` (249×45)、`UI-0241` `far-count.png` (248×43)、`UI-0254` `lost-count.png` (248×43)
   - `UI-0228` `grade_diamond_back.png` (66×66)、`UI-0246` `grade_diamond_back_light.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - 主分数区色调 `#473355` (`--arc-surface-result-plum`)，字号 `60–68px`，数字格式 `09'984'120`；三项判定采用精确语义色 `--arc-judge-pure: #7E74A2`、`--arc-judge-far: #A67259`、`--arc-judge-lost: #957885`。
6. **图层结构**：`[z0 result_stats_bg / res_scoresection]` -> `[z1 HIGH SCORE 横标 / Max Recall 标签]` -> `[z2 分数大字 + Pure/Far/Lost 行]`。
7. **交互状态**：破个人/赛事新高时由 `UI-0230` 切换为高亮白光框 `UI-0231`；直播实况比分新增超前/落后呼吸描边（`--arc-diff-lead-outline: #BD2D2D`）。
8. **HTML/CSS 实现**：半透明暗梅紫棱镜容器 + `tabular-nums` 动态滚动数字渲染函数 `formatArcaeaScore()`（`ANIM-021`）。
9. **赛事直播适用场景**：**`Live Scoreboard`、`Result Screen`、`Match Result`**。

---

## C08. Potential 潜力值菱形徽章 (`Potential Badge`)

1. **组件用途**：以等级梯度分色、星级角标的 `45°` 菱形徽章展现选手实力段位，以及赛后潜力值升降动画。
2. **原游戏使用场景**：全局顶栏玩家头像旁、`CardLayer.csb`、`RatingChange.csb`。
3. **组成元素**：0–7 级潜力值外框（含双星/三星特殊框）、内部数值文字、`rating_up/keep/down` 结算大菱形。
4. **对应素材及来源路径**：
   - `UI-0151..0158` `rating_0.png` .. `rating_7.png` (119×119; rating_7 为 79×79)
   - `UI-0159` `rating_lowiro.png` (119×119 官方特殊框)
   - `UI-0261..0264` `rating_down.png`, `rating_keep.png`, `rating_off.png`, `rating_up.png` (236×237 / 118×119)
   - `UI-0253` `keeptext.png` (90×33)、`UI-0259` `potentialtext.png` (139×30)
5. **布局、颜色、字体及几何参数（`[Verified]`）**：`RatingChange.csb` 内潜力值变化文本 `+ 3.68` 采用 `Exo-SemiBold@38` (`#FFFFFF`)；评级框为标准 `45°` 对角菱形（`--arc-angle-diamond`），0~7 级依次由青蓝->翠绿->亮紫->深紫->深红->单星玫红->双星流紫->三星红紫框递增。
6. **图层结构**：`[z0 rating_up/keep 光环或 rating_x 菱钻底图]` -> `[z1 potentialtext / 数值]` -> `[z2 星标角饰]`。
7. **交互状态**：区分 Hidden/OFF (`UI-0263`) 及 0–7 段位分级色；赛后区分上升/保持/下降三态。
8. **HTML/CSS 实现**：直接复用 `UI-0151..0158` 作选手资料卡固定段位标，或用纯 CSS 45° 双层边框渐变菱形配合白字星号复刻。
9. **赛事直播适用场景**：**`Player Introduction`、`Match Introduction`、`Tournament Bracket` 选手实力标签**。

---

## C09. 选手信息与名片系统 (`Player Info & Profile Card`)

1. **组件用途**：集中呈现选手昵称、搭档菱形头像、段位 Banner、UID、好友互关或队伍归属。
2. **原游戏使用场景**：`CardLayer.csb` 档案页、`MultiplayerLobby` 房间列表、`MultiplayerInGameLayer.csb`。
3. **组成元素**：条形名片底板、45° 搭档头像框、Banner 阴影蒙版、好友行、队伍铭牌与互关/段位标签。
4. **对应素材及来源路径**：
   - `UI-0149` `char_diamond.png` (129×129)
   - `UI-0150` `personalcard-basic.png` (601×105)、`UI-0160` `roomplayer-basic.png` (708×111)
   - `UI-0165..0169` `Friend-Bar.png` (3840×96), `Mutual-Tag.png` (78×78), `namecard-profile.png`, `namecard-profile-pressed.png`, `namecard-private.png` (748×185)
   - `UI-0173..0175` `usercell_shape*.png`、`UI-0397..0398` `card_overlay_diamond*.png` (68×67)
   - `UI-0317..0319` `button_friend_add*.png`、`UI-0341` `Remove.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `CardLayer.csb`：`username` (`GeosansLight@30` `#263642`), `userid` (`GeosansLight@15`), CLEAR/FR/PM 统计数字 (`Exo-SemiBold@20` `#FFFFFF`)。
   - `MultiplayerInGameLayer.csb`：玩家名 `GeosansLight@27` (`#EEE7EF`) 嵌入斜切条左侧搭配 `char_diamond` (`UI-0149`)。
6. **图层结构**：`[z0 personalcard / namecard 底条]` -> `[z1 队伍色斜标]` -> `[z2 char_diamond + 选手头像]` -> `[z3 昵称 / Seed 位 / PTT 菱形徽章]`。
7. **交互状态**：Profile 可展开/隐私折叠 (`UI-0167` private)、普通/选中高亮态、Online/Disconnected 标识。
8. **HTML/CSS 实现**：`display: grid; grid-template-columns: 96px 1fr auto` 组合左切角头像与斜切右侧信息区，完全兼容 OBS 低三分之一字幕条（Lower Third）。
9. **赛事直播适用场景**：**`Player Introduction`、`Match Introduction`、`Gameplay Overlay` 选手名牌条、`Match Preparation`**。

---

## C10. 游戏进行中 HUD (`Gameplay HUD`)

1. **组件用途**：游玩时左上角暂停与左下/右上角曲目信息、进度、准确率计数、3D 轨道及血量回忆率条展示。
2. **原游戏使用场景**：`IngameUILeft.csb`、`IngameUIRight.csb`、`HpBar.csb`。
3. **组成元素**：左上 Pause 斜角底座、右上曲绘+进度条+Pure/Far 实时角、垂直 Recall 血条、轨道背景与判定反馈星芒。
4. **对应素材及来源路径**：
   - `UI-0186..0187` `uileft*.png` (356×140)、`UI-0179..0180` `notecount-bottom.png` (202×84), `notecount-top.png` (271×84)
   - `UI-0195..0198` `hp_bar_clear/easy/grade/hard.png` (39×487)
   - `UI-0176..0178` `arc_left.png`, `arc_right.png`, `hold.png` (`extracted:ingame.plist` 256×1 色彩条)
   - `UI-0189..0194` `arc_body*.png`, `arc_cap.png`, `hit_far/lost/pure.png` (114×108)
   - `UI-0199..0202` `note*.png`、`UI-0207..0211` `track*.png`、`UI-0203..0206` `skill_trigger_bg*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `IngameUIRight.csb`：缩略曲绘 `90×90`，曲名 `L2-Regular@20`，曲师 `L2-Semibold@16`，难度 `FUTURE 10+` (`L2-Semibold@18`)，`pacemakerLabel` `AA` (`L2-Semibold@30`) + `Exo-Light@48` (`+`)，`pureLabel` / `farLabel` (`L2-Regular@18`)。`HpBar.csb` 垂直血条高度 `487px`，HP 数字 `Exo-SemiBold@20`。
6. **图层结构**：`[z0 轨道与底条]` -> `[z1 uiright/notecount 斜框]` -> `[z2 缩略曲绘与白字进度条]` -> `[z3 血条发光层]`。
7. **交互状态**：HP 达标/Clear (`hp_bar_clear.png` `UI-0195`)、Hard 扣血变色 (`UI-0198`)、Skill Trigger 横幅闪出（Light/Easy/Hard/Beyond 4 态）。
8. **HTML/CSS 实现**：直播端不重绘游戏音符，仅抽取其 **左上/右上斜角 HUD 外壳** + `notecount` 切角条结构作为实况双窗口外框（`Gameplay Overlay`）与实时分差角标。
9. **赛事直播适用场景**：**`Gameplay Overlay`、`Live Scoreboard`**（禁止遮挡选手真实采集画面的中央轨道与顶部判定线！）。

---

## C11. 暂停与断线警示层 (`Pause Overlay`)

1. **组件用途**：对局暂停或联机断线倒计时期间的居中斜切大横幅与安全确认控制区。
2. **原游戏使用场景**：`PauseOverlay.csb`。
3. **组成元素**：全屏压暗蒙版、全宽 1920px 横向斜切磨砂底板、`PAUSED` 标题与 Resume / Retry / Quit 三联键。
4. **对应素材及来源路径**：
   - `UI-0416` `pause_background_shadow.png` (1920×1110)、`UI-0426` `pause_background_shadow_multiplayer.png` (1920×1301)
   - `UI-0181..0182` `pause_backing*.png` (1920×660)、`UI-0183..0185` `resume_button*.png` (402×85)、`UI-0320` `button_pressed.png` (404×107)
5. **布局、颜色、字体及几何参数（`[Verified]`）**：`PauseOverlay.csb` 居中于 `(640, 360)`；`PAUSED` 使用 `Exo-Light@48`，按钮排布于 `x=332.8 / 640 / 947.2, y=292`（字 `L2-Regular@39`）；动画时长 `500ms` (`Cubic_EaseOut`, `ANIM-007`)。
6. **图层结构**：`[z0 darken 半透明黑幕]` -> `[z1 pause_backing 1920×660 全幅斜带]` -> `[z2 PAUSED 标题与三按钮 / 倒计时]`。
7. **交互状态**：普通暂停 vs 联机断线重连倒计时（`Exo-Regular@40`）、`resume_button` 普通/按下/禁用三态。
8. **HTML/CSS 实现**：全宽磨砂玻璃带 `width: 1920px; min-height: 360px` 配合 `--arc-ease-cubic-out` (`240ms–500ms`) 横幅展开。
9. **赛事直播适用场景**：**赛事技术暂停（Technical Pause）警告遮罩、选手断线状态提示与 `Intermission` 公告条**。

---

## C12. 单曲通关演出与结算总览 (`GameEnd & Result Screen`)

1. **组件用途**：奏完触发全屏斜条通关文字打击，随后展开全屏单曲结果总结页面。
2. **原游戏使用场景**：`GameEnd.csb` 与 `Results.csb`。
3. **组成元素**：全屏斜穿高光双条纹、旋转大型背景圆/菱形（`end_mid_*`）、通关横幅（`PURE MEMORY` / `FULL RECALL` / `TRACK COMPLETE` / `TRACK LOST`）、结果大底板、曲绘与分数判定区。
4. **对应素材及来源路径**：
   - `UI-0271..0278` `end_mid_c/f/ff/p.png` (1049×1049)、`end_stripe_top/bottom*.png` (1675×31)
   - `UI-0220..0223` `clear_fail/full/normal/pure.png` (839×77 / 837×103)、`UI-0237/0240/0242/0247/0257` `clear_type/*.png`
   - `UI-0233` `results_bg.png` (1920×1440)、`UI-0229` `res_banner.png` (1920×944)
   - `UI-0255..0256` `mid_button*.png` (335×100)、`UI-0344`/`UI-0308` `back*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `GameEnd.csb`：`50 frames` (`833ms`, `ANIM-009`) 条纹对向滑入居中打击、`end_mid` 缩放淡出。
   - `Results.csb`：`215 frames` (`3583ms`, `ANIM-010`) 梯次入场：歌曲标题 `L2-Regular@48` (`y=616.5`)、曲师 `L2-Regular@28` (`y=572.3`)、分数 `GeosansLight@60`、高分及三项判定依次延迟渐现。
6. **图层结构**：`[z0 results_bg]` -> `[z1 res_banner]` -> `[z2 中央大曲绘 + 分数卡 + 判定细节 + 评级与 Potential 变化]` -> `[z3 底部操作按钮]`。
7. **交互状态**：按 Clear 状态自动更换色系与光纹（`PURE MEMORY` 青蓝 `#2F737B` -> `FULL RECALL` 幻紫 `#93679B` -> `TRACK COMPLETE` 蓝灰 `#8E8BA8` -> `TRACK LOST` 暗红 `#843850`）。
8. **HTML/CSS 实现**：双栏 1080p 结算构图——左侧放 **赛事曲目大曲绘 + 难度角标**，右侧并排显示 **两位选手对比分数板、EX+/AA 评级徽章、Pure(大Pure)/Far/Lost 净胜分差**。
9. **赛事直播适用场景**：**`Result Screen`（单曲即时结算对比）、`Match Result`（轮次结算总结）**。

---

## C13. 排名卡与评级徽章系统 (`Ranking & Grade System`)

1. **组件用途**：展示 `EX+` 至 `D` 七档大/小评级视觉徽章，以及多人实时名次排名与冠亚季军高亮结果卡。
2. **原游戏使用场景**：`MultiplayerResultsContent.csb`、`assets/img/grade/`、`assets/layouts/multiplayer/results/`、`assets/img/ranking/`。
3. **组成元素**：渐变/金属镶边立体字母评级、流光排名背条、名次菱盾徽章、左竖导轨、`YOU`/`HOST`/`HISCORE` 角标。
4. **对应素材及来源路径**：
   - `UI-0212..0219`, `UI-0224..0227` `a/aa/b/c/d/ex/explus.png`（大图 `229x111` 与 `mini/*` `110x110`）
   - `UI-0283..0286` `resultcard_01..04.png` (`01` 为加宽金辉冠军卡 `623x115`，`02..04` 为 `422x103`)
   - `UI-0279..0282` `glow-bronze/gold/purple/silver.png` (247×92)
   - `UI-0287/0294` `top_rank_bg*.png` (408×85)、`UI-0288..0296` `1-position.png` (77×77), `position-1.png` (66×93), `pos-above.png` (465×42), `winning_backchip.png` (605×132), `top-rank-icon.png`, `you-tag.png`, `result-leftrail.png`
   - `UI-0297..0301` `notif_host_icon.png`, `tag-host-*`, `tag_hiscore.png`, `tag_pb.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：`MultiplayerResultsContent.csb` 内排名卡名 `GeosansLight@64`，小分 `Exo-Medium@18` `"00'000'000"`；金/银/铜/紫四色对应 `--arc-rank-1st..4th`（`#C09B3B`, `#969BA3`, `#C16F42`, `#8C5485`）；第一名 `resultcard_01` 宽度较 2~4 名宽 **+201px**，形成自然主次落差。
6. **图层结构**：`[z0 result-leftrail + resultcard_01..04]` -> `[z1 x_glow 流光尾焰]` -> `[z2 选手头像/名字/分数]` -> `[z3 迷你评级+通关徽章]`。
7. **交互状态**：第一名自动触发金色 `glow-gold` 闪烁及加长背卡，`YOU` 标签突出本端选手，赛中反超时触发 `winning_backchip` 脉冲。
8. **HTML/CSS 实现**：排名卡列采用弹性过渡宽度 + 排名流光背景渐变（线性渐变模拟 `UI-0279..0282`），支持实时位置插值上下重排动画。
9. **赛事直播适用场景**：**`Leaderboard`、`Match Result`、`Award Ceremony`、`Tournament Bracket` 晋级高位卡、`Live Scoreboard` 名次角标**。

---

## C14. Link Play 联机大厅、投票与选曲同步 (`Link Play / Multiplayer`)

1. **组件用途**：组织多人联机房间状态、房号隐藏、上一轮歌曲展示条、选曲投票与全员加载等候提示。
2. **原游戏使用场景**：`MultiplayerLobbyBanner.csb`、`MultiplayerReadyUpLayer.csb`、`MultiplayerInGameLayer.csb`。
3. **组成元素**：宽幅房间面板底、棱角投票歌曲卡、全员匹配同心菱形动画器、准备/跳过投票按钮、联机信号图标。
4. **对应素材及来源路径**：
   - `UI-0385` `backsheetwide.png` (1668×1030)、`UI-0384` `backing_room-code.png`, `UI-0386` `banner_bg_shape.png` (684×133), `UI-0387` `card-myparty.png`
   - `UI-0390` `shape-mask.svg` (1116×386 精确斜角矢量底)、`UI-0394` `side-accent.png` (135×758)
   - `UI-0388..0389`, `UI-0393` `search-inner/mid/outer-diamond.png` (`111`/`336`/`741`)、`UI-0382..0383` `search-player-banner/highlight`
   - `UI-0032..0036` `song-backing*.png`, `song-container*.png`, `song-vote-backing.png`
   - `UI-0345..0347` `btn-ready*.png`, `UI-0342..0343` `skip-vote*.png`, `UI-0442..0443` `ingame-loadingstrip/waiting-shadow`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：`MultiplayerReadyUpLayer.csb` 右下倒计时 `Exo-Regular@48` (`10`) + 提示 `L2-Regular@22`；`MultiplayerLobbyBanner.csb` `Last Played` (`L2-Semibold@14`) + 曲名 (`L2-Regular@30`)；`MultiplayerInGameLayer.csb` 等候条 `Waiting for players to load..` (`L2-Semibold@22`)。
6. **图层结构**：`[z0 backsheetwide / bg_select_dark]` -> `[z1 shape-mask + 投票选曲格]` -> `[z2 player1..3_nodes]` -> `[z3 Ready / Countdown]`。
7. **交互状态**：下载歌曲进度、Ready/Unready 切换、Vote 已投选中态、Random 盲盒格 (`UI-0034`)。
8. **HTML/CSS 实现**：直接作为 **赛事 `Match Preparation`、`Song Draw` 与 `Waiting Screen` 联机大厅视觉原型**——居中 3 层旋转菱形（`UI-0388/0389/0393`）配实时同步倒计时。
9. **赛事直播适用场景**：**`Song Draw`（同心棱形抽签焦点）、`Pick & Ban`、`Match Preparation`、`Waiting Screen`**。

---

## C15. 启动加载与下载进度 (`StartScreen & Loading Screen`)

1. **组件用途**：承载低成本资源校验动画、双层斜切棱形进度条与开屏多阶段玻璃碎裂入场特效。
2. **原游戏使用场景**：`StartScreen.csb`、`LoadingOverlay.csb`、`DownloadNode.csb`、`assets/startup/download/1080/`。
3. **组成元素**：中央菱形脉冲转动核（`activity_icon`）、长条进/退斜端进度条组、确认/取消斜切按键、lowiro 与 Arcaea 启动徽标。
4. **对应素材及来源路径**：
   - `UI-0459` `activity_icon.png` (97×146)、`UI-0461` `saving.png` (45×45)
   - `UI-0446..0452` `bar-accent.png`, `bar-empty.png` (1673×11), `bar-full.png`, `bar-progress-diamond.png` (34×34), `bar-progress-tail.png`, `bar-shadow.png`, `bar-under-accent.png`
   - `UI-0453..0458` `cancel-button*.png`, `confirm-button*.png`, `download-backing.png` (2560×663), `failed-backing.png`
   - `UI-0460` `lowiro_white.png`, `UI-0462..0463` `start_icon.png`, `start_wreath.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `LoadingOverlay.csb` 含 `50 frames` (`833ms`, `ANIM-006`) 循环动画，`activity_icon` 配 `Expo_EaseIn` / `Expo_EaseOut` 旋转缩放，文本 `L2-Regular@26` (`#0B2C4F`)。
   - `StartScreen.csb` 含 `loading` (0→54f) 与超长 `intro` (`16083ms`, 59 条时间轴, `ANIM-002`)，驱动双层 `main_glass` 碎裂扩展。
6. **图层结构**：`[z0 半透明白/暗幕 + download-backing]` -> `[z1 bar-empty + bar-full 进度条 + bar-progress-diamond 游标]` -> `[z2 activity_icon 旋转体 + 提示文本]`。
7. **交互状态**：加载脉冲循环、下载成功切换 Confirm、失败切换 `failed-backing` 警示红区（`UI-0458`）。
8. **HTML/CSS 实现**：以 `UI-0459` 复现 CSS `@keyframes` 旋转闪烁等待图标；用 `UI-0447..0449` 逻辑写成纯 CSS `width` / `transform: scaleX()` 赛前倒计时进度条。
9. **赛事直播适用场景**：**`Waiting Screen`（倒计时进度条与菱形动态标）、`Opening`（主玻璃爆裂入场参考）、`Match Preparation` 资源同步等待**。

---

## C16. 模态弹窗、侧边抽屉与异常解锁演出 (`Dialog, SideDialog & AnomalyUnlock`)

1. **组件用途**：系统信息确认弹窗、自右侧或顶部斜切划出的侧边栏、以及全屏高戏剧张力的隐藏/决赛解锁揭晓条。
2. **原游戏使用场景**：`Dialog.csb`、`SideDialog.csb`、`AnomalyUnlock.csb`。
3. **组成元素**：带顶栏与大底板的弹窗面板、单/双按钮切角脚部、极陡斜切侧边面板、全幅异常横幅与光爆图层。
4. **对应素材及来源路径**：
   - `UI-0378..0379` `dialogbase.png` (801×691), `dialogtop.png` (801×159)
   - `UI-0380..0381` `sidedialog_bottom.png` (219×541), `sidedialog_top.png` (756×964)
   - `UI-0314..0316` `button_dual*.png` (395×58)、`UI-0321..0322` `button_secondary*.png`、`UI-0326..0328` `button_single*.png` (788×58)
   - `UI-0234..0236` `anomaly_lost.png`, `anomaly_unlock_bg.png` (1560×572), `anomaly_unlocked.png` (842×101)
   - `UI-0430..0431` `burst.png` (1286×1286), `burst_blue.png`、`UI-0417..0418` `pulse_mask*.png`
5. **布局、颜色、字体及几何参数（`[Verified]`）**：
   - `Dialog.csb` 容器 `800×800`，标题 `L2-Semibold@30`，按钮文案 `L2-Regular@30`。
   - `SideDialog.csb` 以 `speed=0.75x` 播放 `in` (0→30f, `40 frames = 667ms`, `ANIM-008`) 与 `out` (30→55f)，高速斜切滑入。
   - `AnomalyUnlock.csb` 居中 `anomaly_unlock_bg` (1560×572)，中央大百分比 `GeosansLight@100` (`67%`)，`unlock` 段落时长 `500ms` (`ANIM-012`)。
6. **图层结构**：`[z0 backdrop-darken]` -> `[z1 burst 放射光]` -> `[z2 dialogbase / anomaly_unlock_bg]` -> `[z3 标题与曲绘 / 百分比大字]`。
7. **交互状态**：`Dialog` 具备单键确认/双键确认（Yes/No）及禁用态；`AnomalyUnlock` 具备 `start` (丢失/蓄力) 与 `unlock` (脉冲闪白揭示) 双阶段。
8. **HTML/CSS 实现**：`SideDialog` 是赛事 **`Player Introduction` 与突发公告侧滑抽屉** 的最佳原型；`AnomalyUnlock` + `burst.png` 是 **`Grand Final` 决赛曲公布与 `Award Ceremony` 冠军揭晓** 的现成舞台骨架。
9. **赛事直播适用场景**：**`Grand Final`、`Song Draw` 最终开奖定格、`Award Ceremony`、`Ending` 致谢卡、`Match Preparation` 选手通知抽屉**。
