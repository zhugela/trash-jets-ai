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

