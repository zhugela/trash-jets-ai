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

### Step 3：对标《ALL PASSENGERS BUCKLE UP》Steam 级 3D 喜剧演出与零依赖合成音效 + 6~8 人联机适配（第 1 轮阻塞修复中）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：`frontend/review` 与 `frontend/verify` 对 `449c6eb` 报出阻塞项，叠加负责人新增「6~8 名同学同房联机」目标，统一由 GPT-6.3 一次修完并自测。
- **当前修复与适配清单**：
  - [ ] `game.js` 真正接通 `sfx.js` 全套音效触发 + 首次交互自动 `resume()`（兼容 `webkitAudioContext`）
  - [ ] `scene3d.js` 补齐 3D 粒子火焰/黑烟/脉冲光圈、角色 Q 弹走路与修复摆动、`items` 地面道具与 `player.carrying` 手持 3D 低模道具
  - [ ] 清理 `static/index.html` 末尾脚本标签间多余字面量 `\n`
  - [ ] 适配 6~8 名同学同房联机（8 色角色区分、紧凑不遮挡标签与 HUD、文案更新为 1~8 人联机）
  - [ ] 复审与复验：`frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）+ `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）→ 负责人拍板（绝不直接合入 `master`）

