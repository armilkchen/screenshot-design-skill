# Changelog

## 0.2.0 · Unreleased

- English and Simplified Chinese guides, real before/after comparisons, a curated gallery and three additional configurations.
- **Installer default changed.** No flags now selects Codex only. To retain the previous behavior, pass `--agents=codex,claude-code,cursor`. Existing installations stay in place until explicitly updated. Updates keep a backup and check Sharp and Ajv before switching.
- Protect the active design file from output aliases. Apply solid masks across tutorial steps that reuse the same file. Separate copies still need their own masks.
- Real CLI trials, clean-install checks, mixed-density, orientation and output collision tests, and CI for Windows, macOS and Linux.

The JSON format remains `1.0`. No migration is required.

## 0.1.0 · Initial implementation

Local PNG rendering, Beautify, Focus and Tutorial, screenshot capture helpers, reusable designs, solid and mosaic masking, installer and visual fixtures.
