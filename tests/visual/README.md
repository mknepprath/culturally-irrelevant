# Visual regression tests

`guidebook.spec.ts` screenshots every specimen pane on `/guidebook`, in both
themes, with the page itself in light and then dark mode. Both page modes are
compared against the **same** baseline, so a component that renders
differently when the page around it changes theme (a theme leak) fails.

The guidebook makes no API calls, so tests run against a local production
build (`next start`, started by Playwright).

## Baselines are Linux-only

Font rendering differs by OS, so baselines live under
`__screenshots__/<platform>/`, and only `linux/` is committed. CI renders them.

- **CI:** the `checks / visual` job compares against `linux/` on every PR.
- **Update baselines after an intended visual change:** add the
  `update-visual-snapshots` label to the PR. CI re-renders, commits the new
  `linux/` baselines to the branch, and removes the label. Review the
  committed images in the PR diff.
- **Locally (macOS):** `npx next build && npm run test:visual:update` once
  to create untracked `darwin/` baselines, then `npm run test:visual` while
  iterating. To reuse an existing Chromium instead of downloading Playwright's,
  set `CHROMIUM_PATH` to its executable.

## Accessibility

`tests/a11y/pages.spec.ts` runs axe (WCAG 2.2 A and AA rules) on each page in
light and dark mode, in the same CI job. Run it locally with
`npm run test:a11y` after `npx next build`.
