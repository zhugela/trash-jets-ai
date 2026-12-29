# 糊弄航空 TrashJets AI · Web 多人合作派对游戏

> 灵感来自《ALL PASSENGERS BUCKLE UP》：一架“全靠胶带和乐观拼起来的廉价红眼航班”。
> 2~4 人打开网页链接即可联机救火、修引擎、嘴炮忽悠 AI 奇葩乘客、指挥 AI 猪队友「阿呆」，局后自动打印《民航黑匣子甩锅报告》。

## 一条命令直接启动（免 API Key 立刻可玩）

```powershell
cd ZHUBRAIN-projects/trash-jets-ai
python -m uvicorn app.main:app --reload --port 8787
```

浏览器打开 <http://127.0.0.1:8787>：
- **单人体验**：勾选「带上 AI 猪队友阿呆」，点击起飞即可玩；
- **双人/多人联机**：点右上角「复制双人联机链接」，在第二个浏览器标签页（或发给局域网朋友）打开即可同屏开黑！

## 接入真实大模型 / 本机 RTX 3070 Ollama（可选）

不配置 `.env` 时，慢脑自动使用零延迟内置喜剧回退逻辑；如需接入 DeepSeek、通义千问或本机 RTX 3070 的 Ollama：

```powershell
# 示例：接入本机 Ollama 7B（几乎 0 成本）
$env:LLM_BASE_URL="http://127.0.0.1:11434/v1"
$env:LLM_MODEL="qwen2.5:7b"
python -m uvicorn app.main:app --reload --port 8787
```

## 核心架构：快慢脑分离（绝不卡画面）

| 层级 | 模块 | 频率 / 机制 | 职责 |
|---|---|---|---|
| **快脑（Fast Brain）** | `app/engine.py` | 15Hz 纯规则确定性循环（0 延迟） | 玩家移动、工位交互、危机扣血、AI 队友寻路执行、胜负裁决、黑匣子遥测日志 |
| **慢脑（Slow Brain）** | `app/ai_brain.py` | 异步事件触发 + 超时回退 | ① 队内聊天指挥 AI 队友（意图→工位动作）<br>② 判定玩家嘴炮忽悠奇葩乘客成败<br>③ 局后生成《民航黑匣子甩锅报告》 |
| **联机层** | `app/main.py` | FastAPI + WebSocket 房间广播 | 4 位房间号建房/进房、多端实时状态同步 |
| **前端层** | `static/` | 零构建 HTML5 Canvas 2D | 俯视角卡通机舱、危机震动、火焰/进度条、聊天对讲机、战报弹窗 |

## 运行测试

```powershell
cd ZHUBRAIN-projects/trash-jets-ai
pytest -v
```

## 3 周迭代路线图

- **第 1 周（✅ 已落地本 MVP）**：2D 俯视角机舱 + WebSocket 多人房间 + 4 工位危机循环 + AI 猪队友「阿呆」+ 嘴炮忽悠乘客 + 黑匣子甩锅报告 + 自动化测试。
- **第 2 周**：接入本机 3070 Ollama 与云端 API 耗时/费用对比面板；给奇葩乘客增加 AIGC 生成的 Q 版头像与免费 TTS 播报；新增“AI 导演动态造梗事件”。
- **第 3 周**：局后甩锅报告支持一键导出 PNG 长图分享；部署公网邀请朋友实测并录 60 秒搞笑实况。
