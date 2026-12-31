# 前端总控进度板（frontend/control 专用）

> 仅 `frontend/control` 维护，严禁后端线修改本文件。

## 当前基线（M0 初始化）

- [x] `static/index.html`、`static/style.css`、`static/game.js` 零构建 2D 机舱与双人联机 MVP 就位

## M1 · 3D 低模资产与 AIGC 建模路线

### Step 1：AIGC 资产目录归档 + 奇葩乘客头像接入 + GLB 资产清单与 Three.js 回退规格（负责人已拍板通过 · `38ca567`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **交付结果**：
  - [x] `45a4337` + 第 1 轮修复 `38ca567`（归档 6 张 AIGC 原图、`manifest.json` 去 BOM、`.award-card` 布局与聊天头像匹配修复），负责人已确认通过。

### Step 2：Three.js 等距 3D 低模机舱 + GLTFLoader 接入（已完成，进入 Step 3 冲刺）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **交付结果**：
  - [x] 已完成零构建 Three.js 等距 3D 低模机舱、消费 `manifest.json` 与程序化低模回退。

### Step 3：对标《ALL PASSENGERS BUCKLE UP》Steam 级 3D 喜剧演出与零依赖合成音效 + 6~8 人联机适配（`88d0a48` + `c894608`，进入 M1.5 合并升级）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前状态**：`88d0a48` + `c894608` 已接通音效与 8 人文案；`scene3d.js` 3D 粒子/动作/道具合并纳入 M1.5 一次补齐打磨。

### M1.5：Steam 级 3D 机舱表现力拉满 + 抛接道具 + 一键导出甩锅 PNG 长图（复审与验收中 · `8c1c62e`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前进度**：
  - [x] `frontend/dev` 已提交 `8c1c62e`
  - [ ] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）只读复审
  - [ ] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）独立验收

### M2：8 人搞笑职业大厅 + 突发事件横幅 + 3D 胜利彩纸 + 手机触屏开黑（复审与验收中 · `810fada`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前进度**：
  - [x] `frontend/dev` 已提交 `810fada`
  - [ ] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）只读复审
  - [ ] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）独立验收

### M2.5：3D 完整池化渲染 + 8 人同屏辨识度 + 断线重连与一键重开（复审与验收中 · `1baf9a8`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前进度**：
  - [x] `frontend/dev` 已提交 `1baf9a8`
  - [ ] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）只读复审
  - [ ] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）独立验收

### M3：局域网一键开黑 + 3 档难度选择 + 3D 云海与雷暴闪电氛围（复审与验收中 · `a1de30e`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前进度**：
  - [x] `frontend/dev` 已提交 `a1de30e`
  - [ ] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）只读复审
  - [ ] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）独立验收

### M3.5：3D 头顶聊天气泡 + 一键复制群聊开黑文案 + 机舱视觉终极抛光（最终修边中 · 准备提 PR）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **当前进度**：
  - [x] `frontend/dev` 已提交 `1da1121`
  - [x] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）全量验收 PASS
  - [x] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）仅报 1 个细节：`/api/server-info` 失败/404/localhost 时 `copyLanBtn` 仍隐藏
  - [ ] `frontend/dev` 修边：回退显示 `copyLanBtn` 并复制当前 `origin` 联机链接 → 准备提 GitHub PR（绝不直接合入 `master`）


### P0-1：黑匣子报告 PNG 最小闭环（执行中）
- **派活对象**：`frontend/dev`（Codex gpt-6.3-astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：文件边界清晰、仅改 `static/` 三文件的常规前端功能，符合统一 Codex low 路由。
- **任务边界**：仅 `static/index.html`、`static/style.css`、`static/game.js`；不加构建链，不改后端协议。
- **派发回执**：`request_id:b2303e2c-720c-45ad-a71e-4087c5ffe4a0`，已 accepted。
- **结果**：待开发完成后进入 `frontend/review` 只读审查，再进入 `frontend/verify` 双浏览器联机与报告导出验收。
- **备注**：负责人指定的 `docs/research/2026-12-30-competitors.md` 在当前工作区未找到，当前按任务书与现有代码执行。
- **review 结果**：`frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）PASS，无阻塞；建议仅为 data URL 释放可忽略优化。
- **verify 派发**：`frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`），`request_id:b6bfecb1-75ad-4393-a29e-a4033332b81b`，执行 P0-2 双浏览器联机与报告 PNG 导出独立验收。
- **浏览器硬规则已传达**：dev/review/verify 均收到要求，涉及浏览器操作必须使用 `ego-browser`（ego-lite）并先按 skill 指南操作，禁止系统 Chrome/Edge。当前 verify 通知回执：`68292744-c4e1-429d-a9de-8a5a0dcbeb2d`。

## P0 竞品调研拆单与实际派发（2026-12-30）

### P0-1 黑匣子报告 PNG 最小闭环
- **优先级**：P0
- **frontend/dev（Codex gpt-6.3-astra low）**：已通过 Orca 实际发送，`request_id:4c921847-6715-48d6-b8d4-a115e98c6480`。
- **文件边界**：仅 `static/index.html`、`static/style.css`、`static/game.js`。禁止后端协议、构建链、依赖和其他目录变更。
- **验收标准**：现有双人联机保持可用，一键导出可下载 PNG 黑匣子报告，报告含标题/玩家/事件/结果，失败有提示，桌面与窄屏可用，并提供自测证据。

### P0-2 双人联机 + 报告导出回归
- **优先级**：P0
- **frontend/review（只读）**：已通过 Orca 实际发送，`request_id:8704df40-0d12-4f29-a78a-7ed835443965`。
- **frontend/verify（独立只读）**：已通过 Orca 实际发送，`request_id:af0aac68-ad96-4a0e-a70e-60be42ee10c4`。
- **文件边界**：review/verify 只读，不改源码。浏览器必须使用 ego-browser（ego-lite），禁止系统 Chrome/Edge。
- **验收标准**：review 输出阻塞/建议/可忽略三级清单。verify 实起服务，双浏览器验证加入/同步/操作/PNG 导出，至少两条变异检查并记录原始证据，输出通过/不通过。
- **派发顺序**：dev 完成后进入 review，review 无阻塞后进入 verify。当前三工位已发送任务，等待各自回执。
- **省 Token 规范已传达**：dev/review/verify 已收到上下文重置、短派单模板、分级流水线、单主目标、最多 2 轮打回、10 行内固定汇报与闲置会话策略。后续派单执行该规范。
- **复杂度分级补充已传达**：后续派发前先判简单/普通/复杂。简单任务单 worker + control 抽检，普通任务 dev+verify，复杂任务完整流水线。任务书采用一句话目标、边界、验收、引用路径格式，后续工位只引用进度板/文件。
- **省 Token 规则补充2已传达**：单线单主目标串行、日额度>10%暂停非P0、晚间 RSI 自动化默认停用、chat>100条或任务完成换新会话、批次开始清理闲置会话、批次结束记录额度读数，均纳入后续执行。
- **额度读数**：本批未提供可读取的额度仪表，暂记“未提供”。

## 下一批：Canvas 游戏界面 + 黑匣子报告（已派发，串行执行）

- **批次评分**：`5/10(范围1、契约0、逻辑2、验证2、风险0)→L1→Codex low`；流程为 `frontend/dev 自测 → frontend/review 只读审查 → frontend/verify 独立浏览器验收`。
- **目标**：在现有联机 MVP 上完成 Canvas 游戏界面表现与局后黑匣子报告闭环，提升“0.5 秒看清危机/修复状态”和“每局可分享报告”两项可验证指标。
- **可改文件边界**：仅 `static/index.html`、`static/style.css`、`static/game.js`。禁止修改 `app/`、`tests/`、本文件以外的 `docs/`、构建链、依赖和协议。
- **后端冻结要求**：不得改 WebSocket 消息格式、字段名、事件语义或后端路由。仅消费 `DESIGN.md`、`README.md` 和现有前端契约。发现契约缺口时停在报告中，不自行扩展协议。
- **验收标准**：
  - 保留现有 WebSocket 双人联机和既有交互。
  - Canvas 清晰呈现工位危机、玩家、修复进度和状态反馈。
  - 局后报告展示标题、玩家、关键事件、结果及分享/导出入口。
  - 报告生成失败提供可见回退提示。
  - 桌面与窄屏不遮挡核心画布和按钮。
  - 昵称、聊天和报告文本保持转义。
  - dev 提供关键自测命令与结果，review 输出三级清单，verify 实测双浏览器与至少两条变异检查。
- **派发对象**：`frontend/dev`（Codex low）。
- **派发回执**：`operationId: 1798702457428-c00d3c6edca9432b9aaa84f08ba098f9`，`sessionId: 3b66759d-2841-4f43-8195-bee361cb6ab6`，worktree `frontend-dev`。
- **派发理由**：文件边界清晰、无协议变更、属于常规 Canvas/CSS/交互实现，符合 Codex low 路由。
- **参考路径**：`AGENTS.md`、`docs/PIPELINE.md`、`DESIGN.md`、`README.md`、`static/index.html`、`static/style.css`、`static/game.js`、`.agents/skills/design-principles/SKILL.md`、`.agents/skills/project-goals/SKILL.md`。
- **浏览器要求**：涉及浏览器操作时先按 ego-browser skill 使用 ego-lite，禁止系统 Chrome/Edge。
- **当前结论**：PASS（任务书已登记并派发，等待 dev 自测回执）。
- **额度读数**：本批未提供可读取的额度仪表，暂记“未提供”。

### Dev 阶段回报
- **结果**：PASS（dev 回报已完成前端闭环）。
- **改动范围**：`frontend/dev` 仅涉及 `static/index.html`、`static/style.css`、`static/game.js`。
- **证据**：dev session `3b66759d-2841-4f43-8195-bee361cb6ab6`，回报包含改动文件与自测结果，待 review 对工作树差异做独立核验。

### Review 阶段（已派发）
- **对象**：`frontend/review`（Antigravity，只读）。
- **回执**：`operationId: 1798702975888-0c40777af27b4fe595cd529b9b257068`，`sessionId: dc44d7eb-1412-4a60-9007-b22679f0e603`。
- **验收范围**：协议冻结、XSS/转义、响应式布局、Canvas 可读性、报告失败回退、git diff 证据。
- **当前结论**：等待 review。只有 review 无阻塞后才派发 verify。
- **Review 当前状态**：进行中。review 正在使用 ego-browser 采集桌面与窄屏证据，尚未返回三级结论，因此暂不派发 verify。

### Review 阶段回报
- **结果**：FAIL / 阻塞，暂不派发 verify。
- **阻塞项**：3D 层遮挡 Canvas/HUD/lobby；390×844 布局遮挡与大厅裁切；聊天 `class` 属性注入风险；报告回退弹窗无法稳定关闭且 PNG 长文本截断/无失败回退。
- **证据**：review session `dc44d7eb-1412-4a60-9007-b22679f0e603`，ego-browser 截图与详细清单已返回。
- **返工派发**：已将 4 项阻塞退回 dev，request `d7d5d41b-6b93-4fae-8bf0-848da9704fce`。修复后重新 review，PASS 后才派 verify。

### 修复后复审
- **派发**：`frontend/review` session `814be4b3-f344-4518-950d-f958f5b5f39f`，operation `1798706659581-767f6f49dc404516a92d8c5faecfc78e`。
- **状态**：复审进行中，尚未返回 PASS/FAIL。通过后立即派 `frontend/verify`，验收桌面、390×844、双人 WebSocket、报告关闭/PNG 和 role 注入变异。
- **环境约束**：本机缺 `websockets`/`wsproto` 时只记录为 verify 环境前置条件，不改仓库依赖。

## B＋D Steam 品质前端重做批次（已派发）
- **评分**：`8/10(范围2、契约0、逻辑2、验证2、风险2)→L2→Codex medium/high；dev→review→verify→人类负责人合并`。
- **目标**：推翻旧前端视觉，重做 3D 机舱主屏、90 年代 CRT 航空终端 HUD、FLIGHT RECORDER 黑匣子报告。
- **硬约束**：只改 `static/`；WebSocket 消息格式、字段名、事件语义和后端路由冻结；不改 `app/`、`tests/`、协议，不引入 PixiJS 或构建链。
- **派发对象**：`frontend/dev`（Codex），session `6bc44d46-cab5-4db6-9899-10c88dd1d967`，operation `1798708000434-e98c30adc8f8427381cd5ebc2dcabd52`。
- **验收重点**：3D 主视觉、CRT HUD、报告关闭/PNG、桌面与 390×844、联机交互、XSS/role 注入安全、ego-browser 证据。
- **环境说明**：若真实 WebSocket 仍因缺 `websockets`/`wsproto` 失败，交由 verify 环境解决，不修改仓库依赖。
- **当前状态**：PASS（任务已登记并派发，等待 dev 自测）。

### B＋D 复审回报（继续返工）
- **结果**：FAIL，仍有 2 项阻塞，暂不派 verify。
- **阻塞**：390×844 局内状态条/触控区/事件横幅互相遮挡；PNG 导出在错误字号下测量，长文本仍被裁切。
- **附加修复要求**：role 原型键白名单防御、远程重开时重置报告关闭状态、PNG 成功后清除失败提示。
- **返工派发**：已发送至 B＋D dev，request `f00c115c-0ef2-4d5f-8ab4-c6774464db51`。修复后重新 review，PASS 才进入 verify。

### 最终提交与 PR
- **review**：PASS（session `57e95ab7-bef6-4905-86fd-d5e53bafcceb`，无阻塞）。
- **verify**：PASS（session `7a591ba8-1808-4924-b486-e47ef7d330a7`，桌面/390×844、联机、报告、PNG、role 注入均通过）。
- **提交**：`64f4997`，已推送 `origin/frontend/dev`。
- **PR**：现有 GitHub PR `https://github.com/zhugela/trash-jets-ai/pull/2`，未在本地合并 `master`。
- **人类负责人动作**：请在 GitHub 查看 diff、检查 PR #2 后合并到 `master`。
