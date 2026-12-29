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

### Step 3：对标《ALL PASSENGERS BUCKLE UP》Steam 级 3D 喜剧演出与零依赖合成音效（进行中）
- **派活对象**：`frontend/dev`（GPT-6.3-Astra `low`，`orca_session_id:c4f04342-fc9c-4b03-8441-17875e44b497`）
- **派活理由**：遵循负责人最终定版「Neon 总控只定规格与复审，GPT-6.3 负责全部代码实现并自测贴真实输出」；全部改动收敛在 `static/` 零构建目录内。
- **交付清单**：
  - [ ] Steam 级 3D 卡通光影与材质升级（暖色卡通主光 + 半球环境光 + 柔和阴影 + 清晰低模轮廓感）
  - [ ] 机舱动态颠簸摇晃（按危机数及可选 `stats.turbulence` 0~1 驱动整个 3D 机身 Group 倾斜/抖动，引擎着火时加剧）
  - [ ] 动态粒子火焰 + 黑烟 + 脉冲告警光圈（4 个工位故障演出）
  - [ ] 角色走路 Q 弹上下颠簸 + 朝向插值 + 修复敲打/贴胶带摆动动画 + 手持 3D 低模道具渲染（兼容可选 `player.carrying`：`extinguisher` / `duct_tape` / `snack_box`）
  - [ ] 零依赖 Web Audio 搞笑合成音效（危机警报、贴胶带/灭火、颠簸低频震动、嘴炮成败、胜利/坠毁结算）+ 顶栏静音开关（首次用户交互自动解锁）
  - [ ] 100% 向后兼容旧后端（`stats.turbulence`、`player.carrying`、`items` 全部按可选字段安全读取）
  - [ ] 自测验证（纯 UTF-8 无 BOM、`node --check`、页面零报错）并贴真实命令输出
  - [ ] 后续流转：`frontend/review` + 总控 Neon 复审 diff → `frontend/verify` 独立验收 → 负责人拍板（绝不直接合入 `master`）

