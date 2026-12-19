# 清晰度与截图策略

## 先定显示宽度，再定像素

1. 先找出必须读出的文字与发布宽度。宽度未知时分别试 720 px 文档、360 px 手机。全景以辨认结构为目标，操作配图要读清控件名称。
2. 有现场浏览器时优先保留当前设备、视口和状态。默认争取 2× 原生截图。局部需要放大两倍且导出 2×，目标需要约 4× 采样。核对像素尺寸，浏览器缩放、改变视口或放大现成 PNG 都不能替代原生采样。
3. 收到本地文件先检查原图质量。未知密度按 1× 处理，避免盲目扩大。对已有压缩痕迹、低清位图或画布内容，重新拍摄也可能无改善。无法获取更多细节时优先紧裁、减小放大倍数并说明限制。

## 可选 Playwright 截图

宿主已有合适截图能力时直接使用。下列命令只适用于可以重新打开的公开或本地页面，使用独立 Chromium 上下文。登录页、临时弹窗、未保存操作、个性化内容留在宿主浏览器中。遵守宿主的浏览器工具限制。不要复制登录态或把秘密放进 URL。

在 Skill 目录安装可选依赖。重新执行 npm ci 后如需独立截图，重装可选包。

```sh
npm install --no-save --package-lock=false playwright@1.61.0
npx playwright install chromium
node scripts/capture.mjs "http://localhost:3000/zh/docs/comic-panel-generator" "./work/docs" "a[href*=strip-2]:visible >> nth=1" auto 1280x800
```

参数依次是 URL、独立输出前缀、唯一 Playwright 选择器（无目标用 -）、auto 或 1–4、CSS 视口。使用未占用前缀，文件可被重写。默认拍视口，auto 以无目标 2×、有目标 4× 为上限，在 4000 万像素、单边 16384 内选最高倍率。整页、独立滚动区和已有长图见[长截图与分段](long-capture.md)。检查是否有登录跳转、遮挡、动态内容或未加载资源。

输出 .png、.capture.json，有目标时还输出 .element.png。元素滚入视口后向外取整 CSS 边界，分别记录 cssRect、原图 rect、字体 CSS 大小与 sourceScale。脚本逐像素核对同次的视口区域和元素，内容变化时停止。跨倍率必须再由 Agent 检查文案、选中态、主题、视口布局一致。生成配置时复制相关字段，捕获记录本身不是渲染配置。

## 渲染和复核

- sourceScale 和 output.scale 均取 1、2、3、4，默认 1。前者是截图每个逻辑像素的实际采样倍率，后者是导出倍率。canvas 尺寸、留白、圆角、描边、阴影和教程文字随导出倍率变化。focus 与 redactions 坐标始终按原始像素；重新截图要重新测量。多步图在每步分别填写 sourceScale、textHeight。未知或非整倍率保留 1，按实际像素设置画布。
- output.displayWidth 设为最终展示宽度。textHeight 为源图中关键文字像素高度，可用目标 fontCssPx × sourceScale 估算。低于 13 px 时检查实际字形。估算假设放大框内也是同一字号，不能代替 OCR 或目检。缺少 textHeight 时不推测字号。
- 发现 Low resolution 或 Zoom needs，能安全复现时按所需宽度与原生宽度之比提高截图倍率至足够，最高 4×。重新核对控件再渲染。只缺局部像素时将原生元素图路径填入 zoom.source，保持对应 rect 的同一边界与宽高比。见 [高清对照](../examples/configs/23-hires.json)。有 redactions 时禁用独立放大来源，改用同一张高分辨率遮挡后截图。
- 出现 Small text 时，改构图或拆步骤。对照 [紧裁案例](../examples/configs/24-compact.json)。对整张图和局部分别在 100% 与实际展示尺寸试读。禁止为了消除告警而虚报 sourceScale 或字号。
- output.optimize 开启 PNG 无损高压缩，速度较慢，体积不保证更小。image.sharpen 默认关闭，仅在无标注单图缩至源宽的 80% 以下时轻微锐化。对照检查边缘光晕，发现伪影立即关闭。
