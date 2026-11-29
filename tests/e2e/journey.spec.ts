import { test, expect, type Page } from "@playwright/test";

/**
 * End-to-end: full journey → impact screen → commitment → share landing.
 * Requires a running app with database migrated and seeded.
 * Skips automatically if the health check fails (no DB).
 */

/** Sliders start at zero ("none"), so only non-zero answers need setting. */
async function answerFood(page: Page, values: Record<string, number>) {
  for (const [label, v] of Object.entries(values)) {
    await page.getByLabel(label, { exact: true }).fill(String(v));
  }
}

test.describe("complete journey", () => {
  test.beforeEach(async ({ page }) => {
    const health = await page.request.get("/api/health").catch(() => null);
    if (!health || health.status() === 503) {
      test.skip(true, "Database not available — skip e2e");
    }
  });

  test("The world as it is → chicken film → gate → commitment → share", async ({ page }) => {
    test.setTimeout(180_000); // a played-through life takes a couple of minutes
    await page.goto("/?film=fast");
    await expect(
      page.getByRole("heading", { name: /Your next life is about to begin/i })
    ).toBeVisible();

    await page.getByRole("button", { name: /I’m ready|Start again/i }).click();
    await expect(page.getByRole("heading", { name: /Where will you be born/i })).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole("button", { name: /The world as it is/i }).click();

    // One screen: the chicken slider (zero = never) and an age
    await expect(page.getByRole("heading", { name: /In a normal week, I eat/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByLabel("Eggs", { exact: true })).toHaveCount(0);
    await expect(page.getByLabel("Dairy", { exact: true })).toHaveCount(0);
    await answerFood(page, { Chicken: 4 });
    await page.getByRole("button", { name: "25–34" }).click();
    await page.getByRole("button", { name: "Be born" }).click();

    await expect(page.getByText(/You don.t get to choose/i)).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: "Be born" }).click();
    await page.getByRole("button", { name: "Open my eyes" }).click({ timeout: 15000 });

    // The life is a film (placeholders until clips exist; ?film=fast shortens them).
    // Act on the first prompt, let the rest time out on their own.
    // Play the first game (make room): peck a few times, then let the film run on.
    const crowd = page.getByRole("application", { name: /Make room/ });
    await crowd.waitFor({ timeout: 30000 });
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowLeft"]) await page.keyboard.press(key);
    const wake = page.getByRole("button", { name: "Wake up" });
    await wake.waitFor({ timeout: 90000 });
    await wake.click();

    await expect(page.getByRole("heading", { name: /waiting behind your fence/i })).toBeVisible({ timeout: 15000 });
    // Commitment needs a change first
    await expect(page.getByRole("button", { name: /Pick a change above/ })).toBeDisabled();
    await page.getByRole("button", { name: /Half as much/ }).click();
    await page.getByRole("button", { name: /Open the gate for/ }).click({ force: true });

    await expect(page.getByText(/lives walked out of your gate/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /Copy link/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Add a reminder to my calendar/ })).toBeVisible();

    const card = await page.locator('img[src^="/api/share/"]').getAttribute("src");
    expect(card).toMatch(/^\/api\/share\/[A-Za-z0-9_-]+\/card$/);
    const token = card!.split("/")[3]!;

    const png = await page.request.get(card!);
    expect(png.status()).toBe(200);
    expect(png.headers()["content-type"]).toContain("image/png");

    await page.goto(`/s/${token}`);
    await expect(page.getByRole("heading", { name: /opened the gate for .* animals/i })).toBeVisible();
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
