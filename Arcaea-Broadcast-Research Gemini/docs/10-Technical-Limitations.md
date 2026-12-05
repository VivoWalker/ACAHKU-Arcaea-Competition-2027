# 技术限制、未知项与研究边界声明 (`10-Technical-Limitations.md`)

> 本文档对应第 10.1 节（`WP-07` 阶段收口），如实、完整地记录本次静态逆向、动态参数还原、素材筛选及实验验证环境中的所有无法确认边界，供后续工程承接方评估风险与规避谬误。

---

## 1. 游戏原生运行时参数的不可见边界（C++ 编译黑盒）

1. **硬编码于 `libcocos2dcpp.so` 内的未公开参数 (`Unknown`)**：
   - 尽管本次已对 `199/199` 份 `.csb` 布局/时间轴二进制（含 26 个完整关键帧文件）和 `28` 个 GLSL 着色器完成了 100% 源码解析，但部分核心动效的总播放时长与运行期参数仍直接控制于 ARM64 C++ 原生库内，无法从静态资产文件确认：
     - **`TransitionShutter` (`ANIM-019`)**：在 `libcocos2dcpp.so` 内确认了 `17TransitionShutter` 类名及 `shutter_l/r*.png` 字符串调用关系，但其精确闭门毫秒数、停顿帧数与缓动曲率代码隐藏于机器码分支调度，故原游戏值记为 **`Unknown`**，Web 端的 `420ms + 120ms + 420ms` (`Cubic_EaseOut/InOut`) 为经 `Proposed` 标记的直播工程推荐值。
     - **纯 Uniform 驱动的 Shader 动画 (`ANIM-015` `scene_beam_transition.fsh` / `ANIM-017` `glitch_image_in.fsh`)**：着重矩阵与数学扫描公式已 100% `[Verified]`，但外部 C++ 每帧递推 `u_progress` 的真实步长、触发阈值与耗时记为 **`Unknown`**。
     - **选曲列表滑动惯性与难度展开毫秒数 (`ANIM-020`)**：`DifficultySelector.csb` 已证实普通底板 `596px` 与 BYD 态 `760px` 宽度切换，列表物理摩擦阻尼及实际过渡曲线未在 `.csb` 静态文件中声明。
2. **缺少原游戏实时运行录屏（60fps 视频对照缺失）**：
   - 本次研究数据源为纯粹静态解包目录 `E:\我的文件\arcaea_7.3.1c`，未附带真机高帧率实机录屏，亦无实机游玩环境；依第 0.5 节审查红线，凡依赖视觉动效真实对照的场景均如实记录该空白，**Demo 验收仅校验 Web 端自身逻辑稳定性与令牌视觉保真度，不虚构“与真机完全一致”的像素级逐帧证明**。

---

## 2. 版权与知识产权分发约束

1. **lowiro limited 美术资产授权未确认**：
   - 从 APK 内筛选并分类封装至 `Arcaea-UI-Asset-Pack.zip` 的 **`470`** 项 UI 素材（`UI-0001..UI-0470`）、所有曲绘（`assets/songs/`）与角色立绘，其著作权均属于 **lowiro limited** 及各自联动音乐/美术版权方。
   - **合规使用边界**：本地资产包严格限定为 **离线视觉研究、参数采样与内部私密测试**；在缺乏官方书面赛事授权前，**不得** 将原始官方贴图、角色立绘与商用曲绘直接打包上传至公开代码托管仓库或直接用于对外盈利性大型直播商用发行。
2. **字体授权分离（Critical Risk）**：
   - `assets/Fonts/` 中 `Exo-*.ttf`（SIL OFL 1.1）可自由商用分发；
   - **`GeosansLight.ttf` / `GeosansLight-Oblique.ttf`** 及 **`L2-Light/Regular/Semibold.ttf`** 在 TTF 元数据中未随附开源许可证声明，且 `L2-*` 与精简版 `NotoSansCJK*.otf` 仅内置 `2,846–4,236` 个窄化字符码点；
   - **规避方案**：`DESIGN_TOKENS.css` 明确以 **SIL OFL 1.1 开源字体 `Exo 2` + `Jost` + 完整版 `Noto Sans SC/TC`** 替代未明确授权和缺字的风险字体。

---

## 3. 解包目录边界与未解析二进制项审计结论

1. **同目录非 APK 干扰文件隔离（`DEC-001`）**：
   - `E:\我的文件\arcaea_7.3.1c` 下存在预存点前缀目录 `.arcaea-broadcast-work/` (`4,638` 个文件) 与 `.dsh-acl-recovery/` (`3` 个文件)。为维持全磁盘索引分母 (`12,768`) 的绝对审计闭合，这些文件记入 `FILE_INVENTORY.csv` (`is_apk_file=false`, `analysis_status=skipped_non_apk_artifact`)，但整个研究过程严格隔离，**从未将其内容视作 Arcaea 官方解包资源**（正版 APK 实际审计基数为 **`8,127`** 个文件）。
2. **唯一 `UNKNOWN_BINARY` (`res/e1`) 定性关闭**：
   - 全量 `8,127` 个 APK 文件仅 1 个无法归入通用多媒体/Cocos/DEX 的小二进制 `res/e1`（46 字节）。经头部/文本段探测证实属于 `com.android.billingclient`（Google Play 内购库配置文件），对 UI 与视觉分析零影响，已记录于 `research/UNRESOLVED_FILES.csv` 并结案。
3. **跨平台 3D 与 Spine 特效剥离限制**：
   - 游玩界面 3D 天空音符/长条与 2 组高复杂角色 Spine 骨骼动画（`P2`）在 Web 端不具备低成本 1:1 复现必要；赛事直播聚焦于 UI 信息可读性与 2D 棱镜转场体验，主游戏赛道画面始终交由下层真实采集卡输入透传呈现。

---

## 4. 本地测试环境与工具链约束（面向即将开展的 `WP-08..10`）

1. **无 live OBS Studio 进程（OBS 实测缺口）**：
   - 当前 Windows 研究工作站未配置可实时推流控制的 OBS Studio 实例及外部视频采集卡。因此 Web Demo 验证阶段将依赖 **本地无头/自动化 Chrome 浏览器（`1920×1080` 视口 + 透明底模拟背景切换）** 开展结构、报错、布局溢出、快速重复中断、无障碍降级与关键帧截图检查，并在 `11-Validation-Report.md` 中严格区分“Chromium 本地实测通过项”与“待真机 OBS 推流复验项（如 OBS 实际混流窗口叠置透明度、硬件浏览器源长期显存回收）”。
2. **第三方图像与媒体库缺失替代**：
   - 环境内未安装 `ffmpeg`、`opencv-python (cv2)`、`imagehash` 及 Python `playwright` 包；研究全部使用等价稳定的 `Pillow + NumPy + SciPy` 实现精确透明通道检测、64 位感知差值哈希 `dhash64` 与高分辨率 Contact Sheet 渲染，并计划采用 **Node.js / Chrome DevTools Protocol / Chrome headless** 执行后续 Batch 3 Demo 实机检测，无功能性缺口。
