# Long screenshots · 长截图

Choose the output based on what readers need. A full page keeps the normal view of embedded scrollers. Select a scroller separately to show every row. For a blog or social post, keep the long original and deliver shorter sections with readable labels.

## Capture a stable vertical page or panel

Use the [host browser or optional Playwright setup](quality.md). The standalone script opens a fresh Chromium session. Use it only for suitable public or local HTTP(S) pages. Keep logged-in work, unsaved edits and personalized content in the host session. Never copy credentials. Choose unused prefixes because existing capture files can be overwritten.

Run from the Skill directory. Substitute an accessible URL and the unique selector of the element whose scrollTop actually changes. The following examples assume the bundled [guide](../evaluation/long.html) is already served at the given address.

```sh
npm install --no-save --package-lock=false playwright@1.61.0
npx playwright install chromium
node scripts/capture.mjs http://localhost:3000/evaluation/long.html work/guide - auto 680x480 --full-page
node scripts/capture.mjs http://localhost:3000/evaluation/long.html work/colors "#presets" auto 680x480 --scroll-area
```

The default viewport is 1280 × 800 CSS pixels. The shorter forms are `URL prefix --full-page` and `URL prefix selector --scroll-area`. Omitting both flags preserves the viewport/element workflow. The panel must fit the viewport and have vertical overflow. Its outer border and surrounding page are excluded.

- The script scrolls once to trigger lazy loading, waits for visible images and fonts, then captures overlapping screens. The seam falls inside matching rows. Stable pinned bars near the edges normally appear once. No UI is redrawn or hidden.
- Auto starts at up to 2×. If needed it exports at CSS resolution to stay within 40 million output pixels and 65,535 rows. Explicit 1–4× requests fail if too large. A separate render remains limited to 16,384 pixels per side. Split a taller source first.
- The PNG and `.capture.json` contain a raw screenshot and its dimensions, pixel density, tile count and structural hints. Metadata records local paths. Keep these files private when sharing. When moving a capture, update `source` to point to the image relative to the record.
- Horizontal overflow, scaled panels, scroll snapping, unbounded feeds, changing banners, virtualized rows, parallax and live animation can prevent reliable capture. A limit of 160 warm-up scrolls and 256 tiles bounds the work. If a seam fails, wait for the page to settle, enlarge the viewport or choose a smaller area. Do not fill gaps by guessing. Nested scrollers must each be captured separately.

## Split a saved image offline

```sh
node scripts/segment.mjs examples/long/guide.capture.json work/parts 1100
node scripts/segment.mjs examples/long/palette.png work/colors-split 680
```

Arguments are the input, a **new** output directory and optional preferred height in original image pixels. Default height is about 1.25 times the width. Choose roughly total height divided by desired part count. Output boundaries are adjusted to nearby low-detail gaps. With a capture record, the planner favors section starts and protects short paragraphs, list items, headings, images and code blocks. With only pixels these are visual guesses. No OCR or extra API is involved.

Each pair of `part-NN.png` and `part-NN.json` uses the existing Focus crop format. Each part keeps the full source width and native pixel dimensions. The crop begins at the original top-left coordinate (after orientation correction). Parts are contiguous with no shared rows. Change the JSON to apply matching padding and backgrounds, then run `node scripts/render.mjs work/parts/part-01.json`. A maximum of 64 parts is supported. If no clear break is found, change the preferred height or choose manual crop coordinates. Keep the lower edge of one crop aligned to the upper edge of the next.

For browser regression tests, install Playwright and Chromium as above. Set the environment variable `SD_BROWSER=1` before running `node --test tests/long.test.mjs`. Without it only the offline cases run.

## 交付前复核

1. 先辨认实际滚动区域。整页用 `--full-page`，表格、侧栏或聊天列表用 `--scroll-area`，选择能独立滚动的容器。现有图片直接用 `segment.mjs`，无需浏览器。第三个参数是期望分段高度，按原图像素计算。
2. 对照首尾条目、可见条数、固定导航、懒加载图片和接缝，检查是否漏行、重复、遮挡或出现空白。裁剪与分段不会自动脱敏。公开发布前先在安全副本上用实色遮挡，再分段复核全部副本。原图、记录和配置留在本地。
3. 打开每段的开头与结尾。标题、说明、按钮和卡片应尽量留在一起。页面结构变化、复杂背景或虚拟滚动可能导致错位，无法确认时说明限制并保留原图。
4. 以发布宽度试读。只想看一个设置时直接裁出该区域。阅读长文时交付原长图和有序分段，保留每段的 JSON。不要把整页硬压进横版画布。
