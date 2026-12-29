# 前端总控进度板（frontend/control 专用）

> 仅 `frontend/control` 维护，严禁后端线修改本文件。

## 当前基线（M0 初始化）

- [x] `static/index.html`、`static/style.css`、`static/game.js` 零构建 2D 机舱与双人联机 MVP 就位

## M1 · 3D 低模资产与 AIGC 建模路线

### Step 1：AIGC 资产目录归档 + 奇葩乘客头像接入 + GLB 资产清单与 Three.js 回退规格（负责人已拍板通过 · `38ca567`）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **交付结果**：
  - [x] `45a4337` + 第 1 轮修复 `38ca567`（归档 6 张 AIGC 原图、`manifest.json` 去 BOM、`.award-card` 布局与聊天头像匹配修复），负责人已确认通过。

### Step 2：Three.js 等距 3D 低模机舱 + GLTFLoader 接入（进行中）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：遵循负责人最终定版「Neon 总控只定规格与复审，GPT-6.3 负责全部代码实现并自测贴真实输出」；全部改动收敛在 `static/` 零构建目录内。
- **交付清单**：
  - [ ] 零构建通过 `<script type="importmap">` + ESM 引入 Three.js 与 `GLTFLoader`（严禁引入 npm/vite/webpack 构建链）
  - [ ] 消费 `/static/assets/models/manifest.json`，异步加载 `cabin_shell`、`smoking_engine`、`crew_player`、`adai_bot` 4 个 `.glb`（带超时与缓存）
  - [ ] `.glb` 404/加载失败时无缝回退到程序化 Low-Poly 3D 几何体（破烂机身+机翼、贴胶带左右引擎、驾驶舱控制台、客舱座椅、乘务员、铁皮机器人阿呆）
  - [ ] 等距 45° 视角渲染，4 个工位着火/故障时显示醒目 3D 火焰/烟雾/告警指示与修复进度条
  - [ ] 100% 保持现有 WebSocket 同步、WASD/方向键移动、空格/E 修复、对讲机防误触、3 位奇葩乘客头像与局后黑匣子战报兼容
  - [ ] 自测验证（JS 语法检查、无 UTF-8 BOM、页面零报错）并贴真实命令输出
  - [ ] 后续流转：`frontend/review` + 总控 Neon 复审 diff → `frontend/verify` 独立验收 → 负责人拍板（绝不直接合入 `master`）

