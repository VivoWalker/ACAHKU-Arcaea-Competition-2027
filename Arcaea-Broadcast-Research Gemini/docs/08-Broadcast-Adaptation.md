# Arcaea 赛事直播 19 场景视觉与工程适配方案 (`08-Broadcast-Adaptation.md`)

> 本文档对应 `WP-07`（第 9 节），**禁止直接沿用 Phigros 风格（`15°` 黑块 / Saira / Challenge Mode）**，结合参考系统工程骨架与 `asset_pack/ASSET_MANIFEST.json`、`research/ANIMATION_CATALOG.json` 中的真实资产 ID，对 **19 个赛事直播场景**按全部 **9 项必答要点**逐一适配。
>
> **统一可读性与授权红线**：1920×1080 下任何正文字号不低于 `24px`（`--arc-text-body-sm`）；所有引用的 `UI-xxxx` 原始位图素材均属 **`lowiro limited` 版权所有**，公开直播或开源分发时须以 `research/DESIGN_TOKENS.css` 等价 **CSS3 `clip-path` + SVG 几何矢量 + OFL 字体 (`Exo 2`/`Jost`/`Noto Sans SC`)** 替代（以下第 9 条简记其合规处理）。

---

## 场景适配全局优先级概览表

| 场景序号与名称 | 赛事阶段 | 核心优先级 | 主推荐主题 | 主转场机制 |
|---|---|---|---|---|
| 1. `Opening` / 2. `Waiting Screen` | 赛前暖场 | **P0** | Conflict / Light | `ANIM-019` 快门 / `ANIM-015` 光束 |
| 3. `Player Introduction` / 4. `Match Introduction` | 对阵亮相 | **P0** | Conflict | `ANIM-008` / `ANIM-019` |
| 5. `Song Pool` / 6. `Song Draw` / 7. `Pick & Ban` / 8. `Song Preview` | 选曲与 BP | **P0** | Light / Conflict | `ANIM-019` + `ANIM-022` |
| 9. `Match Preparation` / 10. `Gameplay Overlay` / 11. `Live Scoreboard` | 实况比赛 | **P0** | Conflict | `ANIM-022` + `#capture-mask` |
| 12. `Result Screen` / 13. `Match Result` | 赛后结算 | **P0** | Conflict / Light | `ANIM-009` + `ANIM-010` |
| 14. `Tournament Bracket` / 15. `Leaderboard` / 16. `Intermission` | 赛程间歇 | **P1** | Conflict / Colorless | `ANIM-019` |
| 17. `Grand Final` / 18. `Award Ceremony` / 19. `Ending` | 决赛闭幕 | **P1–P2** | **Beyond** / Gold | `ANIM-012` / `ANIM-015` |

---

## 1. Opening（开场演出）
1. **参考原游戏界面**：`StartScreen.csb` 标题屏幕与 `MainMenu.csb` 棱镜玻璃布局。
2. **推荐 UI 素材**：`UI-0412` (`main_glass.png`), `UI-0410` (`bg_select_dark.jpg`), `UI-0430` (`burst.png`), `UI-0391` (`triangle.png`), `UI-0001` (`top_bar_bg.png`)；辅助开屏徽标参照 `UI-0462` / `UI-0463`（仅本地原型参照，公开赛事更换为赛事自有 Logo）。
3. **推荐动画**：`ANIM-002`（多段碎晶与标题揭示，浓缩为 3.2s）、`ANIM-015`（45° 对角高频光束切出）、`ANIM-016`（边框微光）。
4. **布局及图层**：全屏 1920×1080 居中视觉轴：`z0` `UI-0410` 暗紫极光底图 -> `z1` `UI-0412` 碎裂玻璃透视与 `UI-0430` 放射柔光 -> `z2` 中心 45° 棱钻赛事标志 + 届次副标题（`Exo 2` 56px） -> `z3` 顶部赛事 `TopBar`。
5. **出现与退出转场**：淡入+碎晶扩散开场；退出执行 `ANIM-019` 棱镜双门合拢转往 `Waiting Screen` 或 `Match Introduction`。
6. **参考项目整合**：对应 `scene: 'start'`；订阅 `/overlay` `state` 事件与 `branding` 持久化层（`[data-motion-branding]`）。
7. **复用 vs 重设计**：碎晶透视与 `61.36°` 斜切标题框可直接复现视觉结构；须 **删除** `UI-0460` (`lowiro_white.png`) 与双主角立绘以替换为赛事方自有 Logo。
8. **难度 / 性能 / 优先级**：低难度 / 轻 GPU 合成 / **P0**。
9. **未确认授权素材**：`UI-0410`, `UI-0412`, `UI-0430`, `UI-0462/0463` 均为 `lowiro` 官方美术；公开赛播需改为赛事自主 SVG 棱镜纹理。

## 2. Waiting Screen（等待画面与倒计时）
1. **参考原游戏界面**：`TopBar.csb`、`LoadingOverlay.csb`、`DownloadNode.csb` 进度条、`MultiplayerReadyUpLayer.csb` 倒计时角。
2. **推荐 UI 素材**：`UI-0411` (`bg_select_light.jpg`) / `UI-0410` (`bg_select_dark.jpg`), `UI-0459` (`activity_icon.png`), `UI-0447..0450` (`bar-empty/full/progress-diamond/tail.png`), `UI-0001` (`top_bar_bg.png`), `UI-0170` (`status_bg.png`), `UI-0388..0389` (`search-inner/mid-diamond.png`)。
3. **推荐动画**：`ANIM-001`、`ANIM-006`（菱形旋停脉冲）、`ANIM-016`（边光微动）。
4. **布局及图层**：双栏 16:9 安全区：`z0` 主题背景 + 柔和压暗 -> `z1` 左上赛事 Logo 与 `UI-0001` 顶条 -> `z2` 中央旋转菱形计时器 + 下场预告轮播卡（`UI-0022`）+ 底部 `bar-*` 进度横条 -> `z3` 右侧轻量备战选手名片（`UI-0150`）。
5. **出现与退出转场**：切入自 `ANIM-019`；切出至下一场对阵建议使用 `ANIM-015` 45° 光束扫屏揭示。
6. **参考项目整合**：对应 `*-waiting` 场景及 `/overlay` 服务器校时 `countdown-sync`；同时挂载 `media-warmup.js` 静默解码下场曲绘。
7. **复用 vs 重设计**：菱形旋标与斜角进度条直观复用；须重设计长计时大数字排版（`tabular-nums` 68px 倒数分秒）。
8. **难度 / 性能 / 优先级**：低 / 极低 CPU / **P0**。
9. **未确认授权素材**：`UI-0410/0411/0459` 属官方图形；Web 版可用 CSS rotated square + gradient progress bar 全矢量等价替换。

## 3. Player Introduction（选手介绍）
1. **参考原游戏界面**：`CardLayer.csb`、`CharacterPreviewLayer.csb`、`SideDialog.csb`、`MultiplayerInGameLayer.csb`。
2. **推荐 UI 素材**：`UI-0150` (`personalcard-basic.png`), `UI-0169` (`namecard-profile.png`), `UI-0149` (`char_diamond.png`), `UI-0151..0158` (`rating_0..7.png`), `UI-0380..0381` (`sidedialog_bottom/top.png`), `UI-0390` (`shape-mask.svg`), `UI-0429` (`unlock_shadow.png`)。
3. **推荐动画**：`ANIM-005`（选手形象与斜条错峰飞入）、`ANIM-008`（侧滑抽屉 `667ms` 进出）、`ANIM-017`（立绘/定妆照自上而下显影）。
4. **布局及图层**：`z0` 主题底板或采集摄像头画面（开孔 `#capture-mask`） -> `z1` `UI-0381` 左侧陡斜切个人资料面板 -> `z2` `UI-0149` 45° 菱形头像 + `UI-0157` Potential 星级徽章 -> `z3` 选手 ID、过往战绩、代表单曲与种子序号（`UI-0150` 风格卡片）。
5. **出现与退出转场**：整体遵循 `ANIM-008` 侧边抽屉斜入 / 反向滑出，或与 `ANIM-019` 配合。
6. **参考项目整合**：消费 `publicState().players[i]` 与选人游标；支持 Lower-Third 半屏叠置于摄像头视频之上。
7. **复用 vs 重设计**：`45°` 菱形头像与 PTT 星级框是灵魂识别点；原游戏 `CardLayer` 存在 15px 小字号 (`#263642`)，直播端必须放大至 `32–48px` 高对比白字。
8. **难度 / 性能 / 优先级**：中 / 低 / **P0**。
9. **未确认授权素材**：`UI-0151..0158` Potential 星钻框、`UI-0150`/`0169` 属游戏原生美术；`UI-0390` 为尺寸几何基准，可纯 CSS 重绘菱形边框与 SVG 斜切底框规避授权风险。

## 4. Match Introduction（对阵展示与比赛轮次）
1. **参考原游戏界面**：`MultiplayerLobbyBanner.csb`、`MultiplayerReadyUpLayer.csb`、`GameEnd.csb` 居中对向斜线感。
2. **推荐 UI 素材**：`UI-0160` (`roomplayer-basic.png`), `UI-0150` (`personalcard-basic.png`), `UI-0386` (`banner_bg_shape.png`), `UI-0388..0389` (`search-inner/mid-diamond.png`), `UI-0390` (`shape-mask.svg`), `UI-0394` (`side-accent.png`), `UI-0430` (`burst.png`)。
3. **推荐动画**：`ANIM-019`（中轴对撞展示）、`ANIM-003`（左右双侧不对称按钮/铭牌滑入）、`ANIM-016`（中心 VS 菱形流动辉光）。
4. **布局及图层**：1920×1080 左右对向斜劈 VS 构图：`z0` Light(左青 `#50A0A0`) vs Conflict(右紫 `#7547A1`) 双极分屏渐变 -> `z1` 左右对称 `shape-mask` 斜切大铭牌卡（Player A vs Player B，含 PTT / 头像 / 种子号） -> `z2` 正中心 `45°` `VS` 发光棱钻（叠 `UI-0430`）与轮次横幅（`QUARTERFINAL / BO5`）。
5. **出现与退出转场**：通过 `ANIM-019` 门缝中心对齐后向两侧推开 VS 双方卡，退出以 `ANIM-015` 对角扫屏衔接进曲库或比赛准备。
6. **参考项目整合**：消费 `currentMatch` (`roundLabel`, `bestOf`, `players[0..1]`, `scoreA:scoreB`)。
7. **复用 vs 重设计**：光暗阵营色彩天生契合 1v1 蓝红/光暗对抗视角，完美替代参考仓库无对比度的通用深紫 VS 卡。
8. **难度 / 性能 / 优先级**：中 / 低 / **P0**。
9. **未确认授权素材**：背景与菱形光效如使用 `UI-0160`/`0430` 需授权；可用纯 CSS 双斜切渐变与 SVG 中心棱镜框替代。

## 5. Song Pool（曲池展示）
1. **参考原游戏界面**：`SongSelectionCell.csb`、`PackSelectCell.csb`、选曲界面左栏难度 tab 与右侧目录列。
2. **推荐 UI 素材**：`UI-0014..0018` (`song_cell_corner_0..4.png`), `UI-0022` (`song_cell_right.png`), `UI-0023` (`song_cell_right_beyond.png`), `UI-0027` (`song_score_tab.png`), `UI-0094..0103` (`difficulty_selector_0..4.png`), `UI-0400/0403..0407` (`divider_*.png`), `UI-0411` (`bg_select_light.jpg`)。
3. **推荐动画**：`ANIM-020`（聚焦条目位移高亮）、`ANIM-017`（封面依次自上而下显影）。
4. **布局及图层**：横屏多列（如 `2×4` 或 `3×3` 斜切卡片网格，禁止单一长列表遮挡屏幕导致定数字体过小）：`z0` 主题背景 -> `z1` 顶部曲池分类 `divider` 条 -> `z2` 单曲槽卡（左侧 `UI-0014..0018` 难度定数角标 + 方正曲绘 + `UI-0022` 斜切右侧歌名/曲师/定数如 `FTR 10+`）。
5. **出现与退出转场**：`ANIM-019` 进入并按 `83ms` 交错显露曲池卡；退场 `ANIM-015`。
6. **参考项目整合**：读取 `tournament.songPool[]` 数组渲染，支持导播/主持人勾选过滤池子。
7. **复用 vs 重设计**：难度色标和斜切单元格 100% 沿用游戏识别基因；须将一列纵滑列表重排为 1920×1080 大格子高可读曲池网格，确保 1080p 视频流里曲名/定数清晰可辨。
8. **难度 / 性能 / 优先级**：中 / 中（多图需配合 `media-warmup.js`） / **P0**。
9. **未确认授权素材**：`UI-0014..0027` 属原生美术及官方曲绘封面；曲池框架可用 CSS `--arc-clip-slash-card` + `--arc-diff-*` 完全重绘，官方曲绘需获赛方曲师/游戏使用许可。

## 6. Song Draw（随机选曲演出）
1. **参考原游戏界面**：`MultiplayerVoting`、`SongSelection` 随机按钮 (`random.png`) 与 `AnomalyUnlock.csb`。
2. **推荐 UI 素材**：`UI-0056..0059` (`random*.png`, `random_banner.png`), `UI-0032..0036` (`song-backing*/container*`), `UI-0388..0389`, `UI-0393` (`search-inner/mid/outer-diamond.png`), `UI-0430` (`burst.png`), `UI-0433` (`jacket_glow.png`), `UI-0467` (`songselect_random_256.jpg`), `UI-0470` (`voting_random_jacket.png`)。
3. **推荐动画**：**`ANIM-022`**（16 步减速高亮轮盘 `[70..320ms]` 共 `2305ms`）、`ANIM-012`（最终定格 `500ms` 脉冲闪白揭晓）、`ANIM-016`（选中微光）。
4. **布局及图层**：`z0` Conflict 暗调底图 -> `z1` 候选池横排/环形卡片阵，未中签呈低暗度 -> `z2` 中心 `UI-0388..0393` 三层棱钻焦点框与跳动光标框（`ANIM-022`）-> `z3` 中签瞬间全卡居中缩放 + 叠加 `UI-0430` 白光爆发 + 曲名与难度标定格。
5. **出现与退出转场**：主控发令直接激活 `Song Draw` 高亮槽位，无需破坏当前选曲池上下文；退场衔接 `Song Preview`。
6. **参考项目整合**：沿用参考系统 `selection-roulette.js` 的服务器确定性随机数种子 + `serverNow` 时间轴回放机制，保证 OBS 直播流与解说端绝对同步锁定同一首歌。
7. **复用 vs 重设计**：融合参考项目的防作弊时序轮盘工程 + Arcaea 随机盲盒纹理与 `AnomalyUnlock` 闪白高潮表现。
8. **难度 / 性能 / 优先级**：高 / 中 / **P0**。
9. **未确认授权素材**：`UI-0058/0430/0467/0470` 为游戏原图；抽曲焦点高亮可用纯 CSS 45° 发光边线及 SVG 随机“?”徽标代替。

## 7. Pick & Ban（选曲与禁用状态）
1. **参考原游戏界面**：`SongSelectionCell.csb` (`unlock`/`locked` 双态)、`MultiplayerLobby` 投票、主持人面板流程。
2. **推荐 UI 素材**：`UI-0022..0025` (`song_cell_right*.png`), `UI-0045` (`song_cell_selected_piece.png`), `UI-0060..0061` (`song_cell_lock*.png`), `UI-0032` (`song-backing-selected.png`), `UI-0104..0112` (`diff-*.png`), `UI-0145..0148` (`tag-difficulty-*.png`), `UI-0299` (`tag-host-player1.png`), `UI-0301` (`tag_pb.png`)。
3. **推荐动画**：`ANIM-004`（锁定/解锁动画 `417ms`，反向播放作 **BAN 落锁冲击**）、`ANIM-020`（聚焦条切换 `240ms`）。
4. **布局及图层**：左侧已选序列（Pick 1 / Pick 2 + Tiebreaker 槽），右侧待选曲池网格，顶部显示 BP 顺序（P1 BAN -> P2 BAN -> P1 PICK -> P2 PICK）：`z1` 歌曲条 -> `z2` 状态覆层：**BAN 态**压暗灰阶 + 红色斜纹删除带与锁图标 `UI-0060` + `BANNED BY P1`；**PICK 态**激活白紫折角 `UI-0045` + 选手色边线。
5. **出现与退出转场**：状态变更即时局部触发 `ANIM-004`，无需整页黑幕重刷；全员选完后 `ANIM-019` 转入 `Song Preview`。
6. **参考项目整合**：直接对应 `/host` 命名空间状态流与 `songSelection.phase` / `bans[]` / `picks[]`。
7. **复用 vs 重设计**：`lockedOverlay` + `song_cell_lock` 天生直观表达 Ban 禁用；须新增高对比 `P1 / P2` 归属色带与文字徽章防止观众混淆是谁 Ban 了曲目。
8. **难度 / 性能 / 优先级**：中 / 低 / **P0**。
9. **未确认授权素材**：`UI-0022..0025`, `UI-0060` 为原图；纯 CSS 灰阶滤镜、斜切红线与矢量锁 icon 可 100% 无授权风险替代。

## 8. Song Preview（曲目详情预览）
1. **参考原游戏界面**：`DifficultySelector.csb` + 左侧曲绘与谱面难度展示区。
2. **推荐 UI 素材**：`UI-0026..0027` (`song_score_tab*.png`), `UI-0065/0069` (`song_jacket_back_*.png`), `UI-0433` (`jacket_glow.png`), `UI-0094..0103` (`difficulty_selector_0..4*.png`), `UI-0388` (`search-inner-diamond.png`)。
3. **推荐动画**：`ANIM-020`（切换不同难度 `bg` 596->760px 展宽）、`ANIM-017`（大图封面扫入）、`ANIM-016`（背景外框微光）。
4. **布局及图层**：16:9 黄金视焦点：`z0` 放大模糊曲绘氛围背板 + 压暗渐变 -> `z1` 左侧高分辨率正方曲绘（衬 `UI-0065` 与 `UI-0433` 辉光）-> `z2` 右侧大字歌名 (`56px`) / 曲师 / 曲包归属 / 定数 (`UI-0098`) / BPM 与 Note 总物量 / 谱师 (`Charter`) 信息卡 -> 底部 `UI-0027` 难度横条展示赛事指定难度。
5. **出现与退出转场**：`ANIM-015` 45° 光束带入曲绘与文字错峰显现；切换 `Match Preparation` 用 `ANIM-019`。
6. **参考项目整合**：依赖 `selectedSong` 与 `/api/display-assets` 校验过的高清曲绘 URL；整合 `coverSlide()` 双缓冲防闪烁切换。
7. **复用 vs 重设计**：`UI-0027` 与 5 档难度胶囊可高度还原 Arcaea 灵魂；须增加 **BPM / 物量 / 谱师** 大号字块，满足观众赛前研判需求。
8. **难度 / 性能 / 优先级**：低 / 低 / **P0**。
9. **未确认授权素材**：歌曲封面 (`Jacket`) 与 `UI-0094..0103` 版权归属各自版权方/lowiro。

## 9. Match Preparation（比赛准备与倒计时提示）
1. **参考原游戏界面**：`MultiplayerReadyUpLayer.csb`、`MultiplayerInGameLayer.csb` 底部等候条。
2. **推荐 UI 素材**：`UI-0345..0347` (`btn-ready*.png`), `UI-0442` (`ingame-loadingstrip.png`), `UI-0443` (`ingame-waiting-shadow.png`), `UI-0160` (`roomplayer-basic.png`), `UI-0438..0441` (`shutter_l/r*.png`), `UI-0143` (`difficulty-Past.png`)。
3. **推荐动画**：**`ANIM-022`**（服务器校准 `3-2-1-START` 全屏倒计时）、`ANIM-006`（待机菱形）、`ANIM-019`（快门闭门/开门同步手台起跳）。
4. **布局及图层**：`z0` 双选手采集卡背景（已通过 `#capture-mask` 透出） -> `z1` 下半部 `UI-0443` 半透等候条展示双方曲目就绪状态 (`READY` / `SYNCING`) 与选手名牌 -> `z2` 全屏倒计时触发时中心弹出 `UI-0438/0440` + `45°` 菱形大数字 `"3" -> "2" -> "1" -> "START"`。
5. **出现与退出转场**：收到主控 `countdown-command` 时触发 `4700ms` 完整同步流程，结尾门板向两侧开启并立刻让位给 `Gameplay Overlay`。
6. **参考项目整合**：直接对应参考系统 `public/js/countdown.js` RTT 时钟对齐机制 + `clearCountdown()` 取消与保护逻辑。
7. **复用 vs 重设计**：将参考项目黑色倒计时遮罩彻底重设计为 **Arcaea 双翼斜切棱镜门 + 菱钻脉冲**。
8. **难度 / 性能 / 优先级**：高（需严格实时零漂移） / 中 / **P0**。
9. **未确认授权素材**：`UI-0438..0441`, `UI-0347` 为原游纹理；线上推荐用双 CSS `clip-path` 全矢量快门实现 60FPS 零掉帧。

## 10. Gameplay Overlay（游戏实况画面边框与摄像头）
1. **参考原游戏界面**：`IngameUILeft.csb`、`IngameUIRight.csb`、`HpBar.csb`（仅抽外框、绝对不模仿音符判定区）。
2. **推荐 UI 素材**：`UI-0186` (`uileft.png`), `UI-0179..0180` (`notecount-top/bottom.png`), `UI-0390` (`shape-mask.svg`), `UI-0149` (`char_diamond.png`), `UI-0150` (`personalcard-basic.png`), `UI-0014..0018` (`song_cell_corner_*.png`)。
3. **推荐动画**：`ANIM-007`（突发技术暂停提示弹出）、`ANIM-020`（曲目条切入）、`ANIM-019`（入场掀开画面）。
4. **布局及图层（`1920×1080` 核心安全区）**：
   - `z0` OBS 底层真实采集卡画面 + 可选摄像头/手元源（位于 Browser Source 之下）；
   - `z1` 含 SVG `<mask id="capture-mask">` 挖空的多边形外框层（1v1 左右对称双 16:9 采集窗口 `872×490.5` + 下方手元/面摄窗，边框采用 `--arc-clip-slash-card` + `--arc-border-glass` 亮紫银描边，严禁圆角边框遮入判定线或 Sky Input 区！）；
   - `z2` 顶部悬浮赛况条 + 底部选手斜切铭牌 + 当前演奏曲目缩略角标（复用 `UI-0179/0180` 切角风格）。
5. **出现与退出转场**：`ANIM-019` 开门同步揭示采集窗口；完赛触发 `ANIM-009` 横幅或切换至 `Result Screen`。
6. **参考项目整合**：复用 `ACAHKU` `#capture-mask` 的 `<svg data-aperture-window>` 精确坐标挖空与 `obsSourceActiveChanged` 资源节能逻辑。
7. **复用 vs 重设计**：不可直接套用原手游顶部全屏遮挡物，须全部外移至 16:9 双窗留白带外缘。
8. **难度 / 性能 / 优先级**：高 / 低常驻内存（禁用持续高频粒子以保画面 60fps 无卡顿！） / **P0**。
9. **未确认授权素材**：`UI-0149/0150/0186` 含原生框体切片，实际商用/公播以纯 SVG Stroke 边框实现最佳。

## 11. Live Scoreboard（实时比分与分差）
1. **参考原游戏界面**：`MultiplayerInGameLayer.csb` 实时排行榜左上芯片、`Results.csb` 分数文字规则。
2. **推荐 UI 素材**：`UI-0295` (`winning_backchip.png`), `UI-0290` (`pos-above.png`), `UI-0291` (`position-1.png`), `UI-0288` (`1-position.png`), `UI-0466` (`signal.png`), `UI-0144` (`ingame-diff-pst.png`), `UI-0150` (`personalcard-basic.png`)。
3. **推荐动画**：**`ANIM-021`**（分数撇号滚动 + 领先反超红色轮廓脉冲 `--arc-diff-lead-outline: #BD2D2D`）。
4. **布局及图层**：常驻叠置在 `Gameplay Overlay` 上方或中缝之间：左 P1 斜卡（得分 `09'942'100`、`EX+` 估算）、中心大比分比（如 `2 : 1` + 分差芯片 `+00'042'300`）、右 P2 斜卡；领先方动态切换金色底辉（`--arc-rank-1st: #C09B3B`）或 `UI-0295`。
5. **出现与退出转场**：随 `Gameplay Overlay` 协同显现；每次收到记分员/OCR/联机接口数据变更仅驱动数字与进度条平滑插值。
6. **参考项目整合**：独立状态订阅 `/scorekeeper` -> `scoreUpdate` 增量广播；保留 `ACAHKU` “手动确分/实时暂估切换开关”。
7. **复用 vs 重设计**：将 Arcaea 右上/左上分散文本重构为面向第三方观众的 **横向对称对抗计分板**（支持大比分赛点和单曲分差同时展示）。
8. **难度 / 性能 / 优先级**：中 / 极低（`tabular-nums` 防回流） / **P0**。
9. **未确认授权素材**：`UI-0295/0288` 建议改为 CSS 渐变底片与矢量皇冠/箭头标签。

## 12. Result Screen（单曲结算与对比）
1. **参考原游戏界面**：`GameEnd.csb`、`Results.csb`、`RatingChange.csb`。
2. **推荐 UI 素材**：`UI-0233` (`results_bg.png`), `UI-0229` (`res_banner.png`), `UI-0230..0231` (`res_scoresection*.png`), `UI-0232` (`result_stats_bg.png`), `UI-0220..0223` (`clear_*.png`), `UI-0212..0227` (`grade/*.png`, `mini/*.png`), `UI-0260/0241/0254` (`pure/far/lost-count.png`), `UI-0129..0134` (`max-recall-*.png`), `UI-0228` (`grade_diamond_back.png`)。
3. **推荐动画**：`ANIM-009`（前置通关横幅）、`ANIM-010`（四阶梯结果卡片展开）、`ANIM-021`（`00'000'000 -> 实际分数` 数字递增滚停）。
4. **布局及图层**：`z0` `UI-0233` 结算纹理底图（或纯主题底） -> `z1` 上部演奏曲目横幅条（`UI-0229` + 难度 + 定数） -> `z2` 左/右双栏对称选手结算卡（P1 vs P2：各自 `UI-0230`/`0231` 分数框 + `68px` 分数 + `UI-0227` `EX+` 徽章 + `Pure / Far / Lost` 精确行数 + 胜者标） -> `z3` 中缝净胜分差菱形胶囊。
5. **出现与退出转场**：`GameEnd` 横幅撤出后展开 `ANIM-010`（浓缩延迟版约 `1.2s` 落定）；退出走 `ANIM-019`。
6. **参考项目整合**：对应 `song-result`；记分员保存单局 `PURE (Big+Normal) / FAR / LOST / SCORE` 后由导播手动一键切入上屏，避免录分过程中画面闪烁。
7. **复用 vs 重设计**：直接沿用 `Pure (#7E74A2)` / `Far (#A67259)` / `Lost (#957885)` 与 Clear 徽标体系；重构单人竖向堆叠为 **双人并列同屏对比**。
8. **难度 / 性能 / 优先级**：高 / 中 / **P0**。
9. **未确认授权素材**：`UI-0212..0233` 均为官方结算大件贴图，开源/公开分发工程需用 SVG 评级徽标 + CSS 卡片复现。

## 13. Match Result（整场大比分胜者结算）
1. **参考原游戏界面**：`Results_CourseMode.csb`、`MultiplayerResultsContent.csb`。
2. **推荐 UI 素材**：`UI-0283..0286` (`resultcard_01..04.png`), `UI-0279..0282` (`glow-gold/silver/bronze/purple.png`), `UI-0248..0252` (`indicator-*.png`), `UI-0258` (`notecounts.png`), `UI-0243..0245` (`gauge-*.png`), `UI-0295` (`winning_backchip.png`), `UI-0226..0227` (`ex/explus.png`)。
3. **推荐动画**：`ANIM-011`、`ANIM-016`（冠军金卡流动辉光）、`ANIM-021`（总分与小分累加滚停）。
4. **布局及图层**：上半部为 **胜者宣言与大比分**（如 `PLAYER A WINS  3 - 1`，胜者金卡 `UI-0283` 加宽高亮并带 `UI-0280` 金辉）；下半部为 **逐曲成绩明细纵表**（Track 1..N 各自曲名、难度、双方分数、分差及单项胜负指示标 `UI-0249/0250`）。
5. **出现与退出转场**：`ANIM-015` 光束带入；退场进 `Tournament Bracket`。
6. **参考项目整合**：对应 `result` 场景；自动聚合当前轮次已完结全部曲目的战果快照。
7. **复用 vs 重设计**：`resultcard_01` 加宽 `+201px` 与金银铜紫辉光完美构建赛事冠亚层次感，可按 16:9 拉宽自适应字体。
8. **难度 / 性能 / 优先级**：中 / 低 / **P0**。
9. **未确认授权素材**：`UI-0279..0286` 属多人结算美术原件，公开使用须转写为 CSS 金紫渐变边框卡。

## 14. Tournament Bracket（淘汰赛对阵图）
1. **参考原游戏界面**：`MainMenu` 节点连接美学 + `SideDialog.csb` 焦点抽屉 + `WorldResult` 进度节点思维（注：Arcaea 原作无标准淘汰赛树，主框架为架构重设计）。
2. **推荐 UI 素材**：`UI-0392` (`divider-dia.png` 连接菱钻节点), `UI-0150` (`personalcard-basic.png`), `UI-0283..0286` (`resultcard_01..04.png` 胜败卡片质感), `UI-0380..0381` (`sidedialog_*.png` 晋级路径侧栏), `UI-0388` (`search-inner-diamond.png`), `UI-0001` (`top_bar_bg.png`)。
3. **推荐动画**：`ANIM-008`（侧边当前对阵焦点放大抽屉）、`ANIM-020`（悬停/焦点对阵连线高亮）、`ANIM-019`（整体入退场）。
4. **布局及图层**：1920×1080 双败或单败焦点网格（参考 `ACAHKU` 6 轮次窗口平移算法，禁止同屏强塞 32 支队造成字小如蚁）：每对阵单元采用双斜切 `personalcard` 拼接卡（24px 字号），晋级通道采用青绿/亮金 `45°` 折角连线与菱形交点，败者半区降透明灰显。
5. **出现与退出转场**：`ANIM-019` 快门进入 + 卡片列自左向右错峰显现 (`stagger 55ms`)。
6. **参考项目整合**：复用 `ACAHKU` `bracket` 对阵状态机与晋级自动填表逻辑，换装 Arcaea 斜切卡片与 `Light/Conflict` 胜败色系。
7. **复用 vs 重设计**：**80% 需工程重设计**（原生仅有风格元件），完全服务于高可读赛程清晰度。
8. **难度 / 性能 / 优先级**：高 / 低 / **P1**。
9. **未确认授权素材**：连线与树状卡均优先用纯 SVG + CSS 编写；引用 `UI-0150`/`0283` 仅限内测或需替换描边矩形。

## 15. Leaderboard（全赛事积分/总排名榜）
1. **参考原游戏界面**：`MultiplayerResultsContent.csb`、`assets/img/ranking/`、`ScoreHeader.csb`。
2. **推荐 UI 素材**：`UI-0287/0294` (`top_rank_bg*.png`), `UI-0289` (`hash.png`), `UI-0293` (`top-rank-icon.png`), `UI-0288..0291` (`1-position.png`, `position-1.png`), `UI-0283..0286` (`resultcard_01..04.png`), `UI-0030..0031` (`scorelist_bg/header.png`), `UI-0173..0175` (`usercell_shape*.png`), `UI-0417..0418` (`pulse_mask*.png`)。
3. **推荐动画**：`ANIM-010`（名次行瀑布载入）、`ANIM-016`（Top 3 光带扫过）、`ANIM-021`（累计净胜分滚动）。
4. **布局及图层**：双栏分页轮播榜单（每页最多 8 名以保行高 `>= 84px`、字号 `>= 26px`）：每行由名次徽章 `#1..#8`、头像菱钻、选手 ID、PTT、总净胜分/累计 Accuracy 组成；`#1` 行使用金辉流光底纹 `UI-0280`/`0287`。
5. **出现与退出转场**：页码翻页用轻量横向斜切滑变（`240ms`），进出场走 `ANIM-019`。
6. **参考项目整合**：对应 `final-standings` 及 URL `?rankPage=N` 参数；支持单页自动或手动轮播。
7. **复用 vs 重设计**：直接使用游戏 Ranking 色彩分级 (`#C09B3B`/`#969BA3`/`#C16F42`/`#8C5485`) 与 `top_rank_bg` 样式。
8. **难度 / 性能 / 优先级**：中 / 低 / **P1**。
9. **未确认授权素材**：`UI-0287/0288/0293` 属官方图形，可用 CSS 名次色带替换。

## 16. Intermission（中场休息画面）
1. **参考原游戏界面**：`MainMenu.csb`（背景柔和视差）与 Colorless 极简风格、`bg_darken.png`、`72_techPattern.png`。
2. **推荐 UI 素材**：`UI-0413` (`72_techPattern.png`), `UI-0412` (`main_glass.png`), `UI-0410..0411` (`bg_select_*.jpg`), `UI-0468` (`top-message-banner.png`), `UI-0459` (`activity_icon.png`), `UI-0388..0389` (`search-*-diamond.png`)。
3. **推荐动画**：`ANIM-016`（极慢速微光纹理）、`ANIM-006`（小菱形低频呼吸）。
4. **布局及图层**：降低视觉噪声——`z0` 低对比 Colorless / 暗紫微纹理背景 (`UI-0413`) -> `z1` 左侧赛程时间表/休息倒计时（`48px` 大字）-> `z2` 右侧精彩数据轮播牌或合作伙伴致谢栏。
5. **出现与退出转场**：`ANIM-019` 温和切换，背景动画受低功耗长时稳定帧率约束（<=30fps 重绘或纯 CSS 缓动）。
6. **参考项目整合**：对应 `intermission` 场景；可选嵌入后台音频播放状态指示或赞助商海报位。
7. **复用 vs 重设计**：仅取纹理底与菱形标，版面采用信息松弛的 2 栏休息版面设计。
8. **难度 / 性能 / 优先级**：低 / 极低（适合长时间挂机运行） / **P1**。
9. **未确认授权素材**：`UI-0410..0413` 属官方原图；公开赛完全可用 Colorless 纯 CSS 网格背景替代。

## 17. Grand Final（总决赛专属演出）
1. **参考原游戏界面**：`FinaleOverviewMajorNode.csb`、`AnomalyUnlock.csb`、`deinos_glitch.fsh`、`scene_beam_transition.fsh`、Beyond 红黑主题。
2. **推荐 UI 素材**：`UI-0439/0441` (`shutter_l/r_finale.png`), `UI-0234..0236` (`anomaly_unlock_bg/unlocked/lost.png`), `UI-0265` (`res_scoresection_beyond.png`), `UI-0023..0024` (`song_cell_right_beyond*.png`), `UI-0100..0101` (`difficulty_selector_3*.png`), `UI-0430..0431` (`burst/burst_blue.png`), `UI-0419` (`bg_glow_byd_dark.png`)。
3. **推荐动画**：`ANIM-012`（异象解锁脉冲冲击）、`ANIM-014`（双色碎晶节点环转）、`ANIM-015`（45° 白光束斜扫）、`ANIM-018`（仅 320ms 边沿色散脉冲警示，中心清晰锁定）。
4. **布局及图层**：全局切换 `[data-theme="beyond"]` 深墨黑 `#141017` + 绛红 `#B5122E` 主题！`z0` 动态黑曜石裂隙底图 + `ANIM-014` 旋转光环 -> `z1` `UI-0235` 全幅异象揭晓条揭示 **最终决赛题库 / Grand Final Tiebreaker** -> `z2` 双决赛选手红紫对立大图框。
5. **出现与退出转场**：禁止普通淡入，一律触发 `ANIM-015` 高能白光束擦除切入或 `UI-0439/0441` 终章专属双门合拢后爆裂展开。
6. **参考项目整合**：对应 `grand-final-announcement`、`grand-final-totals`、`grand-final-video` 三阶段。
7. **复用 vs 重设计**：最大限度调用 `Beyond` 与 `AnomalyUnlock` 的戏剧视觉冲击，但严格限制全屏 glitch 脉冲时长（≤320ms 且受中心安全半径约束），绝不破坏文字或曲绘清晰度。
8. **难度 / 性能 / 优先级**：高 / 中高（需 GPU 合批控制粒子数量） / **P1**。
9. **未确认授权素材**：`shutter_*_finale.png`, `anomaly_unlock_bg.png`, `song_cell_right_beyond.png` 为剧透/强版权资产，公播前务必用独立设计 Canvas 光环与纯 CSS Beyond 红黑线条替代。

## 18. Award Ceremony（颁奖与冠军加冕）
1. **参考原游戏界面**：`Results.csb` 最高分闪烁、`MultiplayerResultsContent.csb` 金色第 1 名、`burst.png` 全屏祝贺光。
2. **推荐 UI 素材**：`UI-0283` (`resultcard_01.png`), `UI-0280` (`glow-gold.png`), `UI-0291` (`position-1.png`), `UI-0288` (`1-position.png`), `UI-0293` (`top-rank-icon.png`), `UI-0227` (`explus.png`), `UI-0430` (`burst.png`), `UI-0432` (`challenge_white.png`), `UI-0436` (`song_jacket_back_glow.png`)。
3. **推荐动画**：`ANIM-010`（冠亚季逐级登场：`3rd -> 2nd -> Champion`）、`ANIM-012`（冠军定格爆发闪白）、`ANIM-016`（金牌流光连续闪烁）。
4. **布局及图层**：领奖台三阶非对称斜切台柱：中央 `CHAMPION (#1)` 高出两侧，使用 `--arc-rank-1st: #C09B3B` 亮金边框 + `UI-0283` 宽卡 + 背后叠加旋转 `UI-0430` 星芒柔光；左右分列亚军 (`#969BA3`) 与季军 (`#C16F42`)；底部附赛会官方荣誉称号与关键胜率统计。
5. **出现与退出转场**：通过 `ANIM-015` 耀眼白光束开场后分三幕逐名次亮起。
6. **参考项目整合**：对应 `final-standings` 领奖台视图，自动关联积分与胜者数据结构。
7. **复用 vs 重设计**：金/银/铜配色直接沿自多人排名系统；新增大字冠军宣言台与清晰摄影抠像框/头像位。
8. **难度 / 性能 / 优先级**：中 / 中 / **P1**。
9. **未确认授权素材**：`UI-0283/0288/0293/0430` 为原生材质；公播可用纯 CSS 金色多边形徽章与 SVG 放射光纹。

## 19. Ending（赛事闭幕与制作组滚动）
1. **参考原游戏界面**：`StartScreen.csb`（结尾对应开场收回）、`bg_select_light.jpg` / `Colorless` 平静尾声、感谢卡片框架 `Dialog.csb`。
2. **推荐 UI 素材**：`UI-0411` (`bg_select_light.jpg`), `UI-0412` (`main_glass.png`), `UI-0378..0379` (`dialogbase/dialogtop.png`), `UI-0391` (`triangle.png`), `UI-0392` (`divider-dia.png`), `UI-0001` (`top_bar_bg.png`)。
3. **推荐动画**：慢速平滑上滚 Staff 名单（CSS `translateY` `linear`）+ `ANIM-016` 温和斜光微动 + 末帧双门合拢 (`ANIM-019` 单向闭门谢幕)。
4. **布局及图层**：回到明朗柔美的 **Light Side** (`[data-theme="light"]`) 首尾呼应——左侧定格赛事总冠军合影/精华回忆框，右侧以斜切分栏滚动鸣谢导播组、解说、记分员、主持与曲池贡献名单，左下标注 **“非官方社区赛事 / 游戏内容版权归 lowiro limited 所有”** 法律免责声明。
5. **出现与退出转场**：柔和切入 (`ANIM-019` 打开至 Light 主题)，结束后静默停驻或缓慢淡暗闭幕。
6. **参考项目整合**：映射最终结束状态，清理全部实时采集窗口与倒计时定时任务，确保 OBS 静默降载。
7. **复用 vs 重设计**：直接沿用 `Light Side` 透明感色调传达“收官余韵”；全幅排版与致谢字幕需全新设计。
8. **难度 / 性能 / 优先级**：低 / 极低 / **P2**。
9. **未确认授权素材**：`UI-0411/0412/0378` 等原图公开播映时用 Light 侧 `--arc-theme-light-bg` 渐变与磨砂斜框完全取代。
