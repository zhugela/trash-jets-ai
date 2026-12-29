# 前端总控进度板（frontend/control 专用）

> 仅 `frontend/control` 维护，严禁后端线修改本文件。

## 当前基线（M0 初始化）

- [x] `static/index.html`、`static/style.css`、`static/game.js` 零构建 2D 机舱与双人联机 MVP 就位

## M1 · 3D 低模资产与 AIGC 建模路线

### Step 1：AIGC 资产目录归档 + 奇葩乘客头像接入 + GLB 资产清单与 Three.js 回退规格（进行中）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：遵循负责人最终定版「Neon 总控只定规格与复审，GPT-6.3 负责全部代码实现并自测贴真实输出」；本步骤文件边界清晰，全部位于 `static/` 内。
- **交付清单**：
  - [ ] 建立 `static/assets/concepts/`、`static/assets/avatars/`、`static/assets/models/` 目录并归档 6 张 AIGC 原图
  - [ ] 在现有 UI（`crisisStrip` 危机条 / `chatList` 客舱对讲机消息等奇葩乘客出现位置）接入 3 位奇葩乘客 Q 版 3D 头像，带加载失败纯文本/emoji 回退
  - [ ] 在 `static/assets/models/manifest.json` 落地第一批 4 个 `.glb` 模型规格（乘务员、阿呆、破烂机舱、冒烟引擎：右手 Y-Up 坐标系、正面向 `+Z`、缩放 1 unit = 1m、面数上限 `<= 10000 tris`）以及 Three.js `GLTFLoader` 接入与程序化低模回退方案说明
  - [ ] 自测验证（静态资源可访问、JS 语法检查、页面渲染无报错）并贴真实命令输出
  - [ ] 后续流转：`frontend/review`（`192c846c-3995-4342-9178-e4e627a9a06b`）+ 总控 Neon 复审 diff → `frontend/verify`（`4b4733eb-5ea3-4b80-9cf7-04e64e5743cc`）→ 负责人拍板（绝不直接合入 `master`）

