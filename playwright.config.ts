import { defineConfig, devices } from "@playwright/test";

const PORT = 3456;

// Visual regression tests for the guidebook. The guidebook is static (no API
// calls), so it runs against a local production build, not a deployment.
//
// Baselines are platform-specific (font rendering differs), so the platform is
// in the snapshot path. Only Linux baselines are committed; CI generates them.
// See tests/visual/README.md.
export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate:
    "{testDir}/__screenshots__/{platform}/{testFilePath}/{arg}{ext}",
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
  },
});
