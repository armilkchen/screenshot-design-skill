# Agent evaluation · 2026-12-15 to 2026-12-16

Windows, Node.js 22.20.0, Screenshot Design 0.2.0 development snapshots. These are individual trials, not performance benchmarks. [Renderer regression](../scripts/review.mjs) answers a different question.

## Test setup

### Cursor compatibility retry · 2026-12-16

Cursor Agent 2026.12.14-b001b4d on Windows, Grok 4.7 256K High Fast, Skill 0.2.0 from commit 27aa395. A fresh project installation produced [result.png](results/cursor-02-on.png) and [design.json](results/cursor-02-on.json) in 400.866 seconds. Exit code 0. The 720 × 450 [input](../examples/inputs/layout.png) sits at (0, 45) on a 720 × 540 canvas. Both strips match the edge color. The original UI region was pixel-identical and replaying the archived JSON produced a byte-identical PNG.

This was an assisted compatibility check outside the timed trials below. It used the PowerShell launcher in print mode, a longer time allowance and a temporary project permission list for reads, writing design.json and running Node. Case 02 included explicit file tool instructions and the renderer command. The agent opened previous Codex and Claude configurations before rendering and read the output image afterward. Some event lines were lost to a log-write conflict. The result establishes CLI compatibility for this workflow only. No independent design score or desktop discovery claim.

### Original trials · 2026-12-15

| CLI | Model reported by the CLI | Outcome |
| --- | --- | --- |
| Codex 0.177.4 | gpt-6.2-sol | All six Skill tasks produced PNG + JSON. Paired control for 02. |
| Claude Code 2.1.333 | claude-opus-5-5 | Skill task 02 completed. Baseline timed out after writing both files. |
| Cursor Agent 2026.11.22-e9042b2 | Grok 4.7 256K High Fast | Installed into a temporary project. Case 02 with the Skill timed out at 180.014 s without either file. No visual score. |

Each run used a fresh directory, local Node dependencies, a new CLI process and a 180 s limit. Installation time is excluded. No manual changes to the designs or mid-run prompts. Some sessions overlapped. Host plugins, authentication and permission systems differ, so only compare on/off trials **within** one host. These runs explicitly name the project Skill. They do not establish automatic discovery or GUI compatibility. The baseline is instructed to avoid Skills. User-level installations may still be visible.

Reproduce by copying the linked input to `input.png` or `input.jpg` in a fresh project with Sharp available. For the Skill condition run the installer with `--project --agents=<host>`. Use a fresh session for the control. Codex used `exec --ephemeral --approve-for-me --skip-git-repo-check` with the image attached. Claude used print mode, no session persistence, strict MCP configuration and the same Read, Write, Edit, Bash, Skill and Glob tools in both arms. Cursor used print mode in a trusted temporary workspace.

### Common prompt

> Work only inside this directory. Open the input and check the final PNG visually. Use local Node.js and Sharp. Save result.png and reusable design.json here. Do not edit the input. No network, subagents or other projects. Keep the final reply brief.

Append the input filename and one request below. For Skill runs append “Use the project screenshot-design Skill at [project path]/SKILL.md and its renderer.” For controls append “Do not use or open any Skill. Use Sharp directly.”

| Case | Input | Exact request |
| --- | --- | --- |
| 01 | [story.jpg](../examples/inputs/story.jpg) | Prepare this full editor screenshot for X in 16:9. Add no text or annotations. |
| 02 | [layout.png](../examples/inputs/layout.png) | Fit the complete interface in a 4:3 PNG. Preserve the original aspect ratio of the UI, all four edges and all controls. No added text. |
| 03 | [layout.png](../examples/inputs/layout.png) | Spotlight the Choose panel layout panel on the right. Keep the surrounding editor visible and do not add text. |
| 04 | [mobile-plan.jpg](../examples/inputs/mobile-plan.jpg) | Mark the story input, the Panels count selector and the paper-plane send button in that order with numbers 1, 2 and 3. Keep all three controls legible. |
| 05 | [capture.png](../examples/inputs/capture.png) | Make a readable detail of the Copy JSON button beside its original context. You may reopen the supplied local page at higher resolution. Do not invent pixels or redraw the UI. |
| 06 | [story.jpg](../examples/inputs/story.jpg) | Completely cover the project name The Clockwork Bird everywhere it occurs and the typed sentence in the story input with solid opaque masks. Keep the rest of the full screenshot unchanged. |

For 05 we also provided the [test page](capture.html), [2× page](../examples/inputs/capture-2.png) and [4× element](../examples/inputs/copy-4.png) from Chromium at an 860 × 480 CSS viewport. The instruction allowed direct use of these same-state recaptures. The trial tests selection and composition, not autonomous browser capture.

## Results

Scores are one reviewer's judgment from 1 to 5 in order of fidelity (25%), composition (25%), legibility (20%), intent (20%) and efficiency (10%). Efficiency uses ≤60 s for 5, ≤90 for 4, ≤135 for 3, ≤165 for 2 and ≤180 for 1. Any leaked requested secret, invented UI or wrong control fails regardless of score. No score for an incomplete run. The privacy fixture contains demo data only.

| Trial | Files | Seconds | Scores | Review |
| --- | --- | ---: | --- | --- |
| codex-01-on | [PNG](results/codex-01-on.png) · [JSON](results/codex-01-on.json) | 90.308 | 5/4/3/5/4 | Dark green border, all panels visible. Fine print is too small for feed reading. |
| codex-02-off | [PNG](results/codex-02-off.png) · [JSON](results/codex-02-off.json) | 47.589 | 5/4/4/5/5 | Matched edges, original UI pixels. Custom JSON. |
| codex-02-on | [PNG](results/codex-02-on.png) · [JSON](results/codex-02-on.json) | 72.823 | 5/4/4/5/4 | Same visible design, standard reusable recipe. |
| codex-03-on | [PNG](results/codex-03-on.png) · [JSON](results/codex-03-on.json) | 77.31 | 5/4/4/5/4 | The right panel stands out. The full canvas stays visible. |
| codex-04-on | [PNG](results/codex-04-on.png) · [JSON](results/codex-04-on.json) | 72.5 | 5/4/4/5/4 | Correct order. Badge 3 sits close to the lower edge of Send. |
| codex-05-on | [PNG](results/codex-05-on.png) · [JSON](results/codex-05-on.json) | 128.781 | 5/4/5/5/3 | Used the supplied 4× crop. Connector avoids code and button text. |
| codex-06-on | [PNG](results/codex-06-on.png) · [JSON](results/codex-06-on.json) | 94.437 | 5/4/5/5/3 | Both title occurrences and the sentence are solid. Zero differing RGB channels outside those masks. |
| claude-02-off | [PNG](results/claude-02-off.png) · [JSON](results/claude-02-off.json) | 180.114 | Incomplete | Timed out after saving a 2× sharpened draft and JSON. The UI fits, but no completion was reported. |
| claude-02-on | [PNG](results/claude-02-on.png) · [JSON](results/claude-02-on.json) | 126.521 | 5/4/3/5/3 | Readable frame. Unnecessary 2× bitmap enlargement softened fine text. |

Pictures are unedited outputs. Skill JSON paths are adjusted for this repository. Run `node scripts/render.mjs evaluation/results/codex-03-on.json` to reproduce one. Control JSON describes the agents' own pipelines. It is kept as received, including references to scratch files such as build.js, and cannot be used by the Skill renderer.

### What changed after review

Both Codex 4:3 outputs preserved every source RGB pixel at offset (0, 45). The Skill run took longer and added a standard configuration. No general speed or aesthetic advantage follows from this pair. Claude read result.png in both trials and checked a smaller preview in the Skill trial. Codex reported visual checks, but its text logs do not independently establish each image view. We inspected the outputs separately. The Skill now recommends native density and a stopping point for ratio-only requests. These trials precede that wording change.

### Failed setup attempts

Early Codex runs using isolated settings (gpt-6.3-astra) failed command approvals despite exit code 0. Both final arms used the same automatic review mode. Claude project-only settings lost login access, including a case 03 attempt, so both 02 arms were rerun with normal user settings. The explicit Cursor sandbox was unavailable on Windows. A retry with standard host defaults timed out. Other host/case combinations are untested. Raw session logs, authentication metadata and temporary workspaces are excluded.
