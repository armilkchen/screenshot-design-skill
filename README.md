<h1 align="center">Screenshot Design</h1>

<p align="center">给 Codex、Claude Code 和 Cursor 的截图设计 Skill<br>
用真实界面做产品配图、功能特写和分步教程。</p>

<p align="center">
  <a href="#安装">一条命令安装</a> · <a href="#用法">用法</a> · <a href="#高清截图">清晰度对比</a> · <a href="#背景画廊">背景画廊</a> · <a href="#局部聚焦">聚焦</a> · <a href="#教程排版">教程</a>
</p>

> 帮我把这张手机截图做成一张教程图。标出在哪里续写、怎么选分格数、点哪里发送。把说明放在右边，别挡住按钮。

<p align="center">
  <img src="examples/outputs/13-sidebar.png" width="790" alt="StoryState 续写教程。左侧是带三个编号的真实手机界面，右侧逐项说明输入、分格和发送。">
  <br>
  <a href="examples/inputs/mobile-plan.jpg">原图</a> · <a href="examples/configs/13-sidebar.json">设计配置</a> · <a href="examples/outputs/13-sidebar.png">完整 PNG</a>
</p>

## 为什么做这个 Skill

我做项目时，经常遇到一个小麻烦。让 Agent 打开页面、截张图很容易。可写教程时，我只想讲右边的一个按钮，读者打开文档，看到的却是一整屏工具栏、画布和面板。

于是我还得打开修图工具，裁掉多余的部分，把按钮放大，给箭头找个不挡字的位置。等产品改版，换张截图，又得照着旧图做一遍。

我想把这些事留在刚才的对话里。比如上面那张图，我只需要说清楚读者要学会哪三个操作。Agent 负责找位置、排版、检查成品，本地脚本负责把原图和标注合成 PNG。**按钮上的字、图标和数据都来自真实截图**，不用生图模型重画界面。

## 能做什么

| 你遇到的问题 | 可以让 Agent 做什么 |
| --- | --- |
| 按钮一放大，字就糊了 | [高清重截](#高清截图) · 用 2× 全景保留上下文，单独截取 4× 按钮做特写 |
| 几张产品图放一起，底色各不相同 | [换背景](#背景画廊) · 选用 7 种预设，或给出品牌色值 |
| 同一张图要放博客，也要发到 X | [调整比例](#构图与外框) · 改留白和外框，保留界面比例 |
| 读者找不到该点哪儿 | [局部聚焦](#局部聚焦) · 压暗周围区域，用箭头指向放大的细节 |
| 手机竖图和桌面横图很难排在一起 | [教程排版](#教程排版) · 按步骤取景，加编号和说明，横排或竖排 |
| 截图里有私人消息或无关内容 | [实色遮挡与马赛克](#隐私遮挡) · 敏感信息用实色，其他区域可打马赛克 |
| 改版后要更新整套配图 | [复用 JSON](#本地渲染) · 换上新截图，核对坐标，沿用原来的配色和排版 |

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

## 高清截图

> 右边放大的按钮有点糊。帮我回到原页面重新截，图的大小和排版都别动。

两张成品都是 1764 × 342。看右边「漫画生成器」几个字的笔画，点图可以看原尺寸。

**普通放大** · [从 1× 截图裁出按钮](examples/configs/21-low.json)

![单倍截图放大后，按钮中文字的边缘发虚](examples/outputs/21-low.png)

**高清重截** · [2× 页面搭配 4× 按钮](examples/configs/23-hires.json)

![同一位置换用高清元素截图，中文笔画更清晰](examples/outputs/23-hires.png)

这个按钮在网页上只有 186 × 46 CSS 像素。回到页面以 4× 截取它，就能拿到 744 × 184 个真实像素，正好填满右边的放大区域。

**只有一张模糊的原图怎么办？** 已经丢失的笔画无法靠放大恢复。如果字清楚但太小，可以少放一点周围的内容。下面这版去掉了上方说明，在 720 像素宽的文档中，左侧按钮的预计字号从 11.4 像素提高到了 14.1 像素。

[![收紧取景范围，给按钮留出更多空间](examples/outputs/24-compact.png)](examples/configs/24-compact.json)

需要重截时，可以用 Agent 当前的浏览器，或使用[可选的 Playwright 截图脚本](references/quality.md)。已登录的页面请在原会话里截图。

## 背景画廊

> 用同一张图试几种底色。保留产品原来的颜色，不加标题。

这组图只换了截图外面的背景。暖米白接近漫画里的纸色，鼠尾草绿呼应编辑器的按钮。要嵌进自己的网页，可以选透明底，让页面底色透出来。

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

[查看原始截图](examples/inputs/story.jpg) · [查看大图版的鼠尾草绿效果](examples/outputs/02-sage.png) · 点击上方色名查看对应 JSON。

## 构图与外框

同一张编辑器截图，放在博客里可以加一条浏览器顶栏，发到 X 可以换成深色宽幅。横版多出的空间留在两侧，漫画和界面都保持原比例。

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/03-browser.png" alt="4:3 · 浏览器外框"><br><a href="examples/configs/03-browser.json">4:3 · 浏览器外框</a></td>
    <td width="50%" align="center"><img src="examples/outputs/04-wide.png" alt="16:9 · 深色横版"><br><a href="examples/configs/04-wide.json">16:9 · 深色横版</a></td>
  </tr>
</table>

还有[暖白窄边](examples/outputs/01-paper.png)、[简洁窗口](examples/outputs/05-ink.png)和[手机竖图](examples/outputs/06-mobile.png)可选。

<details>
<summary>看看深色界面怎么处理</summary>

这张 [shadcn/ui 仪表盘原图](examples/inputs/dashboard.png)裁掉了站点导航，保留指标、图表和悬浮提示。外圈用比面板稍亮的灰色，方便在深色页面上分辨边界。

[![深色仪表盘保留图表与悬浮提示](examples/outputs/17-dashboard.png)](examples/configs/17-dashboard.json)

</details>

## 局部聚焦

同一张[编辑器原图](examples/inputs/layout.png)，读者问的问题不同，取景也跟着变。

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/08-layout.png" alt="布局面板在哪里？"><br><a href="examples/configs/08-layout.json">布局面板在哪里？</a></td>
    <td width="50%" align="center"><img src="examples/outputs/09-zoom.png" alt="哪一个是单格？"><br><a href="examples/configs/09-zoom.json">哪一个是单格？</a></td>
  </tr>
</table>

左图保留整个编辑器，只让右栏亮起来。右图借用空白画布放大 **One panel**，箭头指回它在菜单里的位置。如果读者只想比较六种布局，[单独截出右栏](examples/outputs/07-sidebar.png)就够了。

## 教程排版

> 把手机上的输入框和电脑上的下载按钮排到一张图里，按操作顺序讲。

宽屏文档里，可以从每张截图里取出要讲的部分，沿着同一条顶边横排。这样手机截图不会把整张图撑得很高。

[![输入情节、核对角色、下载页面三个操作横排](examples/outputs/15-row.png)](examples/configs/15-row.json)

手机上阅读时，把步骤改成竖排，给每一步留出整行宽度。左边沿用上面的三个操作，右边展示怎样从同一张编辑器截图里取出三个细节。

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/14-steps.png" alt="跨页面 · 从输入到下载"><br><a href="examples/configs/14-steps.json">跨页面 · 从输入到下载</a></td>
    <td width="50%" align="center"><img width="77%" src="examples/outputs/16-garden.png" alt="同一页面 · 选择漫画布局"><br><a href="examples/configs/16-garden.json">同一页面 · 选择漫画布局</a></td>
  </tr>
</table>

只需要告诉读者先点哪里、再点哪里时，可以[直接在原图上编号](examples/outputs/11-markers.png)。需要解释每一步时，可以用[开头的右栏说明](examples/configs/13-sidebar.json)。

[横竖图混排指南](references/placement.md) · [教程布局配置](references/tutorial.md)

## 隐私遮挡

> 保留输入框和发送按钮，把项目名和我写的内容盖住。

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/10-private.png" alt="用不透明色块盖住示例项目名和输入内容"><br><a href="examples/configs/10-private.json">实色遮挡 · 默认</a></td>
    <td width="50%" align="center"><img src="examples/outputs/33-mosaic.png" alt="同一位置打上马赛克，保留文字的大致轮廓"><br><a href="examples/configs/33-mosaic.json">马赛克 · 弱化干扰</a></td>
  </tr>
</table>

同一张图可以混用两种效果。比如「用实色盖住邮箱，给旁边的示例头像打马赛克」。遮挡在裁剪和放大前完成，重叠处以实色为准。

**马赛克仍会保留部分图像信息。** 密钥、账号和私人消息请用实色完全盖住。只有指定区域会被处理，发布前请检查通知、缩略图和重复出现的内容，只分享核对过的 PNG。

[查看全部案例、原图和设计取舍](examples/review.md)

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
