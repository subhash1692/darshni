import { expect, test } from "@playwright/test";
import { expectNoA11yViolations } from "./helpers";

// The e2e suite runs on sample data, where Shopify customer accounts aren't connected.
test.describe("account (accounts not configured)", () => {
  test("explains that sign-in isn't available, and is not indexable", async ({ page }) => {
    await page.goto("/account");
    await expect(page.getByRole("heading", { level: 1, name: "Your account" })).toBeVisible();
    await expect(page.getByText(/Sign-in isn't available in this preview/)).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expectNoA11yViolations(page);
  });

  test("login and protected pages fall back to the account page", async ({ page }) => {
    await page.goto("/account/login");
    await expect(page).toHaveURL(/\/account$/);
    await page.goto("/account/orders/123");
    await expect(page).toHaveURL(/\/account$/);
    await page.goto("/account/addresses");
    await expect(page).toHaveURL(/\/account$/);
  });

  test("sign-out rejects cross-site requests", async ({ request }) => {
    const res = await request.post("/account/logout", {
      headers: { Origin: "https://evil.example" },
      maxRedirects: 0,
    });
    expect(res.status()).toBe(403);
    const same = await request.post("/account/logout", {
      headers: { Origin: "http://localhost:3000" },
      maxRedirects: 0,
    });
    expect(same.status()).toBe(303);
  });

  test("the dev-only schema check is not exposed in production builds", async ({ request }) => {
    expect((await request.get("/account/dev/check")).status()).toBe(404);
  });
});
