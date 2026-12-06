import { expect, test, type Locator, type Page } from "@playwright/test";

const PAGE_SCHEMES = ["light", "dark"] as const;

async function openGuidebook(page: Page, colorScheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
  await page.goto("/guidebook");
  // Token values are read from computed styles after hydration.
  await expect(page.locator("#color code", { hasText: "…" })).toHaveCount(0);
}

// The search bar types example queries into its placeholder on a timer.
const masks = (page: Page) => [page.locator('input[type="search"]')];

/**
 * Hide everything on the page except `keep` inside section `#id`, so the
 * captured element's position doesn't depend on unrelated prose above it.
 * Without this, any copy edit shifts later specimens by a fractional pixel,
 * which changes text antialiasing and fails every screenshot below it.
 */
async function isolate(page: Page, id: string, keep: string) {
  await page.evaluate(
    ([id, keep]) => {
      const main = document.querySelector("main")!;
      // The theme toggle and other fixed-position UI.
      for (const el of document.querySelectorAll<HTMLElement>("#__next > *")) {
        el.style.display = el.contains(main) ? "" : "none";
      }
      for (const el of main.parentElement!.children as HTMLCollectionOf<HTMLElement>) {
        el.style.display = el === main ? "" : "none";
      }
      for (const el of main.children as HTMLCollectionOf<HTMLElement>) {
        el.style.display = el.id === id ? "" : "none";
      }
      for (const el of document.getElementById(id)!
        .children as HTMLCollectionOf<HTMLElement>) {
        el.style.display = el.matches(keep) ? "" : "none";
      }
    },
    [id, keep] as const
  );
}

/**
 * Screenshot a themed box minus its outer edge. Rounded corners and shared
 * table borders legitimately show the page's own theme; everything inside
 * the box must not.
 */
async function expectBox(page: Page, box: Locator, name: string) {
  const INSET = 4;
  await box.scrollIntoViewIfNeeded();
  const rect = await box.boundingBox();
  if (!rect) throw new Error(`${name}: not visible`);
  const scrollY = await page.evaluate(() => window.scrollY);
  await expect.soft(page).toHaveScreenshot(name, {
    fullPage: true,
    mask: masks(page),
    clip: {
      x: rect.x + INSET,
      y: rect.y + scrollY + INSET,
      width: rect.width - INSET * 2,
      height: rect.height - INSET * 2,
    },
  });
}

// Every specimen pane, captured under both page color schemes against the SAME
// baseline. A pane that renders differently when the page around it is dark is
// a theme leak, which is the bug this guards against.
for (const pageScheme of PAGE_SCHEMES) {
  test(`specimen panes match baselines on a ${pageScheme} page`, async ({
    page,
  }) => {
    await openGuidebook(page, pageScheme);
    const sections = await page.locator("main section[id]").all();

    for (const section of sections) {
      const id = (await section.getAttribute("id"))!;
      if ((await section.locator(":scope > [data-specimen]").count()) === 0) {
        continue;
      }
      await isolate(page, id, "[data-specimen]");
      for (const theme of ["light", "dark"] as const) {
        const panes = section.locator(`[data-theme="${theme}"]:not(td)`);
        const count = await panes.count();
        for (let i = 0; i < count; i++) {
          await expectBox(page, panes.nth(i), `${id}-${i}-${theme}.png`);
        }
      }
    }
  });

  test(`token tables match baselines on a ${pageScheme} page`, async ({
    page,
  }) => {
    await openGuidebook(page, pageScheme);
    const tables = page.locator("#color table");
    for (let i = 0; i < (await tables.count()); i++) {
      // Keep only this table's wrapper.
      await page.evaluate((i) => {
        const wrappers = document.querySelectorAll("#color table");
        wrappers.forEach((t, j) =>
          t.parentElement!.setAttribute("data-keep", String(i === j))
        );
      }, i);
      await isolate(page, "color", '[data-keep="true"]');
      // The table's own background follows the page; its themed cells do not,
      // so compare only the cells.
      const cells = tables.nth(i).locator("td[data-theme]");
      for (let j = 0; j < (await cells.count()); j++) {
        await expectBox(page, cells.nth(j), `tokens-${i}-${j}.png`);
      }
    }
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`dialog renders in the ${theme} theme`, async ({ page }) => {
    // The opposite page scheme, so a leak from the page would show.
    await openGuidebook(page, theme === "light" ? "dark" : "light");
    await page.getByRole("button", { name: `Open ${theme} dialog` }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveScreenshot(`dialog-${theme}.png`);
  });
}
