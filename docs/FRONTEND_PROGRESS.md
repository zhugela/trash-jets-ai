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

## PR #2 合并后主动审计与修复批次
- **审计结论**：PR #2 已合并到 `origin/master`，主动审查发现高优先级问题，不能追加到旧 PR，需新修复 PR。
- **评分**：`10/10(范围2、契约2、逻辑2、验证2、风险2)→L3→Codex 6.3 Astra max；dev→Codex review→Codex verify→新 PR`。
- **模型策略**：按负责人要求停止 Antigravity，后续 dev/review/verify 统一使用 Codex 6.3 Astra max。
- **修复派发**：Codex session `d47f0935-a592-4c2e-9166-1d8f0c22d0b0`，operation `1798728546370-38f483d2aff3414186c7a35d8c634080`。
- **重点问题**：难度枚举协议不匹配、3D 纹理回退与层级、15Hz 音效重复、断线/报告状态死锁、窄屏触控遮挡、show3DBubble 缺失、失焦卡键。
- **当前结论**：进行中，禁止本地合并，完成后创建新 PR。

### PR #3 范围收窄重派
- **评分**：`8/10(范围1、契约2、逻辑2、验证2、风险1)→L2→Codex 6.3 Astra xhigh；dev→review→verify→PR`。
- **保留范围**：3D 主屏稳定/回退/层级、难度协议 `chill/normal/chaos`、断线恢复与报告状态恢复。
- **明确排除**：音效、头像资源、`static/sfx.js`、后端、测试、依赖和协议定义变更。
- **重派回执**：request `7020ed25-b108-4cfb-8d22-639cc107997d`，dev session `d47f0935-a592-4c2e-9166-1d8f0c22d0b0`。
- **当前状态**：等待 dev 按收窄范围实现，完成后自动进入 review。

### 持续任务模式已启动
- **模型**：Codex `gpt-6.3-astra`，最高 `xhigh`。
- **流水线**：dev 完成后自动串行交接 review，再交接 verify，阻塞自动回 dev。
- **范围**：仅 3D 主屏、难度协议 `chill/normal/chaos`、断线恢复；音效和头像暂不做。
- **回执**：request `3e2dccfa-3b0c-4879-aa5c-bd7dd7126f5b`，dev session `d47f0935-a592-4c2e-9166-1d8f0c22d0b0`。

## 持续前端目标（按 poteto-mode 运行）

- **目标**：持续把 TrashJets AI 前端推进到可发布的 Steam 品质，每批只做一个可验证的功能切片。
- **串行规则**：同一时间只运行一条前端主线。每批按 `frontend/dev → frontend/review → frontend/verify → PR` 执行。
- **自动回流**：review 有阻塞时自动回 dev 修复，review 无阻塞才进入 verify；verify 失败时回 dev，并保留失败证据。
- **模型**：dev、review、verify 统一使用可用最高配置 `gpt-6.3-astra + xhigh`。
- **范围纪律**：每批任务书先写目标、文件边界、验收标准、评分和参考路径。不得无目标连续制造改动或 PR。
- **当前产品方向**：3D 机舱主屏、CRT 航空终端 HUD、稳定联机、难度协议一致、断线恢复、可分享黑匣子报告。
- **每批交付**：代码提交、关键命令、浏览器证据、review 结论、verify 结论和 PR 链接。
- **暂停条件**：当天 quota guard、环境缺失、协议不清或证据不足时停在当前交接点并报告，不伪造完成。
- **当前批次**：保留 3D、难度协议、断线恢复，暂不做音效和头像。

### 持续目标增强：自动自愈与无人值守
- **自动处理**：普通命令失败、浏览器脚本失败、review 阻塞、verify 失败、临时服务失败和重复性环境错误，由 control 自动诊断、重试或回 dev 修复。
- **额度策略**：每批重新读取 quota guard 日期。非当天的旧暂停状态不阻塞当前批次。当天额度触发时自动停在安全交接点并记录原因，不伪造完成。
- **批准策略**：常规开发、审查、验证、提交和 PR 更新按既有授权自动执行。涉及删除数据、强制覆盖、生产发布、付款、密钥或不可逆外部操作时保留人工批准边界。
- **当前批次**：dev 正在复测 CDN 失败回退布局，尚未完成 PASS，之后自动 review→verify→PR。

### 2026-12-31 B+D 窄屏回退流水线收口
- **评分/档位/模型**：10/10(范围2、契约2、逻辑2、验证2、风险2)→L3→Codex 6.3 Astra xhigh；dev→review→verify→PR。
- **dev**：提交 `0c81bb0`，仅改 `static/game.js`、`static/style.css`，已推送 `frontend/dev`。`node --check` 三文件通过，`git diff --check` 通过。
- **review**：PASS。证据 `C:\Users\Administrator\ego\trashjets-review-20270101\evidence-final.txt`。
- **verify**：PASS。证据报告 `C:\Users\Administrator\orca\workspaces\trash-jets-ai\frontend-verify\verify-report-20270101.md`。覆盖同源 backend welcome、1280×900、390×844、三档难度、3D、CDN fallback、双页广播、断线禁用、自动重连和输入恢复。
- **PR**：`https://github.com/zhugela/trash-jets-ai/pull/3`，保持 OPEN，未在本地合并。
- **环境处理**：用户环境安装 `websockets 17.4`、`wsproto 1.3.2`，未改仓库依赖。`PAUSED.json` 日期为 `2026-12-31`，当前日期为 `2027-01-01`，不触发暂停。
- **残余风险**：`frontend-verify` 工作区缺少 `.agents/skills/agent-dispatch/SKILL.md`，但不影响本批验收结果。
### 2027-01-01 下一批任务书：危机分诊 HUD
- **目标**：把局内危机栏升级为一眼可扫的 CRT 分诊条，明确工位、标题、修复进度与紧急状态，提升 0.5 秒内看清着火工位的目标。保持联机协议不变。
- **可改文件边界**：`frontend/dev/static/game.js`、`frontend/dev/static/style.css`、必要时 `frontend/dev/static/index.html`。不得改 `app/`、`tests/`、依赖、协议定义、音效、头像。
- **验收标准**：危机条使用现有 `station/title/progress` 数据并安全转义，空闲/告警状态可区分，键盘与触控不被遮挡。桌面 1280×900 与 390×844 无横向溢出，`node --check`、`git diff --check` 通过，ego-browser 截图和静态证据可复核。
- **参考路径**：`AGENTS.md`、`docs/PIPELINE.md`、`DESIGN.md`、`.agents/skills/design-principles/SKILL.md`、`.agents/skills/project-goals/SKILL.md`、`static/index.html`、`static/style.css`、`static/game.js`、`static/scene3d.js`。
- **评分/路由**：6/10(范围2、契约0、逻辑1、验证2、风险1)→L2→Codex 6.3 Astra xhigh；dev→review→verify→PR。
- **假设与判据**：若新增分诊条在桌面/窄屏都能稳定展示每个 active crisis 的工位与进度，且不增加协议字段、不遮挡触控，则采纳进入流水线。
- **状态**：准备派发，上一批 PR #3 保持 OPEN。

### 2027-01-01 危机分诊 HUD 收口
- **评分/档位/模型**：`6/10(范围2、契约0、逻辑1、验证2、风险1)→L2→Codex 6.3 Astra xhigh`；串行 `dev→review→verify→PR`。
- **dev**：提交 `cd6aff6`，只改 `static/game.js`、`static/style.css`、`static/index.html`，已推送 `origin/frontend/dev`。`node --check static/game.js` 与 `git diff --check` 通过。
- **review**：PASS。初审发现头像调用被误删，已退回 dev 恢复 `${avatarMarkup(title)}`，复审清零。审查 session `7b5ee848-7589-4137-b326-ef6193087b4d`。
- **verify**：PASS。独立 ego-browser 证据目录 `C:\Users\Administrator\ego-runs\trashjets-verify-20270101-v3\`。覆盖 1280×900、390×844、空闲/告警、危机卡字段、无横向溢出、Canvas/HUD/触控无重叠、XSS 节点为 0、`window.__xss` 未触发、进度 0–100 夹逼和头像加载。
- **PR**：更新现有 PR `https://github.com/zhugela/trash-jets-ai/pull/3`，未在本地合并 `master`。PR body 已补充本批摘要与证据。
- **残余风险**：XSS 与进度边界采用浏览器注入状态验证，真实后端空闲/告警状态通过。`frontend-dev/evidence/` 为未跟踪证据目录，已明确排除提交。
- **额度记录**：`PAUSED.json` 日期为 2026-12-31，按 Asia/Shanghai 当前日期 2027-01-01 视为过期，本批继续执行。

### 2027-01-01 下一批任务书：3D 危机聚焦镜头
- **目标**：当已有 active crisis 时，在现有 3D 机舱主屏上为对应工位增加明确的聚焦/脉冲标记，并在危机清空时恢复待机视觉。继续消费现有 station/crisis 数据，不改联机协议，不改音效和头像。
- **可改文件边界**：`frontend/dev/static/scene3d.js`、`frontend/dev/static/game.js`、必要时 `frontend/dev/static/style.css`。不得改 `app/`、`tests/`、依赖、协议定义、`static/sfx.js` 或头像资源。
- **验收标准**：active crisis 的 station 能映射到 3D 工位标记，空闲/告警状态可区分，标记不遮挡 Canvas/HUD/触控，桌面 1280×900 与 390×844 无横向溢出，CDN/3D fallback 不报错，`node --check` 与 `git diff --check` 通过，ego-browser 提供可复核截图和边界证据。
- **参考路径**：`AGENTS.md`、`docs/PIPELINE.md`、`DESIGN.md`、`.agents/skills/design-principles/SKILL.md`、`.agents/skills/project-goals/SKILL.md`、`.agents/skills/empirical-research/SKILL.md`、`static/scene3d.js`、`static/game.js`、`static/style.css`、`static/index.html`。
- **评分/路由**：`7/10(范围2、契约0、逻辑2、验证2、风险1)→L2→Codex 6.3 Astra xhigh`；串行 `frontend/dev→frontend/review→frontend/verify→现有 PR #3`。
- **后端冻结要求**：只读现有消息字段和事件语义。发现契约缺口时停在报告中，不自行扩展协议。
- **状态**：任务书已登记，准备派发 `frontend/dev`。上一批 PR #3 保持 OPEN。
- **派发回执**：`operationId: 1798742020269-052babb1db2e418e9f85d75e7d129310`，`sessionId: da711b29-cf8e-45cb-9b83-7fcde5081d85`，worktree `frontend-dev`。
- **派发理由**：单模块 3D/Canvas 视觉与状态联动，协议冻结且边界清晰，按 L2 走 Codex xhigh，再交独立 review/verify。

### 2027-01-01 3D 危机聚焦镜头收口
- **评分/档位/模型**：`7/10(范围2、契约0、逻辑2、验证2、风险1)→L2→Codex 6.3 Astra xhigh`；串行 `dev→review→verify→PR`。
- **dev**：提交 `e1fdb30`，只改 `static/game.js`、`static/scene3d.js`，已推送 `origin/frontend/dev`。新增工位待机环、危机聚焦脉冲环和 `FOCUS // ALERT` 标记，2D fallback 同步语义。
- **review**：PASS，无阻塞。审查 session `4191e170-d359-4a8d-93a4-3ea11e78ecb7`。建议项为 390×844 与 CDN fallback 交由 verify 强制复测。
- **verify**：PASS。证据 `C:\Users\Administrator\ego-runs\trashjets-verify-20270101\evidence-summary.md`。覆盖桌面 1280×900、移动 390×844、CDN 阻断 fallback、WebSocket 维修到 98.8% 后清空 `engine_top`、无横向溢出和无 Canvas/HUD/触控重叠。`node --check` 两文件与 `git diff --check` 通过。
- **PR**：更新现有 PR `https://github.com/zhugela/trash-jets-ai/pull/3`，未在本地合并 `master`。PR body 已补充本批摘要与证据。
- **残余风险**：严格视觉复核可让浏览器观察端与注入 WebSocket 客户端同时保持连接。`frontend-dev/evidence/` 仍为未跟踪目录，已排除提交。
- **额度记录**：`PAUSED.json` 日期为 2026-12-31，按 Asia/Shanghai 当前日期 2027-01-01 视为过期，本批继续执行。

### 2027-01-01 下一批任务书：机舱损伤遥测视觉层
- **目标**：把现有 hull/altitude/rating 状态转成 3D 机舱的轻量损伤遥测视觉层，在高损伤或低高度时给出 CRT 色偏、边缘警示和稳定的恢复过渡，让玩家不读数也能感到风险变化。保持协议、音效和头像不变。
- **可改文件边界**：`frontend/dev/static/scene3d.js`、`frontend/dev/static/game.js`、必要时 `frontend/dev/static/style.css`。不得改 `app/`、`tests/`、依赖、协议定义、`static/sfx.js` 或头像资源。
- **验收标准**：只消费现有 `stats.hull`、`stats.altitude`、`stats.rating`，数值安全夹逼且不注入 DOM；高风险/低风险/恢复三态视觉可区分；3D 与 2D fallback 不报错，CDN/3D 失败仍可玩；1280×900 与 390×844 无横向溢出、Canvas/HUD/触控无重叠；`node --check`、`git diff --check` 与 ego-browser 证据通过。
- **参考路径**：`AGENTS.md`、`docs/PIPELINE.md`、`DESIGN.md`、`.agents/skills/design-principles/SKILL.md`、`.agents/skills/project-goals/SKILL.md`、`.agents/skills/empirical-research/SKILL.md`、`static/scene3d.js`、`static/game.js`、`static/style.css`、`static/index.html`。
- **评分/路由**：`7/10(范围2、契约0、逻辑2、验证2、风险1)→L2→Codex 6.3 Astra xhigh`；串行 `frontend/dev→frontend/review→frontend/verify→现有 PR #3`。
- **后端冻结要求**：只读现有消息字段和事件语义。发现契约缺口时停在报告中，不自行扩展协议。
- **状态**：任务书已登记，准备派发 `frontend/dev`。上一批 PR #3 保持 OPEN。
- **派发回执**：`operationId: 1798743878562-33865de0d48f424ba53dc01dd06cf128`，`sessionId: b8711cdf-ec6c-4b40-93cf-312e0cdce625`，worktree `frontend-dev`。
- **派发理由**：单模块 3D/Canvas 视觉状态联动，协议冻结且可验证，按 L2 使用 Codex xhigh，再交独立 review/verify。

### 2027-01-01 额度熔断安全交接：机舱损伤遥测视觉层
- **状态**：PAUSED，非 P0 任务已停止。未派发 review/verify，未提交、未推送、未更新 PR。
- **dev 工作树**：session `b8711cdf-ec6c-4b40-93cf-312e0cdce625` 已结束并保留未提交改动：`static/game.js`、`static/scene3d.js`、`static/style.css`，未跟踪 `evidence/` 未纳入源码。
- **已完成检查**：`node --check` 两个已改 JS 文件、`git diff --check` 通过。浏览器实测未完成，不能声称本批通过。
- **已实现但待复核**：stats 夹逼、critical/stable/recovering 三态、CRT 边缘/色偏、2D overlay、3D 灯光与滤镜。dev 额外移除 `stats.turbulence` 消费，改由危机数量与三项遥测严重度驱动摇摆，恢复额度后需 review 判断是否符合范围。
- **恢复条件**：负责人清理 `C:\Users\Administrator\.orca-quota-guard\PAUSED.json` 后，从当前未提交工作树继续 `review→verify→PR`。不得在暂停文件存在期间新开任务或继续非 P0 工作。

### 2027-01-01 遥测切片复审返工
- **结果**：review FAIL，阻塞仅 1 项。`static/game.js` 的 `syncCabinTelemetry` 使用 `$(".canvas-wrap")`，而 `$` 只支持 `getElementById`，导致三态 class 与 CSS 遥测变量无法更新。
- **返工评分/路由**：`9/10(范围2、契约0、逻辑2、验证2、风险1+同类漏测2)→L3→Codex 6.3 Astra xhigh→dev→review→verify→PR`。
- **最小修复**：改用 `document.querySelector(".canvas-wrap")` 或等价的按 id 获取。不得扩大范围，不改协议、音效、头像、后端、测试或依赖。
- **复审证据**：review session `dfe6b54c-16af-4610-9743-0a8fb1a7d868`，证据 `C:\Users\Administrator\orca\ego\trashjets-review-20270101\`。
- **当前状态**：准备回流 `frontend/dev`，修复后重新 review，PASS 才进入 verify。
- **dev 修复结果**：PASS。`static/game.js` 改为 `document.querySelector(".canvas-wrap")`，`node --check static/game.js` 与 `git diff --check` 通过。未提交、未推送，准备复审。
- **复审结果**：PASS。session `96e0755a-1a37-48f1-b154-e9eec2ce31d6`。阻塞已清零，`.canvas-wrap` 三态 class 与 CSS 变量已真实写入。桌面 1280×900 三态、无横向溢出和 3D canvas 挂载通过。建议由 verify 补跑 390×844 与强制 CDN/3D fallback。
- **复审证据**：`C:\Users\Administrator\AppData\Local\Temp\trash-jets-telemetry-review-20270101\desktop-results.json`。

### 2027-01-01 遥测切片 verify 返工
- **结果**：verify FAIL。静态检查通过，但阻塞为 `ratingRisk` 已计算却未写入 `--telemetry-rating-risk`，且本切片缺少新的 stable/critical/recovering 浏览器断言。
- **返工评分/路由**：`10/10(范围2、契约0、逻辑2、验证2、风险1+同类漏测2+复审漏测2)→L3→Codex 6.3 Astra xhigh→dev→review→verify→PR`。
- **最小修复**：在 `syncCabinTelemetry` 写入 `--telemetry-rating-risk`，补采三态浏览器证据。不得扩大范围，不改协议、音效、头像、后端、测试或依赖。
- **verify 证据**：session `9a2f8fb3-08e0-4422-909e-7f15a56adfc5`，`frontend-verify/evidence/telemetry-20270101/`。
- **当前状态**：回流 `frontend/dev`，修复后重新 review，再 verify。
- **dev 返工结果**：源码修复 PASS，`syncCabinTelemetry` 新增 `--telemetry-rating-risk` 写入，`node --check` 两个 JS 与 `git diff --check` 通过。浏览器三态更新后未重新采集，保留验证残余风险，未提交/推送。
- **复审结果**：PASS。session `042e474b-a1b4-4e2c-8675-f5f0b518573e`。阻塞无，建议补 CSS 默认 `--telemetry-rating-risk: 0` 并补 critical/recovering 浏览器变异证据。代码范围和静态检查通过。

### 2027-01-01 目标暂停交接
- **状态**：PAUSED，用户已清除/暂停当前持续目标。已停止 verify session `8eeb1878-9be2-487f-8344-8fbe3d085dbf`，未修改、提交或推送。
- **当前工作树**：`frontend/dev` 仍保留遥测切片未提交改动 `static/game.js`、`static/scene3d.js`、`static/style.css`，`evidence/` 未跟踪且未纳入提交。
- **已完成**：review PASS，阻塞修复包含 selector 与 `--telemetry-rating-risk` 写入，静态检查通过。
- **待恢复**：verify 尚未开始浏览器验收。恢复后从现有工作树继续，不新开并行线。
