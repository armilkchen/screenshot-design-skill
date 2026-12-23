# Changelog

## 0.4.0 · Unreleased

- Add handwritten and highlighter notes alongside the original minimal labels. Customize fonts, colors, underlines, waves, boxes and circles. Bundle Ma Shan Zheng under the SIL Open Font License.

## 0.3.0

- Capture a full page or the inside of a vertical scroll container with optional Playwright. Warm up lazy content, check overlapping pixels and keep the first header and last footer on stable pages.
- Split a tall screenshot into contiguous PNGs and editable crop recipes. Capture metadata adds section and heading hints. Existing local images work without Playwright.
- Add an offline field guide, a scrollable palette and Chromium tests.
- Place inline translations and multiline notes with `focus.notes`. Keep the original image by default, choose whitespace or explicit coordinates, and optionally draw short leaders.

## 0.2.0

- English and Simplified Chinese guides, real before/after comparisons, a curated gallery and three additional configurations.
- **Installer default changed.** No flags now selects Codex only. To retain the previous behavior, pass `--agents=codex,claude-code,cursor`. Existing installations stay in place until explicitly updated. Updates keep a backup and check Sharp and Ajv before switching.
- Protect the active design file from output aliases. Apply solid masks across tutorial steps that reuse the same file. Separate copies still need their own masks.
- Real CLI trials, clean-install checks, mixed-density, orientation and output collision tests, and CI for Windows, macOS and Linux.

The JSON format remains `1.0`. No migration is required.

## 0.1.0 · Initial implementation

Local PNG rendering, Beautify, Focus and Tutorial, screenshot capture helpers, reusable designs, solid and mosaic masking, installer and visual fixtures.
