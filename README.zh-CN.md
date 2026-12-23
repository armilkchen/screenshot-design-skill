<h1 align="center">Screenshot Design</h1>

<p align="center">在 Agent 对话里，把真实截图做成产品配图、功能特写和分步教程。</p>
<p align="center">
  <a href="README.md">English</a> · 简体中文 &nbsp;
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-126651"></a>
  <a href="package.json"><img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12%2B-293b39"></a>
</p>

<p align="center"><a href="#安装">安装</a> · <a href="#快速上手">快速上手</a> · <a href="#原图标注">手写批注</a> · <a href="#长截图与分段">长截图与分段</a> · <a href="#精选案例">精选案例</a></p>

![手机原图与三步教程对比，依次标注输入、选择分格数和发送。](marketing/launch/01-before-after.png)

**保留真实界面，在本地渲染。** Agent 选择取景和标注位置，Skill 用截图原有的像素合成 PNG。每张图都配一份可复用的 JSON，无需生图或额外的 AI API。

**v0.4 新增** · [在页边写手绘批注、圈出符号或用荧光笔标重点](#原图标注)。也可以[截取整个网页或滚动面板](#长截图与分段)，再把长图拆成适合发帖的几张图。

## 安装

准备好 Node.js 22.12+、npm 和 Git，运行一条命令即可为当前用户安装到 **Codex**。

```sh
npx --yes github:armilkchen/screenshot-design-skill
```

| 安装目标 | 任选一条执行 |
| --- | --- |
| Claude Code | `npx --yes github:armilkchen/screenshot-design-skill --agents=claude-code` |
| Cursor | `npx --yes github:armilkchen/screenshot-design-skill --agents=cursor` |
| 仅当前项目的 Codex | `npx --yes github:armilkchen/screenshot-design-skill --agents=codex --project` |

**从旧版升级**时，在原安装命令末尾加上 `--force`。安装器会备份旧版。

**v0.2 · Windows 命令行实测** · Codex 完成六个场景。Claude Code 和 Cursor 均生成了 4:3 成品与可复用 JSON。Cursor 在临时项目中配置权限、延长时限后通过。[结果与限制](evaluation/README.md)

<details>
<summary>指定宿主、多工具安装、更新和手动安装</summary>

- `npx --yes github:armilkchen/screenshot-design-skill --agents=codex` 显式指定 Codex。三个宿主一起安装可用 `--agents=codex,claude-code,cursor`。
- 项目级安装请在项目根目录追加 `--project`。更新后如需 Playwright 请重新安装。
- PowerShell 可使用 `npx.cmd` 和 `npm.cmd`。手动安装时，将仓库克隆到下列任一目录并在其中运行 `npm ci`。使用社区命令 `npx skills add armilkchen/screenshot-design-skill -g` 后也需在目标目录运行 `npm ci`。

| 工具 | 当前用户 | 当前项目 |
| --- | --- | --- |
| Codex | `~/.codex/skills/screenshot-design/` | `.agents/skills/screenshot-design/` |
| Claude Code | `~/.claude/skills/screenshot-design/` | `.claude/skills/screenshot-design/` |
| Cursor | `~/.cursor/skills/screenshot-design/` | `.cursor/skills/screenshot-design/` |

设置过 `CODEX_HOME` 时，个人目录为 `$CODEX_HOME/skills/screenshot-design/`。

</details>

## 快速上手

1. 用上面的命令安装 Skill。
2. 新开会话，拖入截图或提供路径。
3. 在 Codex 输入 `$screenshot-design`，在 Claude Code 输入 `/screenshot-design`，也可以直接说「使用 screenshot-design」，再选下面一句试试。
4. 查看 PNG，把 JSON 和原图一起保存。下次换背景或调整取景时可以直接复用。

> 把这张截图做成博客配图。背景干净一点，不加文字。

> 突出设置面板，让里面的控件更容易看清。

> 把这些截图做成分步教程，按顺序给操作位置加编号。

我做项目时，经常为了讲清一个按钮的位置，专门打开修图工具裁图、画箭头。等界面一改，又得照着旧图重做一遍。我做这个 Skill，就是想把这些事留在同一个对话里。下次换张截图，核对按钮位置，就能沿用原来的排版。

## 原图标注

> 用红笔框出图 2 里的 Mask，圈出 Scale。在左边用蓝色手写字解释这两步，保留英文原文。

![《Attention Is All You Need》图 2 中的手写批注、红框和圈选](examples/notes/handwritten.png)

日常翻译可以用**极简**标签，论文精读可以用**手写**批注圈出公式，分享文章时可以用**荧光笔**标重点。每条注释都能单独换字体、墨色和底色。手写风内置[马善政字体](fonts/OFL.txt)。

![同一篇论文和文档的极简、手写、荧光笔三种标注效果](examples/notes/styles.png)

同一张图也能混用颜色和笔画。比如在 free to use 下画红色波浪线，再用蓝笔写上「审核接口免费使用」。

<details>
<summary>展开查看两条译文如何避开原文</summary>

> 保留英文原文。在简介旁标上「支持文本和图片审核」，在 free to use 旁标上「审核接口免费使用」。

![OpenAI Moderation 文档中的两处中文标注](examples/notes/moderation.png)

第一条自动放在简介右边的留白里。第二条手动放在 free to use 下方。

</details>

译文由你或 Agent 提供。默认导出完整截图，这里只展示[标注区域](examples/ASSETS.md)。定位、换行和避让规则见 [`focus.notes` 配置示例](references/focus.md#原图标注)。

## 长截图与分段

> 把指南整页截下来，再单独截一张里面的配色列表，十二种颜色都要。最后把指南拆成三张图，方便发帖。

[示例指南](evaluation/long.html)里有两条滚动条。截完整页，配色面板里仍然只看得到三种颜色。单独滚动并截取面板，就能看到全部十二种。

<table>
<tr><th width="33%">整页截图</th><th width="67%">面板内部的完整列表</th></tr>
<tr>
<td valign="top"><a href="examples/long/guide.png"><img src="examples/long/guide.png" alt="六次截图拼接，顶部导航只出现一次"></a></td>
<td valign="top"><a href="examples/long/palette.png"><img src="examples/long/palette.png" alt="从 Neutral 到 Rose 的十二种颜色"></a></td>
</tr></table>

### 一张长图，分成三段

把整页缩进一张配图，正文就很难读了。下面三张图都保留了原图的 1,360 像素宽度，切分位置尽量选在内容间隙，因此每张图的高度略有不同。

<table><tr>
<td width="33%" valign="top"><a href="examples/long/parts/part-01.png"><img src="examples/long/parts/part-01.png" alt="第 1 段"></a><br><a href="examples/long/parts/part-01.json">分段配置 1</a></td>
<td width="33%" valign="top"><a href="examples/long/parts/part-02.png"><img src="examples/long/parts/part-02.png" alt="第 2 段"></a><br><a href="examples/long/parts/part-02.json">分段配置 2</a></td>
<td width="33%" valign="top"><a href="examples/long/parts/part-03.png"><img src="examples/long/parts/part-03.png" alt="第 3 段"></a><br><a href="examples/long/parts/part-03.json">分段配置 3</a></td>
</tr></table>

<details>
<summary>离线复现这三张图</summary>

在克隆的仓库根目录运行以下命令，输出目录需尚不存在。[截图记录](examples/long/guide.capture.json)提供页面布局信息。最后一个参数是期望的单段高度，单位为原图像素。

```sh
npm ci
node scripts/segment.mjs examples/long/guide.capture.json work/guide-parts 1100
```

也可以把截图记录换成 PNG、JPEG 或 WebP 文件路径。每段都会生成一张 PNG 和一份可复用的 JSON 裁剪配置。

</details>

重新截图可使用 Agent 自带的浏览器，也可以[安装 Playwright](references/long-capture.md)，使用 `--full-page` 截整页或 `--scroll-area` 截面板。独立脚本会打开新的浏览器会话，不继承登录状态。发布前请检查拼接处和固定导航，遇到无限滚动或虚拟列表时可能漏掉内容。

## 三种设计模式 · 原图与成品

### Beautify · 基础美化

保留完整编辑器，让背景呼应按钮的绿色。[复用 3:2 配置](examples/configs/02-sage.json)。

<table><tr>
<td width="50%" align="center"><img src="examples/inputs/story.jpg" alt="原始编辑器"><br>原始编辑器</td>
<td width="50%" align="center"><img src="examples/outputs/02-sage.png" alt="鼠尾草绿 · 3:2"><br>鼠尾草绿 · 3:2</td>
</tr></table>

### Focus · 局部聚焦

保留画布，只让右侧布局面板亮起来。[聚焦配置](examples/configs/08-layout.json)。

<table><tr>
<td width="50%" align="center"><img src="examples/inputs/layout.png" alt="原始工作区"><br>原始工作区</td>
<td width="50%" align="center"><img src="examples/outputs/08-layout.png" alt="聚焦布局面板"><br>聚焦布局面板</td>
</tr></table>

### Tutorial · 操作教程

首屏的[手机原图](examples/inputs/mobile-plan.jpg)裁出操作区后，编号对应右侧说明，不遮住控件文字。[中文配置](examples/configs/13-sidebar.json) · [英文版](examples/outputs/34-guide.png)

[![输入、选择分格数和发送](examples/outputs/13-sidebar.png)](examples/configs/13-sidebar.json)

## 高清截图

看右侧按钮的笔画。两张成品都是 1764 × 342。第一张放大 186 × 46 的裁剪区域，第二张搭配 2× 页面和同一按钮的 4× 截图，拿到 744 × 184 个真实像素。

[![对照 · 1× 原图直接放大](examples/outputs/21-low.png)](examples/configs/21-low.json)

[![2× 全景与 4× 按钮](examples/outputs/23-hires.png)](examples/configs/23-hires.json)

单张模糊截图无法还原丢失的笔画。文字清楚但太小时，可以[收紧取景](examples/outputs/24-compact.png)。需要重截时，可用已登录的浏览器或[可选 Playwright 脚本](references/quality.md)。

## 精选案例

[![自建 JSON 格式化工具与 4× 按钮特写](examples/outputs/36-copy.png)](examples/configs/36-copy.json)

这张图来自[本地测试页](evaluation/capture.html)，无需登录就能重截同一按钮。可对照[原图](examples/inputs/capture.png)和上面的 4× 特写。

<table><tr>
<td width="50%" align="center"><img src="examples/outputs/17-dashboard.png" alt="深色仪表盘"><br>深色仪表盘</td>
<td width="50%" align="center"><img src="examples/outputs/11-markers.png" alt="两步编号"><br>两步编号</td>
</tr></table>

[![手机和桌面截图按步骤横排](examples/outputs/15-row.png)](examples/configs/15-row.json)

在手机上阅读可换成[竖排](examples/outputs/14-steps.png)。只介绍一个设置时，可以[放大选中的布局](examples/outputs/35-layout.png)。[精选与评审记录](examples/selection.md)列出了原图、配置和使用限制。

<details>
<summary>七种背景预设、自定义色和四种外框</summary>

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/25-neutral.png" alt="中性灰 · neutral"><br><a href="examples/configs/25-neutral.json">中性灰 · neutral</a></td>
    <td width="50%" align="center"><img src="examples/outputs/26-warm.png" alt="暖米白 · warm"><br><a href="examples/configs/26-warm.json">暖米白 · warm</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/27-cool.png" alt="浅雾蓝 · cool"><br><a href="examples/configs/27-cool.json">浅雾蓝 · cool</a></td>
    <td width="50%" align="center"><img src="examples/outputs/28-sage.png" alt="鼠尾草绿 · sage"><br><a href="examples/configs/28-sage.json">鼠尾草绿 · sage</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/29-dark.png" alt="深墨绿 · dark"><br><a href="examples/configs/29-dark.json">深墨绿 · dark</a></td>
    <td width="50%" align="center"><img src="examples/outputs/30-gradient.png" alt="柔和渐变 · gradient"><br><a href="examples/configs/30-gradient.json">柔和渐变 · gradient</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/31-transparent.png" alt="透明底 · transparent"><br><a href="examples/configs/31-transparent.json">透明底 · transparent</a></td>
    <td width="50%" align="center"><img src="examples/outputs/32-lilac.png" alt="自定义浅紫 · #DCCFEE"><br><a href="examples/configs/32-lilac.json">自定义浅紫 · #DCCFEE</a></td>
  </tr>
</table>

[暖白窄边](examples/outputs/01-paper.png) · [浏览器](examples/outputs/03-browser.png) · [16:9](examples/outputs/04-wide.png) · [简洁窗口](examples/outputs/05-ink.png) · [手机竖图](examples/outputs/06-mobile.png)

</details>

## 隐私遮挡

<table><tr>
<td width="50%" align="center"><img src="examples/outputs/10-private.png" alt="实色 · 默认"><br>实色 · 默认</td>
<td width="50%" align="center"><img src="examples/outputs/33-mosaic.png" alt="马赛克 · 弱化干扰"><br>马赛克 · 弱化干扰</td>
</tr></table>

敏感内容用[实色完全覆盖](examples/configs/10-private.json)。[马赛克](examples/configs/33-mosaic.json)仍保留部分线索。只有指定区域会在裁剪和放大前被处理，每一步都要检查重复信息。只分享核对过的 PNG。渲染在本地进行，宿主仍可能把附件发送给模型服务商。

## 配置

Agent 会生成 JSON。也可以在终端直接复现案例。

```sh
git clone https://github.com/armilkchen/screenshot-design-skill.git
cd screenshot-design-skill
npm ci
node scripts/render.mjs examples/configs/02-sage.json
```

<details>
<summary>换成自己的截图、调整参数与排错</summary>

将以下内容另存为 `design.json`，与 `input.png` 放在一起。在 Skill 目录执行 `node scripts/render.mjs path/to/design.json`。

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

支持静态 PNG、JPEG 和 WebP，导出 PNG。路径相对于 JSON 文件解析，已有同名成品会被覆盖。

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

运行 `npm test` 做功能检查，`npm run review` 会在临时目录重渲染并逐像素比较。字体和原生库可能影响结果。[评审记录](examples/review.md) · [横竖图混排指南](references/placement.md)

## 许可

代码和文档采用 [MIT 许可](LICENSE)。StoryState 界面、漫画和 [shadcn/ui 仪表盘](https://ui.shadcn.com/examples/dashboard) 用于演示。复用图片前请查看[截图来源和第三方许可](examples/ASSETS.md)。
