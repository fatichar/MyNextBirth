import { test, expect, type Page } from "@playwright/test";

/**
 * End-to-end: full journey → impact screen → commitment → share landing.
 * Requires a running app with database migrated and seeded.
 * Skips automatically if the health check fails (no DB).
 */

async function answerFood(page: Page, values: Record<string, number>) {
  for (const [label, v] of Object.entries(values)) {
    if (v === 0) {
      await page.getByRole("button", { name: `None — I don't eat ${label.toLowerCase()}` }).click();
    } else {
      await page.getByLabel(label, { exact: true }).fill(String(v));
    }
  }
}

test.describe("complete journey", () => {
  test.beforeEach(async ({ page }) => {
    const health = await page.request.get("/api/health").catch(() => null);
    if (!health || health.status() === 503) {
      test.skip(true, "Database not available — skip e2e");
    }
  });

  test("Existing Earth → life → reflection → impact → commitment → share", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Your next life is about to begin/i })
    ).toBeVisible();

    await page.getByRole("button", { name: /I am ready|Start from the beginning/i }).click();
    await expect(page.getByRole("heading", { name: /Where will you be born/i })).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole("button", { name: /Existing Earth/i }).first().click();

    await expect(
      page.getByRole("heading", { name: /A few questions about everyday life/i })
    ).toBeVisible({ timeout: 15000 });

    // Next is blocked until every slider is touched
    await expect(page.getByRole("button", { name: /^Next$/ })).toBeDisabled();
    await answerFood(page, {
      Chicken: 4,
      Eggs: 0,
      Dairy: 7,
      Fish: 0,
      "Prawns / shrimp": 0,
      Pork: 0,
      Beef: 0,
      "Lamb, mutton or goat": 0,
    });
    await page.getByRole("button", { name: /^Next$/ }).click();

    await page.getByRole("button", { name: "25–34" }).click();
    await page.getByRole("button", { name: /^Next$/ }).click();

    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /None of these/ }).first().click();
      await page.getByRole("button", { name: /^Next$/ }).click();
    }
    await page.getByRole("button", { name: /None of these/ }).first().click();
    await page.getByRole("button", { name: /^Continue$/ }).click();

    await expect(page.getByText(/One more condition/i)).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: /Assign my next life/i }).click();
    await expect(page.getByText(/Your assigned life/i)).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: /Enter this life/i }).click();

    await expect(page.getByText(/A life you may receive/i)).toBeVisible();
    await page.getByRole("button", { name: /Continue to reflection/i }).click();

    await expect(page.getByRole("heading", { name: /This life did not come from nowhere/i })).toBeVisible();
    await page.getByRole("button", { name: /Vegan Earth/i }).first().click();

    await expect(page.getByText(/The life you are still in/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Move a slider below/)).toBeVisible();
    await page.getByLabel("Chicken", { exact: true }).fill("2");
    await expect(page.getByText(/released$/)).toBeVisible();
    await page.getByRole("button", { name: /try this for 30 days/i }).click();

    await expect(page.getByRole("heading", { name: /You opened the gate for/i })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByRole("button", { name: /Copy link/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Add a reminder to my calendar/ })).toBeVisible();

    const card = await page.locator('img[src^="/api/share/"]').getAttribute("src");
    expect(card).toMatch(/^\/api\/share\/[A-Za-z0-9_-]+\/card$/);
    const token = card!.split("/")[3]!;

    const png = await page.request.get(card!);
    expect(png.status()).toBe(200);
    expect(png.headers()["content-type"]).toContain("image/png");

    await page.goto(`/s/${token}`);
    await expect(page.getByRole("heading", { name: /released .* animals/i })).toBeVisible();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      new RegExp(`/api/share/${token}/card`)
    );
    await page.getByRole("link", { name: /Begin the experience/ }).click();
    await expect(page).toHaveURL(new RegExp(`ref=${token}`));
  });

  test("method page lists every product", async ({ page }) => {
    await page.goto("/method");
    await expect(page.getByRole("heading", { name: "How we calculate" })).toBeVisible();
    for (const p of ["Chicken", "Eggs", "Dairy", "Pork", "Beef"]) {
      await expect(page.getByRole("cell", { name: p, exact: true })).toBeVisible();
    }
  });
});
