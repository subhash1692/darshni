import { expect, test } from "@playwright/test";
import { expectNoA11yViolations } from "./helpers";

test.describe("policies and content pages", () => {
  test("a policy renders, labelled as sample, and is accessible", async ({ page }) => {
    await page.goto("/policies/refund-policy");
    await expect(
      page.getByRole("heading", { level: 1, name: "Returns & Exchanges" }),
    ).toBeVisible();
    await expect(page.getByText("Sample text", { exact: true })).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("a content page renders", async ({ page }) => {
    await page.goto("/pages/our-story");
    await expect(page.getByRole("heading", { level: 1, name: "Our Story" })).toBeVisible();
  });

  test("unknown policies and pages are a 404", async ({ page }) => {
    expect((await page.goto("/policies/cookie-policy"))?.status()).toBe(404);
    expect((await page.goto("/pages/nope"))?.status()).toBe(404);
  });

  test("every footer link opens a real page", async ({ page, request, isMobile }) => {
    test.skip(isMobile, "one viewport is enough");
    await page.goto("/");
    const hrefs = await page
      .locator("footer a")
      .evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    const internal = [...new Set(hrefs.filter((h) => h.startsWith("/")))];
    expect(internal.length).toBeGreaterThan(5);
    for (const href of internal) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  });
});
