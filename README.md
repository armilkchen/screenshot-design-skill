<h1 align="center">Screenshot Design</h1>

<p align="center">Turn raw screenshots into publication-ready visuals with your AI agent.</p>
<p align="center">
  English · <a href="README.zh-CN.md">简体中文</a> &nbsp;
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-126651"></a>
  <a href="package.json"><img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12%2B-293b39"></a>
</p>

<p align="center"><a href="#installation">Installation</a> · <a href="#quick-start">Quick start</a> · <a href="#inline-translations-and-notes">Annotation styles</a> · <a href="#long-screenshots">Long screenshots</a> · <a href="#gallery">Gallery</a></p>

![Before and after. A mobile screenshot becomes a three-step guide to writing, choosing panels and sending.](marketing/launch/01-before-after.png)

**Real UI, rendered locally.** Your agent chooses the crop and annotations. The Skill uses the actual screenshot pixels and saves a PNG plus a reusable JSON recipe. No AI redraws or extra AI API key.

**New in v0.4** · [Write in the margins, circle a symbol or highlight a phrase](#inline-translations-and-notes). You can also [capture a whole page or scrollable panel](#long-screenshots) and split it into readable sections.

## Installation

With Node.js 22.12+, npm and Git, install for **Codex** in your user profile.

```sh
npx --yes github:armilkchen/screenshot-design-skill
```

| Install for | Run one command |
| --- | --- |
| Claude Code | `npx --yes github:armilkchen/screenshot-design-skill --agents=claude-code` |
| Cursor | `npx --yes github:armilkchen/screenshot-design-skill --agents=cursor` |
| Codex in this project only | `npx --yes github:armilkchen/screenshot-design-skill --agents=codex --project` |

**Updating?** Add `--force` to your original command. The installer backs up the previous version.

**v0.2 · Windows CLI trials** · Codex completed six tasks. Claude Code and Cursor each produced a 4:3 PNG and reusable JSON. Cursor needed a longer retry with project-specific permissions. [Results and limits](evaluation/README.md)

<details>
<summary>Single host, multiple hosts, updates and manual install</summary>

- `npx --yes github:armilkchen/screenshot-design-skill --agents=codex` selects Codex explicitly. To install all three, use `--agents=codex,claude-code,cursor`.
- Add `--project` from the project root for a project install. Reinstall optional Playwright after an update.
- PowerShell can use `npx.cmd` and `npm.cmd`. For a manual install, clone the repo into one of these directories and run `npm ci` there. The community command `npx skills add armilkchen/screenshot-design-skill -g` also needs `npm ci` in its destination.

| Host | User | Project |
| --- | --- | --- |
| Codex | `~/.codex/skills/screenshot-design/` | `.agents/skills/screenshot-design/` |
| Claude Code | `~/.claude/skills/screenshot-design/` | `.claude/skills/screenshot-design/` |
| Cursor | `~/.cursor/skills/screenshot-design/` | `.cursor/skills/screenshot-design/` |

Codex respects `$CODEX_HOME/skills/screenshot-design/` when set.

</details>

## Quick start

1. Install the Agent Skill above.
2. Start a fresh session and attach a screenshot or give its file path.
3. Invoke `$screenshot-design` in Codex, `/screenshot-design` in Claude Code, or ask for `screenshot-design` by name. Try a prompt below.
4. Open the PNG. Keep the JSON and source together so you can ask for a different background or crop later.

> Beautify this screenshot for a blog post. Use a clean background and don't add any text.

> Highlight the settings panel and make its controls easier to read.

> Turn these screenshots into a step-by-step tutorial with numbered annotations.

I built this because I kept leaving my coding session to crop screenshots, move arrows off buttons and redo the same work after a UI change. Now I can swap in a new capture, check the button positions and reuse the layout.

## Inline translations and notes

> In Figure 2, draw a red box around Mask and circle Scale. Add two short explanations in blue handwriting in the left margin. Keep the English labels visible.

![Handwritten Chinese notes connected to Mask and Scale in Figure 2 of Attention Is All You Need](examples/notes/handwritten.png)

Choose **Minimal** for quiet labels, **Handwritten** for pen strokes and margin notes, or **Highlighter** to emphasize a phrase. Change the ink, font or background per note. The handwritten preset includes [Ma Shan Zheng](fonts/OFL.txt) for Chinese text.

![Three treatments of the same paper and documentation excerpts](examples/notes/styles.png)

Mix styles in a single screenshot. Try a red wavy underline under “free to use” and a blue handwritten translation below it.

<details>
<summary>See how two translations fit around the original text</summary>

> Keep the English visible. Add “支持文本和图片审核” beside the introduction and “审核接口免费使用” beside “free to use”.

![Two Chinese notes beside the original English in the OpenAI Moderation guide](examples/notes/moderation.png)

The first note found space to the right. The second sits just below “free to use” at a position chosen by hand.

</details>

You or your agent supply the wording. The renderer keeps the full screenshot by default. These previews show [excerpts](examples/ASSETS.md). See [`focus.notes` and the example JSON](references/focus.md#原图标注) for positioning, line breaks and overlap checks.

## Long screenshots

> Capture the full guide and the color picker inside it. I want all twelve colors. Then split the guide into three images for my post.

The [sample guide](evaluation/long.html) has two scrollbars. A full-page capture shows just three colors in the picker. Targeting the picker itself reveals all twelve.

<table>
<tr><th width="33%">Full page</th><th width="67%">Inside the scrollable panel</th></tr>
<tr>
<td valign="top"><a href="examples/long/guide.png"><img src="examples/long/guide.png" alt="Six screens joined with a single sticky header"></a></td>
<td valign="top"><a href="examples/long/palette.png"><img src="examples/long/palette.png" alt="All twelve colors from Neutral to Rose"></a></td>
</tr></table>

### One long screenshot, three readable sections

Shrinking the entire guide to fit a post makes the text tiny. These three sections keep the original 1,360 px width. The cuts follow gaps in the content, so the images vary in height.

<table><tr>
<td width="33%" valign="top"><a href="examples/long/parts/part-01.png"><img src="examples/long/parts/part-01.png" alt="Section 1"></a><br><a href="examples/long/parts/part-01.json">Crop recipe 1</a></td>
<td width="33%" valign="top"><a href="examples/long/parts/part-02.png"><img src="examples/long/parts/part-02.png" alt="Section 2"></a><br><a href="examples/long/parts/part-02.json">Crop recipe 2</a></td>
<td width="33%" valign="top"><a href="examples/long/parts/part-03.png"><img src="examples/long/parts/part-03.png" alt="Section 3"></a><br><a href="examples/long/parts/part-03.json">Crop recipe 3</a></td>
</tr></table>

<details>
<summary>Reproduce these three images offline</summary>

From a clone of this repository, run the following commands with a new output directory. The [capture record](examples/long/guide.capture.json) provides layout hints. The last argument is a target height in source pixels.

```sh
npm ci
node scripts/segment.mjs examples/long/guide.capture.json work/guide-parts 1100
```

You can replace the capture record with a PNG, JPEG or WebP path. Each section gets its own PNG and JSON crop recipe.

</details>

For new captures, use your agent’s browser or [set up Playwright](references/long-capture.md) for `--full-page` and `--scroll-area`. The standalone script starts a fresh browser session. Check the joins and pinned headers before sharing. Infinite feeds and virtualized lists can leave gaps.

## Design modes · Before & After

### Beautify · Screenshot beautification

Keep the entire editor in frame. The sage backdrop picks up the button color without changing the UI. [Reuse the 3:2 design](examples/configs/02-sage.json).

<table><tr>
<td width="50%" align="center"><img src="examples/inputs/story.jpg" alt="Original editor"><br>Original editor</td>
<td width="50%" align="center"><img src="examples/outputs/02-sage.png" alt="Sage card · 3:2"><br>Sage card · 3:2</td>
</tr></table>

### Focus · Show where to click

Find the layout selector without losing the surrounding canvas. [Spotlight configuration](examples/configs/08-layout.json).

<table><tr>
<td width="50%" align="center"><img src="examples/inputs/layout.png" alt="Original workspace"><br>Original workspace</td>
<td width="50%" align="center"><img src="examples/outputs/08-layout.png" alt="Layout panel in focus"><br>Layout panel in focus</td>
</tr></table>

### Tutorial · Explain the next action

The [phone capture](examples/inputs/mobile-plan.jpg) at the top becomes a numbered guide. Captions sit beside the controls so readers can still see the labels. [English recipe](examples/configs/34-guide.json) · [Chinese version](examples/outputs/13-sidebar.png)

[![Three steps to send a story](examples/outputs/34-guide.png)](examples/configs/34-guide.json)

## High-resolution capture

Look at the lettering in the enlarged button on the right. Both PNGs are 1764 × 342. The first enlarges a 186 × 46 crop. The second pairs a 2× page with a 744 × 184 capture of the same element at 4×.

[![Control · enlarged 1× crop](examples/outputs/21-low.png)](examples/configs/21-low.json)

[![2× page and 4× button capture](examples/outputs/23-hires.png)](examples/configs/23-hires.json)

A blurry file alone cannot recover lost strokes. If text is sharp but small, [crop tighter](examples/outputs/24-compact.png). To recapture, use the signed-in browser or the [optional Playwright script](references/quality.md).

## Gallery

[![Copy JSON at 4× inside a working local formatter](examples/outputs/36-copy.png)](examples/configs/36-copy.json)

The [local test page](evaluation/capture.html) makes it possible to recapture the same button without an account. Compare the [original](examples/inputs/capture.png) with the 4× detail above.

<table><tr>
<td width="50%" align="center"><img src="examples/outputs/17-dashboard.png" alt="Dark dashboard"><br>Dark dashboard</td>
<td width="50%" align="center"><img src="examples/outputs/11-markers.png" alt="Two clicks, two markers"><br>Two clicks, two markers</td>
</tr></table>

[![Mobile and desktop crops aligned in a single row](examples/outputs/15-row.png)](examples/configs/15-row.json)

For narrow screens, use the [vertical layout](examples/outputs/14-steps.png). For a single setting, [enlarge the selected option](examples/outputs/35-layout.png). See the [curated selection and review](examples/selection.md) for sources, recipes and limits.

<details>
<summary>Seven background presets, a custom color and four frame styles</summary>

<table>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/25-neutral.png" alt="neutral"><br><a href="examples/configs/25-neutral.json">neutral</a></td>
    <td width="50%" align="center"><img src="examples/outputs/26-warm.png" alt="warm"><br><a href="examples/configs/26-warm.json">warm</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/27-cool.png" alt="cool"><br><a href="examples/configs/27-cool.json">cool</a></td>
    <td width="50%" align="center"><img src="examples/outputs/28-sage.png" alt="sage"><br><a href="examples/configs/28-sage.json">sage</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/29-dark.png" alt="dark"><br><a href="examples/configs/29-dark.json">dark</a></td>
    <td width="50%" align="center"><img src="examples/outputs/30-gradient.png" alt="gradient"><br><a href="examples/configs/30-gradient.json">gradient</a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="examples/outputs/31-transparent.png" alt="transparent"><br><a href="examples/configs/31-transparent.json">transparent</a></td>
    <td width="50%" align="center"><img src="examples/outputs/32-lilac.png" alt="#DCCFEE"><br><a href="examples/configs/32-lilac.json">#DCCFEE</a></td>
  </tr>
</table>

[Narrow margin](examples/outputs/01-paper.png) · [Browser](examples/outputs/03-browser.png) · [16:9](examples/outputs/04-wide.png) · [Window](examples/outputs/05-ink.png) · [Mobile](examples/outputs/06-mobile.png)

</details>

## Privacy & redaction

<table><tr>
<td width="50%" align="center"><img src="examples/outputs/10-private.png" alt="Solid · default"><br>Solid · default</td>
<td width="50%" align="center"><img src="examples/outputs/33-mosaic.png" alt="Mosaic · visual only"><br>Mosaic · visual only</td>
</tr></table>

Use [solid masks](examples/configs/10-private.json) for secrets. [Mosaic](examples/configs/33-mosaic.json) retains visual clues. Only specified areas are covered, before cropping and zooming. Check repeated data in every step. Share the reviewed PNG only. Rendering runs locally, but your agent may send attachments to its provider.

## Configuration

Your agent writes the JSON. To reproduce an example without an agent, run the following in a terminal.

```sh
git clone https://github.com/armilkchen/screenshot-design-skill.git
cd screenshot-design-skill
npm ci
node scripts/render.mjs examples/configs/02-sage.json
```

<details>
<summary>Use your own screenshot, tune settings or troubleshoot</summary>

Save this as `design.json` beside `input.png`. Run `node scripts/render.mjs path/to/design.json` from the Skill directory.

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

Static PNG, JPEG and WebP in, PNG out. Paths are relative to the JSON. Existing output files are replaced.

| Setting | Values |
| --- | --- |
| `canvas.ratio` | `auto` (default), `original`, `16:9`, `4:3`, `3:2`, `1:1`, `4:5`, `9:16`. Omit for custom `width` and `height`. |
| `canvas.background` | `neutral`, `warm`, `cool`, `sage`, `dark`, `gradient`, `transparent` or `#RRGGBB`. |
| `canvas.padding`, `canvas.align` | Minimum margin and placement. Centered by default. |
| `image.frame` | `none`, `card`, `window`, `browser`. Use `none` and zero radius to keep all corners. |
| `sourceScale`, `output.scale` | Capture and export densities. At 2× a 1600 × 1200 canvas exports to 3200 × 2400. |

Canvas and frame use logical pixels. Measure crops, annotations and masks from the top left of the orientation-corrected source in native pixels. Install local fonts for Chinese. If Sharp fails, check Node and run `npm ci --include=optional` in the Skill directory.

[JSON Schema](references/configuration.schema.json) · [Design](references/design.md) · [Annotations](references/focus.md) · [Tutorials](references/tutorial.md)

</details>

## Development & testing

Run `npm test` for functional checks and `npm run review` for pixel comparisons in a temporary directory. Fonts and native libraries affect visual baselines. [Review notes](examples/review.md) · [Mixed orientations](references/placement.md)

## License

[MIT](LICENSE) covers the code and documentation. The StoryState and [shadcn/ui dashboard](https://ui.shadcn.com/examples/dashboard) screenshots illustrate the workflow. See [screenshot sources and third-party notices](examples/ASSETS.md) before reusing the images.
