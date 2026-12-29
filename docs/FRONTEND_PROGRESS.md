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

### Step 3：对标《ALL PASSENGERS BUCKLE UP》Steam 级 3D 喜剧演出与零依赖合成音效（审查与验收中 · `7682d0a` + `449c6eb`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：遵循负责人最终定版「Neon 总控只定规格与复审，GPT-6.3 负责全部代码实现并自测贴真实输出」；全部改动收敛在 `static/` 零构建目录内。
- **交付清单**：
  - [x] `frontend/dev` 已提交 `7682d0a`（Steam 级 3D 机舱颠簸/粒子/角色动作与道具 + Web Audio 合成音效）与 `449c6eb`（规范化模块语法）
  - [ ] `frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）只读审查 + 总控 Neon 复审 diff
  - [ ] `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）独立实测验收
  - [ ] 负责人拍板（绝不直接合入 `master`）

