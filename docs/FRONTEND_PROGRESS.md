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

### M2：8 人搞笑职业大厅 + 突发事件横幅 + 3D 胜利彩纸 + 手机触屏开黑（进行中）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：遵循负责人「绝不停机」指令，在 M1.5 进入复审验收的同时无缝开启 M2 冲刺；全部改动收敛在 `static/` 零构建目录内。
- **交付清单**：
  - [ ] 8 人搞笑职业大厅（玩家列表色标+昵称+职业；4 职业按钮发送 `{type: "select_role", role}`）
  - [ ] 突发大事件顶部倒计时横幅（可选 `state.active_event`）+ 严重危机 3D 红灯频闪 + 胜利降落 3D 彩纸粒子
  - [ ] 手机端触屏开黑兼容（窄屏/触屏自动显示虚拟方向键 + 互动/丢道具按钮，桌面端自动隐藏）
  - [ ] 纯 UTF-8 无 BOM、`node --check` 全部 JS 通过 → `frontend/review` 与 `frontend/verify` 验收 → 负责人拍板（绝不直接合入 `master`）

