# Arcaea 场景转场机制与直播工程化状态机设计 (`07-Scene-Transitions.md`)

> 本文档对应 `WP-05`（第 6.3 节），清晰分离 **Arcaea 原客户端实证机制** 与 **适配 ACAHKU 赛事架构的 Web 工程化转场状态机（`Proposed`）**，重点解决快进连切、动画中断、重复事件去重与 OBS 页面刷新自愈恢复。

---

## 1. 原游戏已确认转场机制 vs 直播转场设计定位

| 机制分类 | 原游戏实证事实（`Verified` / `Observed`） | 直播适配限制与原因 | Web 工程化转化策略（`Proposed`） |
|---|---|---|---|
| **双开门棱镜快门 (`TransitionShutter`)** | `libcocos2dcpp.so` 硬编码 `17TransitionShutter` 类，配合 `shutter_l.png` (`UI-0438`) 与 `shutter_r.png` (`UI-0440`) 对向咬合；原始 C++ 耗时未公开 (`Unknown`) | 直接加载 1920×1440 位图在高频切换时显存占用高；原游戏切换会暂停上一场景生命周期 | 将双门斜切尖角数学复刻为纯 CSS `clip-path` 双面板（可选叠加纹理/流光），实现 **`420ms closing -> 120ms covered -> 420ms opening`** GPU 合成动画 (`ANIM-019`) |
| **45° 对角高频光束擦除 (`scene_beam_transition.fsh`)** |片元公式 `targetX = u_progress + 0.025*(sin(50y)+sin(70y)) + (2y-1)` 已从源码 `Verified`，沿光束 `dist<0.05` 绘制指数发光前沿 | Web DOM 无原生统一 RenderTexture 跨页截屏能力，且 OBS Browser Source 之间无法相互读取画面像素 | 在单一 SPA 覆盖层容器内部利用 Canvas/WebGL 或双层 CSS `mask-image` + 白光高光扫带模拟 45° 光束抹除与进入（`ANIM-015`, `620ms`） |
| **Clear 横幅打击衔接 (`GameEnd.csb`)** | `GameEnd.csb` 明确含 `end(0..50f = 833ms)` 与 `out(50..80f = 500ms)` 双段，由斜线推进、菱形徽章到 Clear 字样居中爆发 (`ANIM-009`) | 直播中两路采集卡（Player A / B）通常不同毫秒同时弹结算，不能机械阻塞等待 | 仅在导播确认双方完赛触发 `result` 场景时作为 **Stinger 前置开场** 播放胜者高亮横幅，紧接无缝淡入 `Result Screen` (`ANIM-010`) |
| **网络/同步阻塞等待 (`LoadingOverlay`)** | `LoadingOverlay.csb` 通过 `833ms` 旋转菱形 + 半透蓝白遮罩暂停底层操作 (`ANIM-006`) | 直播间若卡死 Loading 遮罩将直接酿成黑屏或观赛事故 | 仅作为赛前准备角落小指示角标，**禁止在直播主转场中使用阻塞式全局 Loading 掩盖无数据场景** |

---

## 2. 直播系统工程化转场状态机（`Proposed`）

基于参考项目 `ACAHKU-Phigros-Competition-2026`（`public/js/motion.js` 的单航道转场队列与 `server.js` 全局单一权威状态广播），为 Arcaea 赛事系统设计严格幂等、可随时打断与抢占的 **6 态有限状态机（FSM）**：

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> EXITING : SET_SCENE(target, rev) / 新场景 != 当前
    EXITING --> COVERED_SWAP : 闭门到位 (或旧场景直接退场 420ms)
    COVERED_SWAP --> ENTERING : DOM/素材预加载就绪 + 新状态挂载完成
    ENTERING --> COMPLETE : 新场景入场动画全部 settled (ANIM-xxx)
    COMPLETE --> IDLE : 清理过渡属性，复位至待机

    %% 异常与快速连切分支
    EXITING --> COVERED_SWAP : 新事件到达 (同一 epoch 升级目标 target, rev=latest)
    ENTERING --> EXITING : 快速连切抢占 (Cancel current WAAPI -> 反向重新闭门!)
    COVERED_SWAP --> ENTERING : 素材超时降级兜底 (maxHold=180ms 强行开门防黑屏!)
    IDLE --> RECOVERING : 页面刷新 / WebSocket 重连 snapshot 同步
    RECOVERING --> IDLE : 依据 serverNow 对齐状态并跳过过期入场动画
```

### 2.1 状态流转严格职责定义

1. **`IDLE`**：当前场景静止显示，无转场定时器和飞行中的 `Animation` 实例；指针与背景轻量微光按节流运行。
2. **`EXITING`（旧场景退场与全屏遮罩闭门）**：
   - 收到主控端下发的 `state:update`（携带递增单调版本号 `rev` 与 `targetScene`）后触发；
   - `TransitionShutter` (`UI-0438/0440` 或矢量版 `ANIM-019`) 从两侧向中心以 `cubic-bezier(0.215, 0.610, 0.355, 1.000)` 在 **`420ms`** 内咬合至完全不透明，或执行斜向光束扫描（`ANIM-015`）。
   - 若正在切换的是双视角比赛视频框（如从 `Match Preparation` 进入 `Gameplay Overlay`），快门完全遮蔽屏幕的瞬间（`120ms` 窗口）恰可掩盖 OBS 底层源显示/裁剪微跳，防止观众看见画面撕裂。
3. **`COVERED_SWAP`（受控内容替换窗口）**：
   - 在 `120ms` 门缝完全闭合停驻期内完成三件事：卸载旧 DOM/清空旧动画回调 -> 写入最新 `targetScene` 数据与曲绘节点 -> 等待 `media-warmup` 预热缓存判定图像 `img.decode()`。
   - **防死锁兜底（Timeout Guard）**：若弱网或本地文件缺失导致 `img.decode()` 超过 **`180ms`**，立即中止图像阻塞并用默认占位符 `UI-0464` (`default_jacket.jpg`) 强制放行进入 `ENTERING`，**绝不允许快门长久锁死闭门！**
4. **`ENTERING`（新场景梯次入场）**：
   - 双门开启（`420ms`, `Cubic_EaseInOut`）至半开（约 `T+140ms`）瞬间即并行触发新场景内容入场动画（如 `ANIM-003` 主菜单、`ANIM-010` 结算阶梯或 `ANIM-022` 倒计时）。
5. **`COMPLETE -> IDLE`**：
   - 使用 `Promise.allSettled(animations.map(a => a.finished))` 统一收口，重置临时 `will-change` 与内联覆盖样式，回归轻载 `IDLE`。

---

## 3. 边界条件与赛事级工程鲁棒性设计

| 异常边界场景 | 潜在灾难后果 | 确定性防御规则（代码实现约束） |
|---|---|---|
| **1. 快速连续切换场景**（如导播 200ms 内连按 A -> B -> C） | 多套门板叠加、计时器错乱导致最终显示成过期场景 B 或半残门板 | **单调 `transitionEpoch++` 机制**：每次新切换使旧 `epoch` 全部 Promise 自动失效；若尚处于 `EXITING`/`COVERED_SWAP`，只覆盖 `pendingTarget = C` 不重启闭门；若处于 `ENTERING`，`cancel()` 当前 WAAPI 开门实例并从当前实时位置反向闭门后挂载 C |
| **2. 动画运行中途打断**（如 `ANIM-002` 或 `ANIM-010` 3.5s 流程中途切场） | DOM 残留 `opacity: 0` 或旧背景卡片未卸载造成层叠重影 | 全部动态样式与关键帧均由 JS `el.animate()`（Web Animations API）管理并注册进当前场景的 `AbortController`；退出前执行 `anim.cancel()` 与容器 `replaceChildren()` |
| **3. Socket.IO 重复事件推送**（如重连重放、心跳双发同 `rev`） | 已经处于 `Result Screen` 却再次触发 960ms 快门闪烁 | 状态对比幂等检查：`if (payload.rev <= state.lastAppliedRev && payload.scene === state.activeScene) return;` 严格忽略非递增重复指令；子级文本更新仅作用于对应 DOM 字段，不触发全屏转场 |
| **4. 倒计时期间中断 / 撤回** | 倒计时已走到 `"2"` 时裁判喊停，前端仍把 `"1 -> START"` 播完或黑幕残留 | 下发 `countdown:cancel` 事件立即将 `countdownEpoch++`，停止 `requestAnimationFrame` 循环、移除快门遮罩并复位为 `HIDDEN`，确保选手直播视频流立即可见 |
| **5. OBS 页面崩溃刷新 / Browser Source 自动重载恢复 (`RECOVERING`)** | 观众端刷新后页面卡在空白默认状态或重新从头播放 4 秒过场动画 | 利用 `ACAHKU` 同款 `GET /api/state` 首包快照 + `serverNow` 时钟对齐：<br>1) 若最近一次场景切换发生在 **`> 1.5s`** 前：跳过转场快门，直接以静止最终态渲染 `activeScene`；<br>2) 若正处于进行中的 `countdown`：按 `remaining = targetEpochMs - (Date.now() + clockOffset)` 直跳对应余量秒数继续同步倒数 |
| **6. 无障碍与高帧率省电保护** | OBS 隐藏场景仍空转粒子占用 GPU | 监听 `document.visibilityState`（在 OBS "不可见时关闭/暂停" 配合下）与 `@media (prefers-reduced-motion: reduce)`；不可见时暂停 `sprite_mask`、`burst` 等常驻动画 |
