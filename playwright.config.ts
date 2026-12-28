import { defineConfig, devices } from "@playwright/test";

const PORT = 3456;

// Visual regression tests for the guidebook (tests/visual), axe accessibility
// checks (tests/a11y), API route tests (tests/unit) and outage states
// (tests/ui), against a local production build.
//
// Baselines are platform-specific (font rendering differs), so the platform is
// in the snapshot path. Only Linux baselines are committed; CI generates them.
// See tests/visual/README.md.
export default defineConfig({
  testDir: "tests",
  snapshotPathTemplate:
    "{testDir}/visual/__screenshots__/{platform}/{testFileName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    viewport: { width: 1280, height: 900 },
    // Optional: reuse an already-installed Chromium locally.
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  },
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // Absorbs anti-aliasing noise, not real changes.
      maxDiffPixelRatio: 0.002,
    },
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/guidebook`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Nothing listens here, so tests never spend the Airtable quota.
    env: { AIRTABLE_API_URL: "http://127.0.0.1:9" },
  },
});
