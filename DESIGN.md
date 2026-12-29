# 糊弄航空 TrashJets AI · 核心策划与协议设计

## 1. 高概念（一句话卖点）

**2~4 人（或 1 人 + AI 猪队友）在浏览器里共同维持一架破烂廉价航班飞满 120 秒：一边跑图贴胶带救火，一边打字嘴炮安抚 AI 奇葩乘客，结束后打印《民航黑匣子甩锅报告》。**

## 2. 机舱 4 大工位与 3 条生命线

| 工位 ID | 名称 | 对应生命线 | 典型危机 |
|---|---|---|---|
| `engine_top` | 左引擎 | 机身完整度（Hull） | 9.9 包邮胶带熔化、左引擎冒黑烟 |
| `engine_bottom` | 右引擎 | 机身完整度（Hull） | 右引擎疯狂漏油、需要拍两巴掌重启 |
| `cockpit` | 驾驶舱 | 飞行高度（Altitude） | 雷暴气流机头下坠 |
| `cabin` | 奇葩客舱 | 乘客好评（Rating） | 带活鸡的大爷 / 直播挑刺网红 / 开箱吃榴莲大姐 |

## 3. WebSocket 通信协议

### 客户端 → 服务端
- `{"type": "input", "vx": -1|0|1, "vy": -1|0|1, "interacting": true|false}`
- `{"type": "start", "enable_ai_teammate": true|false}`
- `{"type": "chat", "text": "阿呆快去灭火！"}`

### 服务端 → 客户端
- `{"type": "welcome", "player_id": "...", "room_code": "A7K2"}`
- `{"type": "state", "phase": "lobby|playing|ended", "stats": {...}, "players": [...], "crises": [...], "chat": [...], "blackbox_report": {...}}`

## 4. 慢脑 AI 容错红线

1. 任何 LLM 调用必须在异步任务中执行，绝不阻塞 15Hz 快脑主循环；
2. 强制要求 JSON 输出并校验工位白名单（`cockpit / engine_top / engine_bottom / cabin`），防止模型幻觉输出非法工位；
3. 接口超时（默认 6s）或未配置 API Key 时，自动降级为内置喜剧规则引擎，保证局内体验零中断。
