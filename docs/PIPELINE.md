# TrashJets AI · Orca 双线流水线协作手册

> 复刻成熟的前后端分离多工作区流水线：`master` 为人类操作区，下面分设 `frontend/control` 与 `backend/control` 两条独立总控线，各自管理 `dev / review / verify` 三个子工作区，文件边界零重叠。

## 一、工作区拓扑

```text
master (人类操作区：看 diff、审改动、最终合并，Agent 不碰)
├── frontend/control  [Antigravity]  前端总控：拆任务、派 dev、调 review/verify、维护 docs/FRONTEND_PROGRESS.md
│   ├── frontend/dev     [Codex]        前端实现：只改 static/（或 frontend/）
│   ├── frontend/review  [Antigravity]  前端只读审查：审 diff + XSS/安全/交互体验 → 三级清单
│   └── frontend/verify  [Antigravity]  前端独立验收：实起服务 + 浏览器真测双人联机/渲染 + 变异复核
└── backend/control   [Antigravity]  后端总控：拆任务、派 dev、调 review/verify、维护 docs/BACKEND_PROGRESS.md
    ├── backend/dev      [Codex]        后端实现：只改 app/、tests/、requirements.txt
    ├── backend/review   [Antigravity]  后端只读审查：审 diff + 并发/超时/AI 容错/安全 → 三级清单
    └── backend/verify   [Antigravity]  后端独立验收：实跑 pytest -v + >=2 条变异测试，不采信自述
```

## 二、单次需求标准流转（前后端各自闭环）

1. **总控拆单（`control`）**：明确本次批次改动目标、允许改动文件与验收口径，记录到对应的 `docs/*_PROGRESS.md`。
2. **开发实现（`dev`）**：仅修改本线允许目录，完成最小可用实现并自跑本地检查（后端 `python -m pytest -v` / 前端起服实看），严禁越界改另一条线文件。
3. **只读审查（`review`）**：基于 `git diff` 输出三级问题清单（`阻塞 / 建议 / 可忽略`）；存在阻塞项直接打回 `dev` 修复。
4. **独立验收（`verify`）**：不采信自述，独立跑全量测试 / 浏览器实测 + 至少 2 条变异验证，给出「通过 / 不通过 + 原始证据」。
5. **总控汇总 → 人类在 `master` 审核合并**。

## 三、启动与自检命令

```powershell
# 运行全量后端与 WebSocket 测试
python -m pytest -v

# 启动本地多人联机服务（免 API Key 可玩）
python -m uvicorn app.main:app --reload --port 8787
```
