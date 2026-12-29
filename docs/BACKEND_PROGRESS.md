# 后端总控进度板（backend/control 专用）

> 仅 `backend/control` 维护，严禁前端线修改本文件。

## 当前基线（M0 初始化）

- [x] `app/engine.py`（15Hz 快脑）、`app/ai_brain.py`（异步慢脑 + 喜剧回退）、`app/main.py`（FastAPI + WebSocket）
- [x] `tests/test_game.py` 4/4 测试通过
- [ ] 待派发 M1 任务（如：接入 3070 Ollama 压测与延迟统计 / AI 导演动态连锁危机 / 房间重连与防掉线）
