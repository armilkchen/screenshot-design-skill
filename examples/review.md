# StoryState 实图评审

[原图](inputs/story.jpg) 取自 StoryState 文档 docs/assets/simple-mode-redesign/local-desktop-result.png，按实际 JPEG 编码更名，未重新编码。1536 × 1024，浅色编辑器，左下为 Visual test 本地测试账号。未见明显邮箱或密钥。公开前仍需确认项目名、测试数据和插画的发布权限。

| 用户需求及配置 | PNG | 目检与局限 |
|---|---|---|
| [01 文档插图，不加字](configs/01-paper.json) | [1584 × 1072](outputs/01-paper.png) | 暖色窄边，无阴影，正文字号占比最大。浅色页面上轮廓较弱。 |
| [02 保持品牌色，展示完整编辑器](configs/02-sage.json) | [1788 × 1192](outputs/02-sage.png) | 灰绿呼应操作按钮，留白平衡，推荐作产品概览。窄栏内次要文字偏小。 |
| [03 以浏览器环境展示 4:3](configs/03-browser.json) | [1664 × 1248](outputs/03-browser.png) | 渐变取暖纸与绿调，改为上下各 90 px 后更平衡。装饰栏非真实浏览器状态，不适合讲解地址栏。 |
| [04 X 横版全景](configs/04-wide.json) | [1984 × 1116](outputs/04-wide.png) | 深绿衬托漫画暖色，适合看全貌。两侧各 224 px，信息流缩略图不能看清小字。 |
| [05 低饱和 4:3](configs/05-ink.json) | [1760 × 1320](outputs/05-ink.png) | 冷灰边界清晰，适合独立展示。阴影较重，连续文档优先 01。 |

五张均按原像素放置，无添加文案。目检检查整体构图，自动测试另比对内区 RGB 和同环境重渲染结果。源图已有 JPEG 软化，要求手机端逐字阅读时应另取局部截图。

## 按发布宽度复核

- 01 缩至 720 px 宽，能辨认操作区和漫画全景，左侧导航及步骤正文偏小。适合介绍布局，逐项讲解需更近的视图。
- 04 缩至 360 px 宽，分栏和漫画可辨，底部按钮读不清。可作社交全景，不用于指导下载。
- [06 手机窄边配置](configs/06-mobile.json) 使用 StoryState 同目录的 [local-mobile-plan.png 原始字节](inputs/mobile-plan.jpg)，实际为 390 × 844 JPEG。需求是让手机读者看清续写标题和输入框。沿用 01 的窄边思路和 02 的灰绿，四边各 10 px，无圆角和阴影。[410 × 864 成品](outputs/06-mobile.png) 缩至 360 px 宽后仍能读出 What happens next? 和输入内容。步骤条字小，底部下一张卡片在原图中仅露出一部分，不宜用于讲解该卡片。

## Phase 2 实图

07–09 共用 StoryState 的 [layout-preview.png](inputs/layout.png)，来源为 tmp/home-strip-media。10 使用前面的桌面原图，项目名和输入文字仅作模拟敏感区域。

| 配置与意图 | 成品 | 评审 |
|---|---|---|
| [07 看全部布局](configs/07-sidebar.json) | [侧栏](outputs/07-sidebar.png) | 收紧上下裁剪去掉残留工具条。源图仅 720 px 宽，侧栏小字不宜继续缩小。 |
| [08 找到布局面板](configs/08-layout.json) | [聚光](outputs/08-layout.png) | 保持右栏明亮，仍可辨认左栏和画布。适合定位。 |
| [09 指明 One panel](configs/09-zoom.json) | [两倍放大](outputs/09-zoom.png) | 利用空白画布，箭头指向原选项。三倍首稿发糊，改为两倍，原始小字仍偏软。 |
| [10 隐藏项目和输入内容](configs/10-private.json) | [遮挡与双框](outputs/10-private.png) | 裁剪后检查两处遮挡完整，保留步骤和发送按钮。示例只遮挡指定区域。 |

## Phase 3 教程布局

11、12 使用 07 的分格编辑器，13 使用 06 的移动端页面，14、15 组合移动端草稿和桌面结果。后三张用于验证排版，未实际操作 StoryState 生成漫画或验证跨端同步。

| 用户需求与配置 | 结果 | 评审 |
|---|---|---|
| [11 选单格并继续编辑](configs/11-markers.json) | [编号](outputs/11-markers.png) | 首稿编号挡住 Close，调整后两处按钮文字均保留。适合看操作位置，窄屏需放大。 |
| [12 看清 One panel](configs/12-detail.json) | [局部放大](outputs/12-detail.png) | 在空白处放两倍局部，线段连接原选项。低分辨率源图仍偏软。 |
| [13 讲解续写输入框](configs/13-sidebar.json) | [右栏说明](outputs/13-sidebar.png) | 三处编号与中文说明对应。缩短第二条并调整第三处编号。适合桌面文档。 |
| [14 展示输入、核对和下载三个操作](configs/14-steps.json) | [纵排](outputs/14-steps.png) | 适合窄栏依次阅读。省略中间生成过程，不能替代完整产品操作教程。 |
| [15 在宽屏对照相同操作](configs/15-row.json) | [横排](outputs/15-row.png) | 截图顶边对齐，保留各自比例，第三张下方留白较多。窄栏优先用 14。 |

## Phase 4 实际调用与回归

| 用户需求与配置 | 成品 | 实测与限制 |
|---|---|---|
| [16 讲解宽开场布局](configs/16-garden.json) | [手机教程](outputs/16-garden.png) | 从 StoryState 中文文档 /zh/docs/comic-panel-generator 打开[示例大图](inputs/garden.png)。1512 × 1000 视口得到 3402 × 2250 截图，按 2.25 倍换算。三个区域均取自同一预览状态。编辑器需要登录，未在项目内点 Apply layout。 |
| [17 深色 SaaS 仪表盘](configs/17-dashboard.json) | [仪表盘](outputs/17-dashboard.png) | [shadcn/ui 仪表盘示例](https://ui.shadcn.com/examples/dashboard) 的[原始截图](inputs/dashboard.png)。去掉站点导航，保留指标、图表与提示框。适合概览，窄屏读数据需另截细节。 |
| [18 单按钮](configs/18-button.json) | [Apply layout](outputs/18-button.png) | 从 16 的原图裁剪，收紧右侧留白。源按钮有轻微软化，避免再次放大。 |
| [19 Codex CLI](configs/19-codex.json) | [328 × 246](outputs/19-codex.png) | Codex CLI 0.177.4 使用 7 px 留白。 |
| [20 Claude Code](configs/20-claude.json) | [336 × 252](outputs/20-claude.png) | Claude Code 2.1.333 最终使用 11 px 留白。初稿暴露了 4:3 取整误差，现已改为整倍数扩展并补测。 |

两次宿主试验在 Windows 独立项目安装，使用同一张[按钮输入](inputs/host-button.png)（18 调整边距前的导出），要求 4:3、sage、无新增文字、无外框阴影圆角。均生成并查看图片。归档只调整 JSON 的相对路径。原图已有米色边缘，实际设计优先从未加框截图开始。相同提示词的设计参数可能不同，同一 JSON 才能复用相同决策。宿主试验仅覆盖美化。Focus 和 Tutorial 由当前会话运行验证。

### 场景索引

仪表盘与深色界面见 17，完整编辑器与浅色界面见 01–05，窄侧栏见 07，单按钮见 18，移动端见 06，产品教程见 11–16，模拟敏感信息见 10，同源多比例见 01–05。所有来源仅作本地评测，公开使用前确认内容与素材授权。

## Phase 5 高清对照

在 StoryState 中文布局文档的同一 1280 × 800 视口截取「打开短篇漫画生成器 2.0」。按钮 CSS 框 186 × 46，字体 14 px。原始全景与同次元素截图分别保存为 inputs/cta-N.png 和 inputs/cta-N.element.png。元素实测 [1×](inputs/cta-1.element.png)、[2×](inputs/cta-2.element.png)、[3×](inputs/cta-3.element.png)、[4×](inputs/cta-4.element.png) 宽度为 186、372、558、744 px。

| 同一按钮的处理方式 | 成品 | 结果 |
|---|---|---|
| [21 低清对照](configs/21-low.json) | [原图裁剪后插值](outputs/21-low.png) | 故意保留低清版本，供回归比较。右侧需要 744 px 但只有 186 px。 |
| [22 只换元素](configs/22-retina.json) | [4× 元素](outputs/22-retina.png) | 右侧笔画清楚，上方说明仍模糊。 |
| [23 同时提高主图和元素采样](configs/23-hires.json) | [2× 主图与 4× 元素](outputs/23-hires.png) | 同尺寸下两处都清晰。720 px 宽时原按钮预计 11.4 px，放大处 22.9 px。 |
| [24 只讲按钮](configs/24-compact.json) | [紧凑版本](outputs/24-compact.png) | 放弃上方说明后，在 720 px 下约 14.1 和 28.2 px。需要说明时用 23。 |

## README 背景画廊

用同一张 [StoryState 编辑器原图](inputs/story.jpg)比较七种预设和一种自定义色。八张图都是 540 × 360，截图区域都是 402 × 268，圆角和阴影保持一致。缩略图用于挑选底色，阅读界面文字请看 [02 大图](outputs/02-sage.png)。透明底的观感随页面底色变化。

| 背景与配置 | PNG |
| --- | --- |
| [中性灰](configs/25-neutral.json) | [25-neutral](outputs/25-neutral.png) |
| [暖米白](configs/26-warm.json) | [26-warm](outputs/26-warm.png) |
| [浅雾蓝](configs/27-cool.json) | [27-cool](outputs/27-cool.png) |
| [鼠尾草绿](configs/28-sage.json) | [28-sage](outputs/28-sage.png) |
| [深墨绿](configs/29-dark.json) | [29-dark](outputs/29-dark.png) |
| [柔和渐变](configs/30-gradient.json) | [30-gradient](outputs/30-gradient.png) |
| [透明底](configs/31-transparent.json) | [31-transparent](outputs/31-transparent.png) |
| [自定义浅紫](configs/32-lilac.json) | [32-lilac](outputs/32-lilac.png) |

## 遮挡效果对照

[33 马赛克](configs/33-mosaic.json)沿用 [10 实色](configs/10-private.json) 的两处模拟数据和取景范围。[马赛克成品](outputs/33-mosaic.png)可见行长和灰度变化，发送按钮与步骤条保持清晰。敏感数据使用[实色成品](outputs/10-private.png)中的完全覆盖方式。
