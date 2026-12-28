// The UI when the API reports an exhausted Airtable quota. Every API call is
// intercepted in the browser.
import { expect, test, type Page } from "@playwright/test";

const unavailable = {
  status: 503,
  json: { error: "Temporarily unavailable", code: "quota_exceeded" },
};

async function stubReads(page: Page) {
  const calls: string[] = [];
  await page.route(/\/api\/(recommendations|player-clips)$/, (route) => {
    calls.push(route.request().url());
    return route.fulfill(unavailable);
  });
  return calls;
}

test("home says recommendations are unavailable, without retrying", async ({
  page,
}) => {
  const calls = await stubReads(page);
  await page.goto("/");

  await expect(page.getByText("temporarily unavailable")).toBeVisible();
  await expect(page.locator('[data-cy="home-grid"]')).toHaveCount(0);
  // SWR's first retry would land within this window.
  await page.waitForTimeout(8000);
  expect(calls).toHaveLength(1);
});

test("home shows the saved copy, without expired audio", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "recommendations",
      JSON.stringify([{ id: "1", recommendation: "Trollhunter", clip: {} }])
    )
  );
  await stubReads(page);
  await page.goto("/");

  await expect(page.getByText("Showing a saved copy")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Trollhunter" })).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(0);
});

for (const [path, text] of [
  ["/mixtape", "The mixtape is temporarily unavailable"],
  ["/episode/1", "Recommendations for this episode are temporarily"],
  ["/about", "and our listeners."],
  ["/does-not-exist", "Head back home."],
]) {
  test(`${path} settles instead of loading forever`, async ({ page }) => {
    await stubReads(page);
    await page.goto(path);

    await expect(page.getByText(text)).toBeVisible();
    await expect(page.getByRole("status", { name: "Loading" })).toHaveCount(0);
  });
}

test("a failed submission says so and keeps what was typed", async ({
  page,
}) => {
  let slackBody: any;
  await page.route("**/api/recommendation", (route) =>
    route.fulfill(unavailable)
  );
  await page.route("**/api/slack", (route) => {
    slackBody = route.request().postDataJSON();
    return route.fulfill({ status: 200 });
  });
  await page.goto("/recommend");

  await page.getByLabel("Recommendation").fill("Trollhunter");
  await page.getByLabel("Year").fill("2010");
  await page.getByLabel("Medium").fill("Film");
  await page.getByLabel("Your Name").fill("Ben");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("didn't save")).toBeVisible();
  await expect(page.getByLabel("Recommendation")).toHaveValue("Trollhunter");
  await expect(page.getByText("Thank you")).toHaveCount(0);
  await expect.poll(() => slackBody?.saved).toBe(false);
});
