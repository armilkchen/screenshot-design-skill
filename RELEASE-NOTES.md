# Screenshot Design v0.2.0 · Release draft

Turn a screenshot into a blog image, a focused detail or a short tutorial without redrawing the UI. See the [English guide](README.md), [中文指南](README.zh-CN.md) and [visual selection](examples/selection.md).

## Upgrade

Use Node.js 22.12+, npm and Git. **The installer now targets Codex by default.** Choose hosts explicitly to update multiple installs. Keep the same project or user scope as before.

```sh
npx --yes github:armilkchen/screenshot-design-skill --agents=codex,claude-code,cursor --force
```

The old install is backed up after dependencies pass their load check. Restart the session. Reinstall optional Playwright if needed. Existing version 1.0 JSON designs still work. A solid mask now applies wherever the same source file is reused in a multi-step tutorial.

## Maintainer checklist

- Review [host evaluation](evaluation/README.md), [tests](.github/workflows/ci.yml), [asset sources](examples/review.md) and [launch copy](marketing/launch/launch-notes.md).
- Keep the [screenshot credits](examples/ASSETS.md) with the examples and check any third-party illustration restrictions. Check CI on all three operating systems before advertising cross-platform verification.
- Verify the final commit on GitHub. Publish the tag and release only with the maintainer's approval.
- **Pending tag, not a live install command.** After creating and verifying the `v0.2.0` tag, smoke-test the pinned command below before publishing it.

```sh
npx --yes "github:armilkchen/screenshot-design-skill#v0.2.0" --agents=codex
```
