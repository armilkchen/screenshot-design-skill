# Tutorial 教程配图

先确认读者要完成的动作和页面所处状态。一个高亮就能讲清时用 focus。确实需要顺序或解释时设 mode 为 tutorial。先看 [坐标与隐私规则](focus.md)，再复制最接近的配置。只使用已核实的真实 UI 名称和操作顺序。图文说明使用读者的语言，保留按钮原文。

| 读者需求 | tutorial.layout | 参考配置 |
|---|---|---|
| A 在同一张图上按顺序找到操作 | markers | [两处编号](../examples/configs/11-markers.json) |
| B 看清小控件，同时知道它在哪里 | zoom | [局部放大与引导线](../examples/configs/12-detail.json) |
| C 对照同一个页面阅读步骤 | sidebar | [左图右文](../examples/configs/13-sidebar.json) |
| D 跨页面、跨状态或手机窄栏 | steps | [纵向步骤](../examples/configs/14-steps.json) 或 [横向步骤](../examples/configs/15-row.json) |

## A、B、C 使用一张图

顶层填写 source、focus.targets 和按需使用的 redactions。targets 按操作顺序排列。省略 number 时，脚本依次尝试目标左、右、上、下方。会避开目标框、放大图、预先指定的编号和 focus.avoid 中的矩形。用 avoid 标出附近的文字、其他按钮等不可遮挡内容。无法放置时扩大 crop，或给目标指定 number 的 x、y 和与序号一致的 value。编号与避让区都使用原图坐标。

- A 无需补充文字。实心框线与编号已足够时不再加箭头。
- B 至少一个目标带 zoom。需要表示放大图来源时，在卡片边缘外设置 connectorFrom 的 x、y，连线朝向目标框。指示点击时用 arrowFrom，两者只能选一个。脚本不判断连线经过的 UI 内容，检查整条路径。
- C 在 tutorial.steps 中为每个目标提供一条说明，顺序与编号对应，最多六条。每条包含 title 和可选 text。标题写动作，正文补充位置、取值或结果。右栏宽 336 px，按实际字形换行。过长时缩短文案或拆图。

## D 每一步单独定义来源

顶层不填 source、focus、redactions。在 tutorial.steps 中放 2–6 个对象，各自提供 source 和 caption（title、可选 text），按需提供 focus 和 redactions。路径都相对于 JSON。同一文件的实色遮挡会应用到所有引用它的步骤。另存的副本、不同截图和马赛克需要逐步指定并复核。编号在说明前自动生成，图内只按显式配置标注。

direction 默认 column，适合手机或较长说明。row 适合宽文档的两到三步，截图上沿自动对齐。横竖来源可以混合，优先选取与动作有关的真实区域。最终 PNG 是静态图片，跨屏使用时分别导出两种方向。需要响应式网页时见 [页面排版](placement.md)。

## 导出检查

对完整合成图应用 canvas 与 image。优先 auto 和窄留白。不要用小画布把文字压到不可读。逐一核对编号、图文对应关系、按钮文字、引导线、缩放清晰度和遮挡。检查中文有无缺字方框。原始截图缺少关键操作时先补截图，不猜测状态。手机上读不清横排步骤时改用纵向。只有确实包含完整流程时才把配图称为完整教程。
