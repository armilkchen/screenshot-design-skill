---
name: screenshot-design
description: Design high-resolution PNGs from real screenshots for documentation, tutorials, blogs and social posts. Add inline translations and margin notes to papers or UI. Capture full pages and scroll areas or split tall screenshots. Use for 原图标注、截图翻译、论文批注、长截图、整页截图、滚动截图、长图分段、高清截图、截图美化、调整比例、局部聚焦、裁剪、高亮、放大、箭头、编号、隐私遮挡、教程配图、图文步骤 and mixed landscape/portrait screenshot placement.
---

# Screenshot Design

For inline translations and short explanations use [focus.notes](references/focus.md#原图标注). Supply the wording in JSON. Keep the full source, check each original phrase and place labels in nearby whitespace. Inspect all lines and labels at native size before delivery.

Choose `focus.noteStyle` for 原图标注. Keep `minimal` for plain translations, use `handwritten` for 手写批注 and `highlighter` for 荧光笔. Aim marks at short phrases, leave clear space outside rectangles for strokes and verify symbols, descenders and nearby rows remain legible. Use circles for compact symbols and boxes for longer text.

For a long page, a scrolling panel or a tall source image, read [long capture](references/long-capture.md) first. Choose the entire page for archives, the actual scroll container for a list, or section PNGs for reading. Keep the original. Check every seam, heading, first and last item and all sensitive areas before delivery. Use the host browser for private sessions.

1. Identify destination, required state, aspect ratio and what readers must recognize or read. Preserve explicit choices. Choose beautify for presentation, focus for crops or single highlights, tutorial for ordered actions. Use solid redaction for sensitive data in all modes. Reserve mosaic (马赛克) for non-sensitive distractions. Each JSON exports one PNG.
2. Apply the [quality checks](references/quality.md) and [design guide](references/design.md) even when HD is not requested. Open the supplied screenshot or use the host browser. Prefer a real 2× capture, 3–4× for small details. Use optional capture.mjs only for suitable fresh pages. Check privacy and UI state. Never redraw UI.
3. For focus or privacy read [coordinate and redaction rules](references/focus.md). For instructions read [tutorial layouts](references/tutorial.md) and verify each action against the actual UI. Identify documentation screenshots as such when live interaction is unavailable. For multiple orientations read [page layout](references/placement.md). Reuse the same base JSON across a series. Prefer raw sources over already framed exports. Adapt the [examples](examples/review.md). Do not add unrequested copy.
4. Save a new JSON file with a distinct PNG path. Resolve both paths relative to the JSON. See [configuration](README.md) and [schema](references/configuration.schema.json). From this skill directory run `npm ci` once if needed, then `node scripts/render.mjs "absolute/path/to/design.json"`. Correct invalid fields or geometry reported on stderr and retry. Do not generate a new renderer.
5. Read resolution warnings and open the PNG at both intended viewing size and full size. If pixels are insufficient, recapture the same state at the required density when possible. If text is too small, recompose. Recheck the result and stop when legible or when the source limits further improvement. Never claim visual approval without opening the output.
6. Deliver the PNG and its reusable JSON locally, dimensions and any remaining readability limits. If a required detail is unreadable, flag the draft and identify what capture is needed. For public sharing keep the private original and config paths out of the published assets.

For a ratio-only request, start with the full image at native density, square corners and no labels. Extend the background to reach the target ratio. Avoid 2× export of a 1× bitmap unless another layer needs it. Stop once the image passes review. When inputs repeat, check every occurrence of sensitive data, including separate copies of the file.
