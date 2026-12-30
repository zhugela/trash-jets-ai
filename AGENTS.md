# AGENTS.md · 糊弄航空（TrashJets AI）多工作区协作硬规则

> 所有进入本仓库的 Agent（Antigravity / Codex / Claude）必须先读本文件与 `docs/PIPELINE.md`。

## 1. 工作区边界（严禁越界）

| 工作区 / 分支 | 角色 | 允许改动的路径 | 严禁改动 |
|---|---|---|---|
| `master` | 人类负责人操作区 | 仅限人类看 diff、审改动、合并提交 | **所有 Agent 禁止直接改动 `master`** |
| `frontend/control` | 前端总控（Codex low） | `docs/FRONTEND_PROGRESS.md`、协调与合并 `frontend/dev` | `app/`、`tests/`、`docs/BACKEND_PROGRESS.md` |
| `frontend/dev` | 前端开发（Codex low） | `static/`（后续可扩展 `frontend/`） | `app/`、`tests/`、`docs/BACKEND_PROGRESS.md` |
| `frontend/review` | 前端审查（Codex low） | **只读**（不改业务代码，仅输出阻塞/建议/可忽略三级审查意见） | 全部源码 |
| `frontend/verify` | 前端独立验收（Codex low） | **只读**（不改业务代码，真跑浏览器/渲染/双人联机与变异检查） | 全部源码 |
| `backend/control` | 后端总控（Codex low） | `docs/BACKEND_PROGRESS.md`、协调与合并 `backend/dev` | `static/`、`frontend/`、`docs/FRONTEND_PROGRESS.md` |
| `backend/dev` | 后端开发（Codex low） | `app/`、`tests/`、`requirements.txt` | `static/`、`frontend/`、`docs/FRONTEND_PROGRESS.md`、严禁删除或弱化既有测试断言 |
| `backend/review` | 后端审查（Codex low） | **只读**（审 diff、并发/超时/AI 幻觉防护/安全，输出三级审查意见） | 全部源码 |
| `backend/verify` | 后端独立验收（Codex low） | **只读**（实跑 `pytest -v` + 至少 2 条变异验证，不采信自述） | 全部源码 |

## 2. 总控派活路由（省钱模式：默认统一 Codex）

`frontend/control` 与 `backend/control`（Codex `gpt-6.3-astra` low）默认统一使用 Codex，控制成本：
- **默认全部工位 → `codex`（gpt-6.3-astra low）**：总控、dev、review、verify 都用 Codex low；GPT 订阅额度每日重置，常规任务直接使用。
- **复杂任务例外**：确有复杂架构/疑难根因时先由总控拆解，必要时向负责人申请批准后再启用 `antigravity` 或高推理档；不主动启用 Antigravity 或 Claude/DeepSeek 等计费模型。
- 派活方式：通过 `orca agent launch --agent codex --model gpt-6.3-astra --effort low --worktree <工位-worktree> --prompt '<任务书>'` 或向对应会话发送任务；每次派活必须在进度板注明执行 Agent 与理由。

## 3. 三大基础决策技能（`.agents/skills/`）

所有总控、审查与验收 Agent 在做方案决策、需求拆解和验收前，优先调用项目内 3 个核心技能：
- `/design-principles`（`.agents/skills/design-principles/SKILL.md`）：遇到分叉时的取舍铁律
- `/project-goals`（`.agents/skills/project-goals/SKILL.md`）：整机与各子系统的可验证过线标准
- `/empirical-research`（`.agents/skills/empirical-research/SKILL.md`）：新想法/模型选型先小样本实测再派给 `dev`

## 4. 浏览器使用规则（硬约束）

- Agent 启动浏览器做网页访问、联调、验收、截图或自动化测试时，统一使用 **ego-browser（ego-lite）**：先运行 `ego-browser skill` 并按其指南操作。
- 可使用 ego-browser 的多窗口/多标签能力，为每个任务开独立窗口（例如双人联机、窄屏验收各开一个），互不干扰。
- 不要启动或占用系统 Chrome（谷歌）、Microsoft Edge（微软）等用户浏览器窗口/Profile，也不要用它们替代 ego-browser。
- ego-browser 无法启动或连接失败时，按其参考文档排查并等待，不要自行改用其他浏览器。

## 5. 省 Token 作业规范（硬约束）

> 目标：任务本身花的 token 应占大头，历史上下文重复发送和冗长汇报越少越好。

0. **派发前先判复杂度**：总控拆单时先标 `简单 / 普通 / 复杂`：
   - **简单任务**（单文件/文档/进度/文案/样式微调、无契约变化）：用**最便宜的可用模型**，只派 1 个 worker，复用现有对应 dev 工位/分支，**不新建分支/worktree、不拆 review/verify 多工位**，control 抽检即可；
   - **普通任务**：Codex `gpt-6.3-astra` low，走 dev + verify（合并 review 抽查）；
   - **复杂任务**：才申请提档并走完整流水线。
   - **不复述目标**：任务书只写一次一句话目标 + 边界 + 验收 + 引用路径；后续工位只引用进度板/文件，不每站重复转述用户原话或整段需求。

1. **任务级上下文重置**：每个任务/批次开始前清空上下文或新开会话，不沿用已有数百条历史的长会话；**单个 chat 超过 100 条消息或完成一个任务后即换新会话**；旧会话及时关闭；跨会话状态只写进 `docs/FRONTEND_PROGRESS.md`、`docs/BACKEND_PROGRESS.md` 等进度文件。
2. **短任务书**：新会话先读 `AGENTS.md`、`docs/PIPELINE.md` 与当前进度文件，不把大段文档全文粘进聊天；任务书统一短模板：`目标 / 可改文件边界 / 验收标准 / 参考文件路径`，禁止整段回传已有文档。
3. **分级流水线**（避免所有任务都走四级）：
   | 任务类型 | 最小流程 |
   |---|---|
   | 纯文档/进度/文案 | 1 个 dev 实现 → control 抽检（跳过独立 review/verify） |
   | 普通功能/小修 | control → dev → verify（verify 只读验收并合并 review 抽查，不拆两个长会话） |
   | 高风险/跨模块/契约改动 | control → dev → review → verify（完整闭环） |
   一次只派一个主目标；能合并的小改动合并成一批；发现阻塞打回不超过 2 轮，第 3 轮仍不过升级 control 决策。
4. **输出与汇报控量**：测试用 `pytest -q` 摘要、`git diff --stat`、`tail/head`；完整日志写入文件，聊天只回摘要+退出码。汇报固定短格式：`PASS/FAIL + 改动文件 + 证据路径/关键命令 + 残余风险`，正文 ≤10 行；禁止贴长日志/整份报告。
5. **证据落盘共享**：审查清单、验收证据写入仓库文档，control 只在需要时读文件；多工位引用同一文件路径，不反复全文转发；浏览器验收只报文件路径与结论，不贴大量 DOM/console 文本。
6. **会话与模型**：闲置/重复的旧会话及时关闭，存档以仓库文件为准；默认 Codex `gpt-6.3-astra` low，长篇上下文/低判断任务可等额度重置或经负责人批准分流，只有复杂任务才申请提档；不让 master/control 代做可交给 worker 的重复阅读/整理。
7. **并发与额度预算**：
   - 同一时间只允许**一条线一个主目标**在跑；前后端、两个项目不要同时并行开工，除非负责人明确批准；
   - 周额度日均消耗目标 **≤9%**；单日读数超过 10% 时立即暂停非 P0 任务并向负责人报告，优先只做 P0；
   - 每晚 RSI 自动扫描等后台自动化任务**默认停用**，恢复需负责人批准；
   - 每个批次开始前关闭闲置/重复旧会话；每批结束在进度板记一行当前额度读数与下次预算提醒。

## 附：节省 Token 执行检查清单

- [ ] 本轮是否只跑一条线一个主目标？是否避免了多线并行？
- [ ] 是否新开会话/重置上下文（未沿用超 100 条消息的旧 chat）？
- [ ] 任务书是否用短模板且只写一次目标、未复述用户原话？
- [ ] 是否按复杂度评级选了最便宜模型并跳过不必要的 review/verify？
- [ ] 日志是否写文件、汇报是否 ≤10 行且只给证据路径？
- [ ] 闲置旧会话是否已关闭、后台自动化是否未擅自开启？

## 3. 技术红线

1. **快慢脑绝不耦合**：`app/engine.py`（15Hz 快脑）严禁直接等待 LLM HTTP 请求；所有 AI 调用留在 `app/ai_brain.py` 异步任务中，且必须有超时与内置喜剧回退。
2. **契约先行**：若需要修改 WebSocket 消息格式（`DESIGN.md` 第 3 节），必须由 `backend/control` 与 `frontend/control` 协商定稿后再分别派发给 `dev`。
3. **验证驱动**：未实跑命令与测试输出前，禁止声称“已完成/已修复”。
