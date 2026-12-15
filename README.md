# Screenshot Design

**Turn raw screenshots into publication-ready visuals with your AI agent.**

面向 Claude Code、Codex 等 AI Agent 的截图设计 Skill：用真实截图做信息源，用确定性代码做渲染，输出可直接发布的 PNG。

它不是在线图片编辑器，也不会用 AI 重绘产品界面。文字、按钮、图标、数据和当前操作状态都会保留在原截图里。

```text
用户用自然语言描述需求
        ↓
Agent 理解场景、构图与清晰度
        ↓
生成可复用的 JSON 配置
        ↓
本地渲染引擎导出 PNG
        ↓
Agent 打开成品复核，必要时调整后重渲
```

## 效果一览

同一张产品截图，可以只做轻量美化，也可以做成教程、聚焦或高清局部放大。

| 模式 | 适合做什么 | 示例 |
|---|---|---|
| Beautify | 博客配图、社交发布、产品概览 | [完整编辑器](examples/outputs/02-sage.png) · [浏览器外框](examples/outputs/03-browser.png) · [深色仪表盘](examples/outputs/17-dashboard.png) |
| Focus | 突出功能区、裁切无关内容、隐私遮挡 | [侧栏聚焦](examples/outputs/08-layout.png) · [局部放大](examples/outputs/09-zoom.png) · [敏感信息遮挡](examples/outputs/10-private.png) |
| Tutorial | 操作编号、图文步骤、多图组合 | [简洁编号](examples/outputs/11-markers.png) · [左图右文](examples/outputs/13-sidebar.png) · [多步骤](examples/outputs/14-steps.png) |
| High Fidelity | 2×–4× 原生截图、高清局部、可读性检查 | [低清对照](examples/outputs/21-low.png) · [4× 元素](examples/outputs/22-retina.png) · [高清组合](examples/outputs/23-hires.png) |

<p align="center">
  <img src="examples/outputs/02-sage.png" alt="Beautify: sage background product overview" width="720" />
</p>

<p align="center">
  <img src="examples/outputs/08-layout.png" alt="Focus: spotlight on layout panel" width="360" />
  &nbsp;
  <img src="examples/outputs/13-sidebar.png" alt="Tutorial: screenshot with step captions" width="360" />
</p>

<p align="center">
  <img src="examples/outputs/21-low.png" alt="Low-res zoom comparison" width="360" />
  &nbsp;
  <img src="examples/outputs/23-hires.png" alt="High-res capture and zoom" width="360" />
</p>

更多案例、配置和评审记录见 [examples/review.md](examples/review.md)。

## 功能

### Beautify（基础美化）

- 背景预设：Neutral、Warm、Cool、Sage、Dark、Gradient、Transparent，也支持自定义颜色
- 圆角、阴影、边框、画布留白
- 极简卡片 / 窗口 / 浏览器装饰外框
- 输出比例：Auto、Original、16:9、4:3、3:2、1:1、4:5、9:16，或自定义宽高
- 默认不添加文字、箭头或操作指引

### Focus（局部聚焦）

- 裁剪无关区域，保留必要上下文
- 矩形高亮、聚光弱化、多区域标注
- 局部放大与引导箭头
- 敏感信息实色遮挡（邮箱、Token、业务数据等）

### Tutorial（教程布局）

- A：原图 + 简洁编号
- B：完整截图 + 局部放大
- C：左侧截图 + 右侧步骤说明
- D：多张真实截图横排或竖排
- 自动编号避让、禁止遮挡区域、中英混排换行

### High Fidelity（高清）

- 1× / 2× / 3× / 4× 原生截图策略
- DOM 元素单独高清截取，避免把糊图硬放大
- `sourceScale` 与 `output.scale` 分离，标注按目标分辨率绘制
- 原图像素不足、局部放大不够、展示尺寸字高过小都会给出警告
- 可选轻微锐化与 PNG 无损压缩

### 设计决策，而不只是滤镜

Skill 会提示 Agent：

- 先判断用途，再选模式；简单操作不必做成复杂信息图
- 同一系列图片优先复用已确认的 JSON，避免不同 Agent 选出不同留白
- 横竖截图同页时统一背景、圆角、阴影和标注风格，允许原始比例不同
- 先看最终展示宽度下的可读性，再决定是否重截、紧裁或拆步骤

## 安装

需要 **Node.js 22.12+** 和 npm。

### 一条命令（推荐）

全局安装到 Claude Code、Codex 和 Cursor，并自动执行 `npm ci`：

```sh
npx --yes github:armilkchen/screenshot-design-skill --force
```

只装当前项目：

```sh
npx --yes github:armilkchen/screenshot-design-skill --force --project
```

只装指定 Agent：

```sh
npx --yes github:armilkchen/screenshot-design-skill --force --agents=codex
```

也可用社区通用的 skills CLI（装完后仍需在 Skill 目录执行一次 `npm ci`，因为本 Skill 依赖 Sharp）：

```sh
npx skills add armilkchen/screenshot-design-skill -g
```

### 手动安装

把仓库放到对应目录后，进入该目录执行 `npm ci`：

| Agent | 全局目录 | 项目目录 |
|---|---|---|
| Claude Code | `~/.claude/skills/screenshot-design/` | `.claude/skills/screenshot-design/` |
| Codex | `~/.codex/skills/screenshot-design/` 或 `~/.agents/skills/screenshot-design/` | `.agents/skills/screenshot-design/` |
| Cursor | `~/.cursor/skills/screenshot-design/` 或 `~/.agents/skills/screenshot-design/` | `.agents/skills/screenshot-design/` |

确认 `SKILL.md` 直接位于该目录下。不要把其他操作系统生成的 `node_modules` 拷过来。

可选：若要用内置 Playwright 截图脚本，再安装：

```sh
npm install --no-save --package-lock=false playwright@1.61.0
npx playwright install chromium
```

基础美化、聚焦和教程渲染不依赖 Playwright。已有截图时可以直接使用。

## 使用

### 用自然语言调用

安装后，对新开的 Agent 会话说：

```text
使用 screenshot-design，帮我把这张截图美化一下，保持产品原来的配色，不添加任何文字。
```

```text
使用 screenshot-design，把截图调整成 4:3，适合发到 X。
```

```text
使用 screenshot-design，突出右侧的 Layout 设置区域。
```

```text
使用 screenshot-design，做一张带局部放大和操作编号的教程配图。
```

Codex 也可以：

```text
$screenshot-design 把 input.png 做成 4:3 的灰绿背景配图，不加文字，保存 PNG 和 JSON。
```

Claude Code 也可以：

```text
/screenshot-design 把 input.png 做成 4:3 的灰绿背景配图，不加文字，保存 PNG 和 JSON。
```

Agent 会生成 JSON 配置、调用渲染脚本，并打开成品检查。同一系列图需要严格一致时，把已确认的基准 JSON 一并提供，明确复用留白、配色和外框。

### 本地直接渲染

在 Skill 目录：

```sh
npm ci
node scripts/render.mjs examples/configs/02-sage.json
node scripts/render.mjs examples/configs/09-zoom.json
node scripts/render.mjs examples/configs/13-sidebar.json examples/configs/14-steps.json
npm test
npm run review
```

可一次传入多个配置。渲染前自动校验；配置错误会标出字段，任意失败退出码为 1。已有目标 PNG 会被覆盖，原截图受保护。

Windows PowerShell 若禁用 npm 脚本，可用 `npm.cmd`。

## 工作方式

| 层级 | 谁来做 | 做什么 |
|---|---|---|
| Capture | 宿主浏览器 / 本地文件 / 可选 `capture.mjs` | 获取真实截图，必要时按 2×–4× 采样 |
| Design | 宿主 AI Agent | 选模式、比例、裁剪、标注，写出 JSON |
| Render | Node.js + Sharp + SVG | 按配置确定性导出 PNG |
| Review | 宿主 AI Agent | 打开成品，检查构图、清晰度、遮挡和可读性 |

相同配置在同一运行环境下应得到一致结果。不要让 Agent 每次临时编写新的图片处理代码。

## 配置约定

复制 [案例配置](examples/configs/01-paper.json)，按 [Draft 7 Schema](references/configuration.schema.json) 修改。输入支持 PNG、JPEG、WebP；输出为 PNG。尺寸按 EXIF 方向修正。

画布与外框参数为逻辑像素，导出时乘 `output.scale`。裁剪、遮挡和标注坐标始终使用原图像素。原点在左上，向右、向下为正。

对 2× 原图同时设 `sourceScale: 2` 和 `output.scale: 2`，可得到与原始 UI 像素匹配的高清输出。固定 1600 × 1200 画布在 2× 时生成 3200 × 2400 PNG。用户指定最终像素尺寸时按最终尺寸倒推画布。旧配置默认 1×。

常用字段：

- `canvas.ratio`：默认 `auto`。另有 `original`、`16:9`、`4:3`、`3:2`、`1:1`、`4:5`、`9:16`。指定 `width` 和 `height` 时省略 `ratio`。预设数字比例向外扩展到精确整倍数。
- `padding`：默认原图短边的 6%。自定义小画布请相应减小。
- `align`：默认 `center`，可选 `top`、`bottom`、`left`、`right`。
- `background`：默认 `neutral`，可选 `warm`、`cool`、`sage`、`dark`、`gradient`、`transparent` 或 `#RRGGBB`。
- `image.frame`：默认 `card`，另有 `none`、`window`、`browser`。
- `radius` / `shadow`：默认圆角 14、阴影 `soft`；`none` 外框时圆角默认 0。

路径相对于 JSON 文件解析。移动配置时保持相对路径，或改用绝对路径。

教程模式支持单图编号、放大、右侧步骤栏和多截图横排或竖排。中文依赖本机字体，建议安装微软雅黑、苹方或 Noto Sans CJK SC。字体变化可能改变字形、换行和成品尺寸。

更细的规则：

- [清晰度与截图策略](references/quality.md)
- [设计决策指南](references/design.md)
- [聚焦与遮挡](references/focus.md)
- [教程布局](references/tutorial.md)
- [横竖图同页排版](references/placement.md)

## 设计原则

1. **保留真实 UI。** 不重绘界面，不改按钮文案，不伪造产品状态。
2. **不要过度设计。** 用户没要求、也没有实际价值的文字和箭头，默认不加。
3. **视觉质量优先。** 构图、留白、层级和可读性，比单纯加圆角阴影更重要。
4. **配置可复现。** 每张成品对应一份 JSON，方便修改和批量回归。
5. **本地、低依赖。** 不依赖付费云端生图服务，不引入额外大模型 API。

## 开发与回归

```sh
npm test
npm run review
```

`npm run review` 会把复现配置和候选 PNG 写到系统临时目录，与已保存基准对比尺寸及解码后的 RGBA，不改基准。出现差异时输出两份路径并返回非零退出码。先并排目检，再决定是否更新基准。

排错：

- 找不到 sharp 或原生模块：检查 Node 版本，在安装目录运行 `npm ci --include=optional`
- 找不到图片：检查相对 JSON 的路径
- 坐标不准：先核对截图实际像素、方向和裁剪范围
- 编号没空间：手动定位，或扩大裁剪范围 / 拆成多步

当前自动化测试覆盖渲染与回归；macOS 和 Linux 的像素级一致性尚未完整实测。跨平台原生库可能产生细微像素差异。

## 明确不做的事

- 不做 SaaS 网站、在线编辑器或账号系统
- 不用 AI 生图模型重绘 UI
- 不做复杂 3D 设备样机
- 不追求一次性覆盖所有截图场景

目标是做一个自己愿意长期使用的高质量 Skill：简单、好看、智能、真实、可重复、低成本。

## 许可与素材说明

本项目代码与文档采用 [MIT License](LICENSE)。

`examples/` 中的截图来自本地评测（含 StoryState 文档素材与公开 UI 示例），仅用于展示渲染效果与回归测试。二次分发或商用这些素材前，请自行确认原素材授权与隐私内容。
