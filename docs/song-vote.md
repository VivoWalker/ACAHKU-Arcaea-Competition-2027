# Grand Final song vote

## Implementation record

Discovery · feat/rules-briefing @ c33456a, clean, PR #22 closed. Node 24.22.1 ESM, no packages, 15 test files.
Read AGENTS.md, schema, engine, staff-access, store, server, capture, scenes, motion, standings and live router.
Decision A · library.id is chartId. Keep normalized title uniqueness at draw and selection, eight drawn gf-pool entries, GF score locks and host reveal order.
Store clones, validates and increments revision, rolling 500 backups. Staff keys use 0600. SSE state frames cached by role, 15s ping, EventSource reconnect.
Program uses overlay-app.js and schema registry as well as scenes.js. Preserve capture masks.

- [x] Gate 1 · node --test test/vote-rules.test.js · 6 pass, 0 fail. Exact ties and exclusive deadline covered.
- [x] Gate 2 · node --test test/voting.test.js · initial 2 pass / 1 fail (test omitted application/json), corrected 3 pass / 0 fail. HTTP role checks, revision, MC ruling, locks, atomic restore.
- [x] Gate 3 · node --test test/vote-poller.test.js · 5 pass, 0 fail. Stub fetch, restart, rate limits, isolation, late submissions and double reconciliation.
- [x] Gate 4 · node gf-check.mjs (external Playwright, isolated temporary data, Chrome 159.0.8154.59). Fixed missing /vote/ alias and stale animation promise following cancellation. Final matrix 4/4 pass, no page errors. 1920×1080 and 1280×720, obs=1 with/without reduced=1. Stable rows, animations 7/0/7/0, tie separator, no text overflow, close/reload, forced SSE disconnection and resume. Independent ZXing offline screenshot scan 4/4 decoded /vote/.
- [x] Gate 5 · node --test test/vote-http.test.js · 1/1 pass. npm test first run 112 pass / 1 fail (non-GF Host test loaded without optional panel). Limited the panel to vote-aware updates. node --test test/production.test.js test/voting.test.js test/vote-poller.test.js · 16 pass / 0 fail. Added two further polling cases. node --test test/vote-poller.test.js · 7/7 pass. npm test · 116 pass / 0 fail / 0 skipped including all 15 existing files. git diff --check · exit 0.

## 操作与配置

[一页现场操作单和赛前清单](song-vote-runbook.md)

Node 24 原生 ESM，无新增 npm 依赖。正式模式使用一个比赛进程，优先读取服务端环境变量。下列是空配置模板，不要在仓库或比赛 JSON 中填写授权值。

也可在 DATA_DIR 单独保存服务账号文件 `.google-service.json`（只需 client_email 和 private_key），以及表单预填文件 `.vote-form.json`（formId、link、choiceId 和八项 mapping，每项含 chartId 和 option；旧文件中残留的 codeId 会被忽略）。文件权限为 0600，Windows 使用仅限运行账号的 NTFS 权限。改动后重启服务。不要将这些文件打包分享或提交到 Git。

预填仅在正式模式、未保存投票配置、已抽取相同八个 chartId 时对 Control 生效。核对实际表单设置、投票时长和选项后，勾选检查项并点击 Save voting setup。预填不会自动保存、开票或覆盖已有轮次。发布 Google Form 后即使比赛尚未开票也可能收到提交，提前提交可能耗尽账号唯一一次机会，请在开票后才分发链接。

```dotenv
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
# Alternatively use just these service account variables
GOOGLE_CLIENT_EMAIL=
GOOGLE_PRIVATE_KEY=
VOTE_POLL_MS=2000
VOTE_TIMEOUT_MS=8000
VOTE_BACKOFF_MS=30000
VOTE_STALE_MS=7000
VOTE_VERIFY_MS=30000
VOTE_STABLE_MS=2500
VOTE_OVERLAP_MS=5000
```

授权二选一。操作员预先取得离线 OAuth refresh token，授权账号需能读取表单和答卷。或将表单共享给有相应访问权限的服务账号，填入服务账号 email 和 PEM 私钥，支持转义换行。两者同时给出时优先使用服务账号。勿在终端历史、截图、配置表单或日志中粘贴凭据。正式启动前用单独测试表和临时 DATA_DIR 验证授权。服务端不提供 OAuth 同意页。

- [答卷列表](https://developers.google.com/workspace/forms/api/reference/rest/v1/forms.responses/list)读取使用 forms.responses.readonly。每次开票须[校验结构](https://developers.google.com/workspace/forms/api/reference/rest/v1/forms/get)，为此还须 forms.body.readonly。完整 scope 前缀为 https://www.googleapis.com/auth/ 。服务账号分别签发两个只读 JWT 请求，OAuth 刷新沿用预授权范围。只读接口不能配置账号限交、禁止编辑或关闭接收，人工逐项核验。控台需要完整 docs.google.com/forms/d/.../viewform 链接，不带查询参数或预填码。表单只保留一道必填复选题（8 选 1–2），开启随机排列选项，不设置或校验投票口令。开票前先在 Google Forms 启用接收。系统用仅请求 nextPageToken 的只读请求验证答卷权限，若 Google 提供发布状态则同时检查是否已发布并接收答卷。八个精确选项文字逐一映射到抽出的 library.id。
- [配额](https://developers.google.com/workspace/forms/api/limits)将 responses.list 归入高成本读取，文档所列每分钟每项目 450、每用户每项目 180 次。每页都计请求，须复核项目实际额度。轮询间隔最小 1000 ms，等待上次请求结束后再计时。429 等待 Retry-After 后叠加指数退避，上限只约束退避部分。TIMEOUT 覆盖一次分页扫描，VERIFY 覆盖整轮核对，须为至少两次完整扫描和中间的 STABLE 留足时间。
- [时间字段](https://developers.google.com/workspace/forms/api/reference/rest/v1/forms.responses)使用 createTime，缺失时回退 lastSubmittedTime。增量读取以有效游标回退 OVERLAP，使用 timestamp >= RFC3339。后续页沿用原表和 filter，只更新 pageToken。官方列表接口未明确 timestamp 对修改答卷的全部细节，故要求禁编辑，最终两次均不加 filter。每次完整核对对有效 responseId、谱面 ID 和毫秒时间排序后计算摘要。相同集合按确定性规则得到相同票数。失败清空连续成功记录。迟到数据仍有可能出现在稳定窗口之后。
- 计票规则为 100% 线下票：按每首曲目的有效支持票数精确降序排列，右侧支持率显示 `100 × 票数 / 有效人数`。影响前两首入选或顺序的同分（含第二、第三名并列）须 MC 裁决；有效人数为 0 时切回 MC 决定。主存档只在配置及生命周期变化时写入。旧存档无 vote 时按 Draft 展示。Ready 是界面 Ready to Confirm。非公开 refereeLog 保存角色、轮次、版本、候选、选择和时间。`.vote-snapshot` 聚合缓存以 0600 创建，Windows 还应核对目录 ACL。不再生成 `.vote-key` 或投票口令，公开状态与 OBS 画面不再下发投票链接或二维码。重启会恢复聚合、重新从开票时间读取，核对阶段从第一遍重做，沿用原截止和核对期限。正常重启用原目录。手动导入禁止跨模拟和正式模式，活动轮次只允许从原目录恢复，手动回滚选开票前或确认后检查点。恢复操作重置 GF 时清理对应轮次。
- empty 是成功但无有效答卷。network_error、auth_invalid、rate_limited、storage_error 表示读取、授权、限流或缓存异常，STALE 独立指示快照过期。verify_timeout 停留在 Verifying。未首次同步显示破折号。服务器时钟与 Google 的偏差可能影响边界，按毫秒 [opensAt, closesAt) 判断，不额外放宽窗口。

## 隔离演练与复现

1. 在仓库根目录运行 `node test/rehearse-vote.js`。脚本新建系统临时目录和固定样例 GF，仅监听 loopback 随机端口。按输出地址访问 /control/ 和 /host/，从所示目录私下读取 .control-pin、.host-pin 配对。不要在正赛进程启用 VOTE_SIMULATION。模拟写入只发生在临时目录。Ctrl+C 停止，目录保留供检查。
2. Control → Song selection 保存时长。Host 开票，固定样本在前十秒依次出现（全部计为线下有效票）。另开同源 /vote/ 用手机尺寸的浏览器投模拟答卷（无需口令）。此页仅用于本地测试，未模拟 Google 登录。手动输入的模拟票仅在内存中，重启后不会恢复，固定票可再生。正式 Google 答卷以远端为准。
3. 分别打开 /overlay/live.html?obs=1 和 /overlay/live.html?obs=1&reduced=1。检查从同分到换位、TOP 2 线、单色柱条内外票数、纯文字底栏指引（无 QR Code 或投票链接）和计时。Preview Song Vote 不改变 Program，Take 后核对窗口不变。开票、封票时分别刷新并模拟断网重连。确认前正式槽位为空。确认后核对前两首，再私存第三首并核对 public-state。
4. 用 `node test/rehearse-vote.js --empty` 禁用固定票。每次刷新 /vote/ 可再投一份。用 A、B、C 代表不同候选，依次试 AB 一票、AB 与 AC 两票、AB 与 C 两票，分别产生首二同分、二三同分、三曲跨界。逐次 Record MC ruling 后确认或切 MC。无有效票时必须切 MC。重新启动脚本获得全新目录。
5. `node --test test/vote-rules.test.js test/voting.test.js test/vote-poller.test.js test/vote-http.test.js` 覆盖计票、限流、断网、授权失效、重建 store、裁决、过期请求、备份、公开及记分员载荷。全量回归用新的临时 DATA_DIR 运行 `npm test`。测试无需真实 Google 凭据。

## 交付记录

修改现有文件

- README.md、README.zh-Hant.md、server.js
- lib/arcaea-tournament-schema.js、lib/recovery.js、lib/staff-access.js、lib/tournament-engine.js
- public/control/control.js、public/control/index.html、public/host/host.js、public/host/index.html
- public/js/scenes.js、public/js/song-selection.js、public/overlay/live.html、public/overlay/overlay-app.js、public/overlay/overlay-scenes.css

新增文件

- lib/vote-rules.js、lib/voting.js、lib/google-forms.js、lib/vote-poller.js
- public/js/vote-desk.js、public/host/vote.css、public/vote/index.html
- public/overlay/song-vote.js、public/overlay/song-vote.css、public/overlay/vote-qr.js
- test/rehearse-vote.js、test/vote-fixture.js、test/vote-rules.test.js、test/voting.test.js、test/vote-poller.test.js、test/vote-http.test.js
- docs/song-vote.md、docs/song-vote-runbook.md

**模拟验证**。浏览器脚本在仓库外同一工作区运行，使用预装 Playwright 和 Chrome。两种分辨率各两种 URL，390×844 模拟手机入口，独立实例另测 MC 回退。确认 Preview 与 Program 独立、首二并列隐藏分隔线、排序复用节点、降动效、封票与重载、强制关闭 SSE 连接后恢复、确认前后歌单及第三首隐藏。ZXing 仅作为临时目录中的独立离线解码器，不参与生成或运行系统。二维码本地 Canvas 采用 QR 9-L、字节模式、静区四模块。收到参考 PNG 后已按稿调整投票场景的页眉、背景、榜单和底栏，沿用真实曲池及 matchLevel。两种分辨率和降动效模式已复测，未做逐像素比对。

**服务账号与 OBS 实测**。独立 Google 测试表、三账号、服务账号 JWT 和 OBS Studio 33.0.3 便携实例，1920×1080。两组各一份，前三名 100 / 75 / 25。关表前补交一份窗口外答卷。重新核对两次均收到 3、迟交 1、有效 2。确认后只写入前两曲。此次 Chrome 自动化处理原生确认框时超时，封票和最终确认经授权的 Host 接口完成。

**主持台界面复测**。基于 main 的 34c909a，npm test 118 项通过。Chrome 159 独立对照测试中原生弹窗正常接受时可完成封票和确认。改用页内确认后，用本地假票源在 1280×720 和 1920×1080 从 Control 配置、Host 开票、封票、确认到 Program 揭晓，均通过界面完成。原 Chrome 扩展另用内置模拟票源跑通，刷新后仍为 Confirmed。未用新弹窗重投真实表单。

复测时运行 `node test/rehearse-vote.js`，分别配对 Control 与 Host。保存模拟配置、开票，等待 11 秒。打开 Close voting now，检查最后同步时间仍更新。按 Esc 应保持 Open。再打开并确认，Verifying 阶段不可确认。Ready 时核对前两曲，Go back 应保持 Ready。重新打开并确认，刷新后检查曲序和第三首空槽。

**已更新为 100% 线下投票（无屏幕 QR Code / 无口令校验）**。以上为此前双组加权 + 二维码方案的历史交付记录；现行版本仅保留一道必填复选题、线下派发二维码、公开端不下发链接或口令，并移除 `public/overlay/vote-qr.js`。
