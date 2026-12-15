<h1 align="center">Screenshot Design</h1>

<p align="center">
  让 Codex、Claude Code 或 Cursor 把真实截图做成教程、博客和社交配图。
</p>

<p align="center">
  <a href="#安装">安装</a> · <a href="#用法">用法</a> · <a href="#示例">示例</a> · <a href="#高清截图">高清截图</a> · <a href="#本地渲染">本地渲染</a>
</p>

> 帮我把这张手机截图做成一张教程图。标出在哪里续写、怎么选分格数、点哪里发送。把说明放在右边，别挡住按钮。

<p align="center">
  <img src="examples/outputs/13-sidebar.png" width="790" alt="StoryState 续写教程。左侧是带三个编号的真实手机界面，右侧逐项说明输入、分格和发送。">
  <br>
  <a href="examples/inputs/mobile-plan.jpg">原图</a> · <a href="examples/configs/13-sidebar.json">设计配置</a> · <a href="examples/outputs/13-sidebar.png">完整 PNG</a>
</p>

你告诉 Agent 这张图给谁看、想突出哪里。它会查看截图，选择裁剪范围和标注位置，调用本地脚本生成 PNG，再打开成品检查。**界面里的文字、图标和数据都来自截图**，渲染过程不调用生图模型。

每张成品都配一份 JSON。产品改版后，换上新截图，核对按钮位置，就能沿用原来的配色、留白和排版。

## 安装

需要 **Node.js 22.12 或更高版本**、npm 和 Git。在终端运行下面这条命令，为当前用户安装到 Codex、Claude Code 和 Cursor。安装器会一并装好渲染依赖。

```sh
npx --yes github:armilkchen/screenshot-design-skill
```

只用 Codex，可以把安装范围限定到当前项目。在项目根目录运行下面的命令。

```sh
npx --yes github:armilkchen/screenshot-design-skill --project --agents=codex
```

安装后新开一个 Agent 会话。已有截图就可以直接用，无需安装浏览器或额外配置模型 API。

<details>
<summary>选择其他工具、更新或手动安装</summary>

- 去掉 `--project` 可安装到个人目录。`--agents` 接受 `codex`、`claude-code` 和 `cursor`，多个名称用逗号分隔。
- 更新时在原命令末尾加 `--force`。安装器会先准备新版本，再把旧目录移到终端显示的备份位置。更新后如需独立截图，请重新安装可选的 Playwright。
- Windows PowerShell 若不允许运行 npm 脚本，可用 `npx.cmd` 和 `npm.cmd`。
- 使用社区 CLI 时运行 `npx skills add armilkchen/screenshot-design-skill -g`，然后到它显示的 Skill 目录执行 `npm ci`，安装 Sharp 和 Ajv。

手动安装时，将仓库放到下列任一目录，确认 `SKILL.md` 就在该目录下，再进入目录运行 `npm ci`。

| 工具 | 当前用户 | 当前项目 |
| --- | --- | --- |
| Codex | `~/.codex/skills/screenshot-design/` | `.agents/skills/screenshot-design/` |
| Claude Code | `~/.claude/skills/screenshot-design/` | `.claude/skills/screenshot-design/` |
| Cursor | `~/.cursor/skills/screenshot-design/` | `.cursor/skills/screenshot-design/` |

设置过 `CODEX_HOME` 时，Codex 个人安装路径为 `$CODEX_HOME/skills/screenshot-design/`。

</details>

## 用法

把图片拖进对话，或给出文件路径。下面的请求任选一条就能试。

**Codex**

```text
$screenshot-design 把 input.png 做成 4:3 的博客配图。保留整个界面，用跟主按钮相近的浅色背景，不加文字。
```

**Claude Code**

```text
/screenshot-design 帮我突出编辑器右侧的 Layout 面板。其他地方压暗一点，读者还得看得出面板在哪。
```

**Cursor 或其他支持 Skill 的工具**

```text
使用 screenshot-design，把这三张截图按操作顺序竖排，每步写一句中文说明。读者主要用手机看。
```

想改上一张图，可以接着说「沿用刚才的 JSON，背景改成暖白，去掉阴影，另存一份」。建议把原图、配置和成品放在同一个项目里，便于下次重做。

## 示例

### 产品配图 · Beautify

保留完整界面，让背景呼应产品的主色。下面这张图采用 3:2 画布，截图本身没有被拉伸。

[![StoryState 编辑器全景，灰绿背景与界面主色呼应](examples/outputs/02-sage.png)](examples/configs/02-sage.json)

同一张[原始截图](examples/inputs/story.jpg)还可以做成 [暖白窄边](examples/outputs/01-paper.png) · [浏览器外框](examples/outputs/03-browser.png) · [16:9 深色横版](examples/outputs/04-wide.png) · [4:3 冷灰窗口](examples/outputs/05-ink.png)。

### 指出位置 · Focus

如果读者要找「在哪里设置布局」，就保留整个编辑器。只想对照六个选项，可以[单独裁出右栏](examples/outputs/07-sidebar.png)。

[![保留编辑器上下文，右侧布局面板保持明亮](examples/outputs/08-layout.png)](examples/configs/08-layout.json)

公开分享前，可以用[实色遮挡](examples/outputs/10-private.png)隐藏指定区域。遮挡会先于裁剪和放大生效。**请核对所有敏感信息出现的位置**，特别是头像、通知和重复出现的账号。发布时只分享检查过的成品，原图和配置留在本地。

### 操作步骤 · Tutorial

同一个页面上的操作，可以像开头那样在右侧写说明，也可以[只加编号](examples/outputs/11-markers.png)。跨页面的操作可以每步用一张图。下面是同一组素材的宽屏版，手机阅读可用[竖排版](examples/outputs/14-steps.png)。

[![三张局部截图横向排列，分别展示输入情节、核对角色、下载页面](examples/outputs/15-row.png)](examples/configs/15-row.json)

[查看全部案例、可复用配置和设计取舍](examples/review.md) · [横竖图混排指南](references/placement.md)

## 高清截图

下面两张图的输出尺寸相同。注意右侧放大按钮里的「漫画生成器」几个字。

**从 1× 截图里裁出按钮，再放大**

[![单倍截图放大后，按钮中文字的边缘发虚](examples/outputs/21-low.png)](examples/configs/21-low.json)

**用 2× 截图展示页面，单独以 4× 截取按钮**

[![相同构图中使用高清元素截图，中文笔画更清晰](examples/outputs/23-hires.png)](examples/configs/23-hires.json)

这个按钮在页面上占 186 × 46 CSS 像素。4× 截图拿到了 744 × 184 个真实像素。拿到的原图如果已经模糊，提高导出倍率也补不回缺失的细节。

如果文字清楚却太小，试试[缩小取景范围](examples/outputs/24-compact.png)。在 720 像素宽的文档里，原按钮的预计字号从 11.4 像素提高到了 14.1 像素。

需要重新截图时，可使用 Agent 当前的浏览器。项目也提供[可选的 Playwright 截图脚本](references/quality.md)，适合能直接打开的页面。已登录的界面请在原会话里截图。

## 本地渲染

想先看看效果，可以直接用仓库里的配置生成一张图。克隆仓库后执行渲染命令，生成的 PNG 保存在 [examples/outputs/02-sage.png](examples/outputs/02-sage.png)。

```sh
git clone https://github.com/armilkchen/screenshot-design-skill.git
cd screenshot-design-skill
npm ci
node scripts/render.mjs examples/configs/02-sage.json
```

换成自己的截图时，把下面的内容保存为 `design.json`，与 `input.png` 放在同一目录。然后在 Skill 目录执行 `node scripts/render.mjs design.json`（配置在其他目录时传入完整路径）。

```json
{
  "version": "1.0",
  "mode": "beautify",
  "source": "./input.png",
  "canvas": { "ratio": "4:3", "background": "sage", "padding": 32 },
  "image": { "frame": "card", "radius": 12, "shadow": "soft" },
  "output": { "path": "./output/share.png" }
}
```

支持静态 PNG、JPEG 和 WebP，输出为 PNG。路径相对于 JSON 文件解析。已有的同名成品会被覆盖，脚本会拒绝覆盖输入截图。

<details>
<summary>配置速查与排错</summary>

| 设置 | 用法 |
| --- | --- |
| `canvas.ratio` | 默认 `auto`。可选 `original`、`16:9`、`4:3`、`3:2`、`1:1`、`4:5`、`9:16`。自定义 `width` 和 `height` 时省略比例。 |
| `canvas.background` | `neutral`、`warm`、`cool`、`sage`、`dark`、`gradient`、`transparent` 或 `#RRGGBB`。 |
| `canvas.padding`、`canvas.align` | 控制最小留白和对齐方式，默认居中。 |
| `image.frame` | `none`、`card`、`window`、`browser`。需要完整保留四角时选 `none` 并设 `radius` 为 0。 |
| `sourceScale`、`output.scale` | 分别控制原图采样倍率与输出倍率。1600 × 1200 的画布按 2× 导出得到 3200 × 2400 PNG。 |

画布与外框使用逻辑像素。裁剪、遮挡和标注使用方向修正后的原始截图像素，以左上角为原点。中文排版需要本机中文字体。Sharp 加载失败时检查 Node.js 版本，在安装目录运行 `npm ci --include=optional`。

[JSON Schema](references/configuration.schema.json) · [设计指南](references/design.md) · [标注与遮挡](references/focus.md) · [教程布局](references/tutorial.md)

</details>

## 开发与验证

`npm test` 运行自动化测试。`npm run review` 在临时目录重渲染示例，逐像素比较基准 PNG，不覆盖原文件。字体和原生库版本可能影响结果，出现差异时请对照两张图片检查。

## 许可

代码和文档采用 [MIT 许可](LICENSE)。示例中的 StoryState 界面、漫画和 [shadcn/ui 仪表盘](https://ui.shadcn.com/examples/dashboard) 用于演示和测试。项目的 MIT 许可不包含这些素材的再分发授权。
