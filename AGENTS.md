# AGENTS.md · 糊弄航空（TrashJets AI）多工作区协作硬规则

> 所有进入本仓库的 Agent（Antigravity / Codex / Claude）必须先读本文件与 `docs/PIPELINE.md`。

## 1. 工作区边界（严禁越界）

| 工作区 / 分支 | 角色 | 允许改动的路径 | 严禁改动 |
|---|---|---|---|
| `master` | 人类负责人操作区 | 仅限人类看 diff、审改动、合并提交 | **所有 Agent 禁止直接改动 `master`** |
| `frontend/control` | 前端总控（Antigravity） | `docs/FRONTEND_PROGRESS.md`、协调与合并 `frontend/dev` | `app/`、`tests/`、`docs/BACKEND_PROGRESS.md` |
| `frontend/dev` | 前端开发（Codex） | `static/`（后续可扩展 `frontend/`） | `app/`、`tests/`、`docs/BACKEND_PROGRESS.md` |
| `frontend/review` | 前端审查（Antigravity） | **只读**（不改业务代码，仅输出阻塞/建议/可忽略三级审查意见） | 全部源码 |
| `frontend/verify` | 前端独立验收（Antigravity） | **只读**（不改业务代码，真跑浏览器/渲染/双人联机与变异检查） | 全部源码 |
| `backend/control` | 后端总控（Antigravity） | `docs/BACKEND_PROGRESS.md`、协调与合并 `backend/dev` | `static/`、`frontend/`、`docs/FRONTEND_PROGRESS.md` |
| `backend/dev` | 后端开发（Codex） | `app/`、`tests/`、`requirements.txt` | `static/`、`frontend/`、`docs/FRONTEND_PROGRESS.md`、严禁删除或弱化既有测试断言 |
| `backend/review` | 后端审查（Antigravity） | **只读**（审 diff、并发/超时/AI 幻觉防护/安全，输出三级审查意见） | 全部源码 |
| `backend/verify` | 后端独立验收（Antigravity） | **只读**（实跑 `pytest -v` + 至少 2 条变异验证，不采信自述） | 全部源码 |

## 2. 三大基础决策技能（`.agents/skills/`）

所有总控、审查与验收 Agent 在做方案决策、需求拆解和验收前，优先调用项目内 3 个核心技能：
- `/design-principles`（`.agents/skills/design-principles/SKILL.md`）：遇到分叉时的取舍铁律
- `/project-goals`（`.agents/skills/project-goals/SKILL.md`）：整机与各子系统的可验证过线标准
- `/empirical-research`（`.agents/skills/empirical-research/SKILL.md`）：新想法/模型选型先小样本实测再派给 `dev`

## 3. 技术红线

1. **快慢脑绝不耦合**：`app/engine.py`（15Hz 快脑）严禁直接等待 LLM HTTP 请求；所有 AI 调用留在 `app/ai_brain.py` 异步任务中，且必须有超时与内置喜剧回退。
2. **契约先行**：若需要修改 WebSocket 消息格式（`DESIGN.md` 第 3 节），必须由 `backend/control` 与 `frontend/control` 协商定稿后再分别派发给 `dev`。
3. **验证驱动**：未实跑命令与测试输出前，禁止声称“已完成/已修复”。
