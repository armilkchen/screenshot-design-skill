# Focus 与隐私遮挡

## 原图标注

Use `focus.notes` for caller-supplied translations and comments. Measure the target rectangle and optional label origin in native source pixels. The renderer searches nearby flat areas when position is omitted. Inspect the result and move labels manually if needed.

```json
{
  "version": "1.0",
  "mode": "focus",
  "source": "moderation.png",
  "focus": {
    "notes": [
      { "rect": {"x":65,"y":305,"width":702,"height":40}, "text":"支持文本和图片审核", "fontSize":24, "leader":true },
      { "rect": {"x":411,"y":868,"width":551,"height":34}, "text":"审核接口免费使用", "position":{"x":716,"y":921}, "fontSize":24, "leader":true }
    ]
  },
  "output": { "path": "annotated.png" }
}
```

- 默认保留全图，不加边框、底色或留白。每个 `rect` 框住原文，仅用于定位和保护，不绘制矩形。与 `focus.targets` 分开使用。
- 调用方提供短注释，最多 120 个字符。用 `\n` 换行，如 `可选掩码\n屏蔽指定位置`。本机需有中文字体。`fontSize` 为原图像素，默认 18 × sourceScale。
- `position` 是标签左上角。省略时优先找附近纯色区域。手动位置优先预留。`leader` 默认关闭，设为 true 时连接两框最近的边缘。
- 自动排布只看像素，不识别语义。用 `focus.avoid` 保护相邻正文和图表。越界、遮住目标、标签相撞或找不到留白时会停止并指出条目。调整位置、换行或关闭引线后重试，检查未声明的文字是否仍可读。

### 标注风格 · Annotation styles

Set `focus.noteStyle` once or override `style` on a single note. Use native pixel coordinates, including for manually placed labels. Check for clipping and collisions around the target, since ink can extend beyond it.

| noteStyle | 默认效果 |
| --- | --- |
| `minimal` | 原有薄荷色底，无额外笔画 |
| `handwritten` | 内置马善政手写体、透明底、蓝色下划线，开启 leader 时使用弧线 |
| `highlighter` | 淡黄色标签，在目标原文上加半透明荧光笔 |

每条注释可覆盖 `color`（文字与引线）、`markColor`（圈线或荧光笔）、`background`（标签底色）。颜色使用六位十六进制，底色还支持 `transparent`。用 `fontFamily` 指定本机字体，缺字时取决于系统回退。手写体为 [Ma Shan Zheng](../fonts/OFL.txt)。

`mark` 任选 `none`、`underline`、`wave`、`box`、`circle` 或 `highlight`。只框关键词，圈线外留空，避免碰到相邻正文。深色界面请换浅色笔。下面是一条可放入 `focus.notes` 的注释。

```json
{
  "rect": {"x":811,"y":868,"width":149,"height":33},
  "text":"审核接口免费使用",
  "style":"handwritten",
  "position":{"x":735,"y":914},
  "fontSize":29,
  "mark":"wave",
  "markColor":"#ce4436"
}
```

## 局部聚焦

先看原图，按用户说的控件名称、位置、选中状态确认目标。定位由宿主 Agent 完成，脚本只执行坐标。不要根据相似页面猜位置。

| 读者的问题 | 最少需要的处理 |
|---|---|
| 有哪几种布局？ | [裁出完整面板](../examples/configs/07-sidebar.json)，保留标题、选中项和提交入口。 |
| 在哪儿设置布局？ | [全图加聚光](../examples/configs/08-layout.json)，留住导航和空间位置。 |
| 具体选哪一项？ | 先试单框。小字难读且有安全空白时才用 [放大、箭头和编号](../examples/configs/09-zoom.json)。 |
| 有多处相关信息或隐私？ | [多框与实色遮挡](../examples/configs/10-private.json)。保留必要上下文。 |

## 坐标

所有 focus 与 redactions 坐标均为 **EXIF 方向修正后的原始截图像素**。左上角为 (0,0)，右下边界不包含在矩形内。即使指定 crop，也不扣除裁剪偏移，不计外框和画布留白。先在源图空间标注，再统一缩放。canvas 和 image 参数仍用输出像素。original 比例在裁剪后按裁剪区域计算。

如果查看的是缩略图，分别按源图宽高与预览实际图像宽高之比换算，排除预览留白。浏览器 DOM 框若为视口坐标，先加页面滚动量，再减截图左上角的页面 CSS 坐标，乘以截图像素宽度除以捕获 CSS 宽度，纵向同理。视口截图的滚动量会相消。不要再乘一次 DPR。框左上向下取整，右下向上取整。

## 字段与避让

- mode 设为 focus。focus.crop 是 {x,y,width,height}，focus.targets 是目标列表，至少提供其一。每个目标必须有 rect，形状同 crop。框线宽 3 源像素，给文字留出至少数个像素，避免紧贴截图边缘。
- focus.spotlight 为 true 时只弱化目标以外区域。focus.accent 为 #RRGGBB，默认深绿。深色界面要复核箭头对比度与白色数字的辨识度。
- 每个目标可选 number（x、y 是圆心，value 为 1–99）、arrowFrom（x、y 是起点，箭头指向框边）、zoom（x、y 是放大图左上，scale 大于 1 且不超过 4）。建议从 1.5–2 倍开始。放大不能恢复源图细节。不要挡住其他重要内容，空白不够时改用局部裁剪。
- 越界、编号或放大图与目标及彼此相撞会报错。脚本不能判断底下的文字是否重要。逐条目检箭头路径、相邻高亮框、编号、放大图及圆角，缩小后再次试读。发生冲突先移动或去掉次要标注。

## 隐私

单图在顶层设置 `redactions`，多步教程在每一步分别设置。每个矩形包含 `x`、`y`、`width`、`height`，可单独选择 `style`。

- [实色](../examples/configs/10-private.json)用 `"style": "solid"`，省略时默认实色。遮盖敏感信息时，覆盖完整值和边缘抗锯齿，额外留几像素余量。
- [马赛克](../examples/configs/33-mosaic.json)用 `"style": "mosaic"`，只用于弱化非敏感内容。它会保留色彩和轮廓，不能保证脱敏。

渲染器先在内存中遮挡，再裁剪、缩放和生成放大图。重叠时实色优先。原文件不变。逐处选定区域，不能靠 spotlight 隐藏。检查所有重复出现的位置，尤其是缩略图及放大图。不要把密钥写入文件名或配置。公开只用已复核的 PNG。
