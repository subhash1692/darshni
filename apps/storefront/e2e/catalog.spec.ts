import { expect, test } from "@playwright/test";
import { expectNoA11yViolations, expectNoHorizontalOverflow, openFilters } from "./helpers";

test.describe("collection page", () => {
  test("renders, is accessible and has no overflow", async ({ page }) => {
    await page.goto("/collections/all");
    await expect(page.getByRole("heading", { level: 1, name: "All Products" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await expect(page.locator("main article")).toHaveCount(12);
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test("filters apply on change and can be removed", async ({ page, isMobile }) => {
    await page.goto("/collections/all");
    await openFilters(page, isMobile);
    await page.getByRole("checkbox", { name: /^Velvet/ }).check();
    await expect(page).toHaveURL(/attr\.fabric=Velvet/);
    await expect(page.locator("main article")).toHaveCount(2);
    await expect(page.getByRole("checkbox", { name: /^Velvet/ })).toBeChecked();

    await page.getByRole("link", { name: /Velvet.*remove filter/ }).click();
    await expect(page).not.toHaveURL(/attr\.fabric/);
    await expect(page.locator("main article")).toHaveCount(12);
    await openFilters(page, isMobile);
    await expect(page.getByRole("checkbox", { name: /^Velvet/ })).not.toBeChecked();
  });

  test("price range filter and clear all", async ({ page, isMobile }) => {
    await page.goto("/collections/all");
    await openFilters(page, isMobile);
    await page.getByLabel("To (₹)").fill("3000");
    await page.getByLabel("To (₹)").press("Enter");
    await expect(page).toHaveURL(/max=3000/);
    await expect(page).not.toHaveURL(/min=/);
    // Fixture products priced at or below ₹3,000.
    await expect(page.locator("main article")).toHaveCount(3);
    await page.getByRole("link", { name: "Clear all" }).click();
    await expect(page).toHaveURL(/\/collections\/all$/);
  });

  test("sorts by price", async ({ page }) => {
    await page.goto("/collections/all");
    await page.getByLabel("Sort").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.locator("main article").first()).toContainText("₹2,490");
  });

  test("paginates with next and previous", async ({ page }) => {
    await page.goto("/collections/all");
    await page.getByRole("link", { name: "Next" }).click();
    await expect(page).toHaveURL(/after=/);
    await expect(page.locator("main article")).toHaveCount(4);
    await page.getByRole("link", { name: "Previous" }).click();
    await expect(page.locator("main article")).toHaveCount(12);
  });

  test("shows an empty state when nothing matches", async ({ page }) => {
    await page.goto("/collections/lehengas?attr.fabric=Cotton");
    await expect(page.getByText("No products match")).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/collections\/lehengas$/);
  });

  test("refined URLs are noindex with a clean canonical", async ({ page }) => {
    await page.goto("/collections/all?sort=newest");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/collections\/all$/,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("unknown collection is a 404", async ({ page }) => {
    const res = await page.goto("/collections/does-not-exist");
    expect(res?.status()).toBe(404);
  });
});

test.describe("search", () => {
  test("finds products and is accessible", async ({ page }) => {
    await page.goto("/search");
    await page.getByLabel("Search products").fill("lehenga");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/q=lehenga/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("lehenga");
    await expect(page.getByText(/\d+ results/)).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test("keeps the search term when filtering", async ({ page, isMobile }) => {
    await page.goto("/search?q=lehenga");
    await openFilters(page, isMobile);
    await page.getByRole("checkbox", { name: /^In stock/ }).check();
    await expect(page).toHaveURL(/q=lehenga/);
    await expect(page).toHaveURL(/available=true/);
  });

  test("shows a helpful message for no results", async ({ page }) => {
    await page.goto("/search?q=tuxedo");
    await expect(page.getByText("No products match")).toBeVisible();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("filters still work through the form", async ({ page }) => {
    await page.goto("/collections/all");
    await page.getByRole("checkbox", { name: /^Velvet/ }).check();
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page).toHaveURL(/attr\.fabric=Velvet/);
    await expect(page.locator("main article")).toHaveCount(2);
  });
});
