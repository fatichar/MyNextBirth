import { test, expect } from "@playwright/test";

/**
 * End-to-end smoke test for the complete public journey.
 * Requires a running app with database migrated and seeded.
 * Skip automatically if health check fails (no DB in CI without services).
 */

test.describe("complete journey", () => {
  test.beforeEach(async ({ page }) => {
    const health = await page.request.get("/api/health").catch(() => null);
    if (!health || health.status() === 503) {
      test.skip(true, "Database not available — skip e2e");
    }
  });

  test("user can complete Existing Earth path with lifestyle quiz", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Your next life is about to begin/i })
    ).toBeVisible();

    await page
      .getByRole("button", { name: /I am ready|Start from the beginning/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /Where will you be born/i })
    ).toBeVisible({ timeout: 15000 });

    await page
      .getByRole("button", { name: /Existing Earth/i })
      .first()
      .click();

    await expect(
      page.getByRole("heading", { name: /A few questions about everyday life/i })
    ).toBeVisible({ timeout: 15000 });

    // Diet — multi select
    await page.getByRole("button", { name: /^Dairy/i }).click();
    await page.getByRole("button", { name: /^Chicken$/i }).click();
    await page.getByRole("button", { name: /^Next$/i }).click();

    // Materials
    await page.getByRole("button", { name: /^Leather/i }).click();
    await page.getByRole("button", { name: /^Next$/i }).click();

    // Entertainment
    await page.getByRole("button", { name: /Zoos or wildlife parks/i }).click();
    await page.getByRole("button", { name: /^Next$/i }).click();

    // Animal testing products
    await page
      .getByRole("button", { name: /Cosmetics or personal care/i })
      .click();
    await page.getByRole("button", { name: /^Next$/i }).click();

    // Companions
    await page.getByRole("button", { name: /^None of these$/i }).click();
    await page.getByRole("button", { name: /^Continue$/i }).click();

    await expect(page.getByText(/One more condition/i)).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole("button", { name: /Assign my next life/i }).click();
    await expect(page.getByText(/Your assigned life/i)).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole("button", { name: /Enter this life/i }).click();

    await expect(page.getByText(/A life you may receive/i)).toBeVisible();
    await page.getByRole("button", { name: /Continue to reflection/i }).click();

    await expect(
      page.getByRole("heading", {
        name: /Before choosing, did you imagine/i,
      })
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Vegan Earth/i })
      .first()
      .click();

    await expect(page.getByText(/What you chose/i)).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText(/What others have chosen/i)).toBeVisible();
  });
});
