# Screenshot Design · launch brief

Draft for X. Nothing has been posted.

I could get an agent to open an editor and take a screenshot, but I still had to crop it, move the callouts away from buttons and repeat the work every time the UI changed. I wanted to finish the illustration in the same conversation.

Attach a screenshot and describe the reader's task. The agent picks a crop and composition. A local renderer uses the original pixels for every UI label and control. It exports a PNG and keeps the design in JSON for the next revision. The renderer needs no extra model or paid service. The host agent's normal billing and data handling still apply.

## Suggested image order

| Asset | What to show | Source and reproduction |
| --- | --- | --- |
| [01](01-before-after.png) | A full phone screen beside a numbered three-step guide. 1600 × 900. | Full [mobile page](../../examples/inputs/mobile-plan.jpg) and [34](../../examples/configs/34-guide.json), placed on a comparison sheet. Before and After labels are outside the UI. |
| [02](02-beautify.png) | Full editor on a 3:2 sage background. 1788 × 1192. | [02](../../examples/configs/02-sage.json) |
| [03](03-focus.png) | Find Copy JSON and read it at double size. 1816 × 1056. | [36](../../examples/configs/36-copy.json) uses a 2× overview and a real 4× button capture of the [local fixture](../../evaluation/capture.html). |
| [04](04-tutorial.png) | Write, choose a panel count, send. 1580 × 690. | [34](../../examples/configs/34-guide.json). Captions are rendered at 2×. The source phone JPEG has limited resolution. |

The three individual images are direct copies of the renderer's outputs. The first sheet is a publishing layout. For a Chinese post use [13](../../examples/outputs/13-sidebar.png). Attach PNGs only. These four images use StoryState demo screens and the project's own formatter fixture. See [asset sources](../../examples/ASSETS.md).

## Try it after the main branch update

```sh
npx --yes github:armilkchen/screenshot-design-skill --agents=codex
```

Requires Git, npm and Node.js 22.12+. Start a fresh session, attach an image and ask “Highlight the settings panel and keep the rest of the screen visible.” On Windows, Codex CLI delivered six examples. Claude Code and Cursor Agent produced 4:3 images with the Skill. Cursor needed a longer retry with project-specific permissions. See [measured compatibility](../../evaluation/README.md).

Real detail needs enough source pixels. A blurry image may need recapture. Always check the finished PNG and use solid masks for private text. Screenshots from other sites are subject to their owners' permissions.

[GitHub repository](https://github.com/armilkchen/screenshot-design-skill)
