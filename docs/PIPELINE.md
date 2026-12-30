# TrashJets AI · Orca 双线流水线协作手册

> 复刻成熟的前后端分离多工作区流水线：`master` 为人类操作区，下面分设 `frontend/control` 与 `backend/control` 两条独立总控线，各自管理 `dev / review / verify` 三个子工作区，文件边界零重叠。

## 一、工作区拓扑

```text
master (人类操作区：看 diff、审改动、最终合并，Agent 不碰)
├── frontend/control  [Codex gpt-6.3-astra low]  前端总控：拆任务、派 dev、调 review/verify、维护 docs/FRONTEND_PROGRESS.md
│   ├── frontend/dev     [Codex gpt-6.3-astra low]  前端实现：只改 static/（或 frontend/）
│   ├── frontend/review  [Codex gpt-6.3-astra low]  前端只读审查：审 diff + XSS/安全/交互体验 → 三级清单
│   └── frontend/verify  [Codex gpt-6.3-astra low]  前端独立验收：实起服务 + 浏览器真测双人联机/渲染 + 变异复核
└── backend/control   [Codex gpt-6.3-astra low]  后端总控：拆任务、派 dev、调 review/verify、维护 docs/BACKEND_PROGRESS.md
    ├── backend/dev      [Codex gpt-6.3-astra low]  后端实现：只改 app/、tests/、requirements.txt
    ├── backend/review   [Codex gpt-6.3-astra low]  后端只读审查：审 diff + 并发/超时/AI 容错/安全 → 三级清单
    └── backend/verify   [Codex gpt-6.3-astra low]  后端独立验收：实跑 pytest -v + >=2 条变异测试，不采信自述
```

> 默认统一 Codex `gpt-6.3-astra` low（省钱模式）；确有复杂架构/疑难根因时先由总控拆解，必要时向负责人申请批准后再启用 Antigravity 或高推理档；不主动启用额外计费模型会话。

## 二、单次需求标准流转（前后端各自闭环）

1. **总控拆单（`control`）**：明确本次批次改动目标、允许改动文件与验收口径，记录到对应的 `docs/*_PROGRESS.md`。
2. **开发实现（`dev`）**：仅修改本线允许目录，完成最小可用实现并自跑本地检查（后端 `python -m pytest -v` / 前端起服实看），严禁越界改另一条线文件。
3. **只读审查（`review`）**：基于 `git diff` 输出三级问题清单（`阻塞 / 建议 / 可忽略`）；存在阻塞项直接打回 `dev` 修复。
4. **独立验收（`verify`）**：不采信自述，独立跑全量测试 / 浏览器实测 + 至少 2 条变异验证，给出「通过 / 不通过 + 原始证据」。
5. **总控汇总 → 人类在 `master` 审核合并**。

## 三、省 Token 作业规范（硬约束）

0. **派发前先判复杂度**：总控拆单时先标 `简单 / 普通 / 复杂`：
   - **简单任务**（单文件/文档/进度/文案/样式微调、无契约变化）：用**最便宜的可用模型**，只派 1 个 worker，复用现有对应 dev 工位/分支，**不新建分支/worktree、不拆 review/verify 多工位**，control 抽检即可；
   - **普通任务**：Codex `gpt-6.3-astra` low，走 dev + verify（合并 review 抽查）；
   - **复杂任务**：才申请提档并走完整流水线。
   - **不复述目标**：任务书只写一次一句话目标 + 边界 + 验收 + 引用路径；后续工位只引用进度板/文件，不每站重复转述用户原话或整段需求。
1. **任务级上下文重置**：每个任务/批次开始前清空上下文或新开会话，不沿用已有数百条历史的长会话；**单个 chat 超过 100 条消息或完成一个任务后即换新会话**；旧会话及时关闭；跨会话状态只写进 `docs/FRONTEND_PROGRESS.md` / `docs/BACKEND_PROGRESS.md`。
2. **短任务书**：任务书统一短模板 `目标 / 可改文件边界 / 验收标准 / 参考文件路径`；新会话只读 `AGENTS.md`、本手册和当前进度文件，不粘贴大段文档全文。
3. **分级流水线**：
   - 纯文档/进度/文案：dev 实现 → control 抽检，跳过独立 review/verify；
   - 普通功能/小修：control → dev → verify（只读验收合并 review 抽查，不拆两个长会话）；
   - 高风险/跨模块/契约改动：control → dev → review → verify 完整闭环。
   一次只派一个主目标；小改动合并成批；阻塞打回不超过 2 轮，第 3 轮升级 control 决策。
4. **输出与汇报控量**：测试用 `pytest -q`、`git diff --stat`、`tail/head`；完整日志写文件，聊天只回摘要+退出码。汇报固定短格式：`PASS/FAIL + 改动文件 + 证据路径/关键命令 + 残余风险`，正文 ≤10 行。
5. **证据落盘共享**：审查清单/验收证据写入仓库文档，多工位引用同一路径，不全文转发；浏览器验收只报文件路径与结论，不贴大量 DOM/console 文本。
6. **会话与模型**：闲置/重复旧会话及时关闭；默认 Codex `gpt-6.3-astra` low，复杂任务才申请提档；不让 master/control 代做可交给 worker 的重复阅读/整理。
7. **并发与额度预算**：同一时间只允许一条线一个主目标在跑，前后端/两个项目不并行开工（负责人明确批准除外）；周额度日均消耗目标 ≤9%，单日读数超过 10% 立即暂停非 P0 任务并报告负责人；每晚 RSI 自动扫描等后台自动化默认停用（恢复需负责人批准）；批次开始前关闭闲置/重复旧会话，每批结束在进度板记一行额度读数与下批提醒。

## 附：节省 Token 执行检查清单

- [ ] 本轮是否只跑一条线一个主目标？是否避免了多线并行？
- [ ] 是否新开会话/重置上下文（未沿用超 100 条消息的旧 chat）？
- [ ] 任务书是否用短模板且只写一次目标、未复述用户原话？
- [ ] 是否按复杂度评级选了最便宜模型并跳过不必要的 review/verify？
- [ ] 日志是否写文件、汇报是否 ≤10 行且只给证据路径？
- [ ] 闲置旧会话是否已关闭、后台自动化是否未擅自开启？

## 四、启动与自检命令

```powershell
# 运行全量后端与 WebSocket 测试
python -m pytest -v

# 启动本地多人联机服务（免 API Key 可玩）
python -m uvicorn app.main:app --reload --port 8787
```
