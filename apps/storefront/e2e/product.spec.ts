import { expect, test } from "@playwright/test";
import { expectNoA11yViolations, expectNoHorizontalOverflow } from "./helpers";

const PDP = "/products/charcoal-georgette-palazzo-suit";

test.describe("product page", () => {
  test("renders product details, is accessible and has no overflow", async ({ page }) => {
    await page.goto(PDP);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Charcoal Georgette Palazzo Suit",
    );
    await expect(page.getByText("Sample product", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to bag" }).first()).toBeDisabled();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test("size selection updates stock and the URL", async ({ page }) => {
    await page.goto(PDP);
    await expect(page.getByText("In stock", { exact: true })).toBeVisible();
    await page.locator("label", { hasText: "XS" }).click();
    await expect(page.getByText("Sold out in this size")).toBeVisible();
    await expect(page).toHaveURL(/variant=sample-variant-charcoal-georgette-palazzo-suit-xs/);
  });

  test("opens the size guide and image zoom", async ({ page }) => {
    await page.goto(PDP);
    await page.getByRole("button", { name: "Size guide" }).click();
    await expect(page.getByRole("dialog", { name: "Size guide" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Zoom image 1 of 2" }).click();
    const viewer = page.getByRole("dialog", { name: /image viewer/ });
    await expect(viewer).toBeVisible();
    await viewer.getByRole("button", { name: "Zoom in" }).click();
    await expect(viewer.getByRole("button", { name: "Zoom out" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await viewer.getByRole("button", { name: "Next image" }).click();
    await expect(viewer.getByText("Image 2 of 2")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
  });

  test("emits product structured data without invented ratings", async ({ page }) => {
    await page.goto(PDP);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const product = blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "Product");
    expect(product.offers[0]).toMatchObject({
      priceCurrency: "INR",
      availability: "https://schema.org/OutOfStock",
    });
    expect(product.aggregateRating).toBeUndefined();
  });

  test("shows the sticky purchase bar on mobile after scrolling", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto(PDP);
    const bar = page.locator("div.fixed.bottom-0");
    await expect(bar).toHaveAttribute("aria-hidden", "true");
    await page.getByRole("heading", { name: "You may also like" }).scrollIntoViewIfNeeded();
    await expect(bar).not.toHaveAttribute("aria-hidden", "true");
  });

  test("unknown product is a 404", async ({ page }) => {
    const res = await page.goto("/products/does-not-exist");
    expect(res?.status()).toBe(404);
  });
});

test.describe("wishlist and recently viewed", () => {
  test("saving a product shows it on the wishlist page", async ({ page }) => {
    await page.goto("/wishlist");
    await expect(page.getByText("Your wishlist is empty")).toBeVisible();

    await page.goto(PDP);
    await page.getByRole("button", { name: "Save to wishlist" }).click();
    await expect(page.getByRole("button", { name: "Saved" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.goto("/wishlist");
    await expect(
      page.getByRole("heading", { name: "Charcoal Georgette Palazzo Suit" }),
    ).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("recently viewed lists earlier products", async ({ page }) => {
    await page.goto("/products/rose-organza-sharara-set");
    // The visit is recorded once the page is interactive.
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("darshni.recently-viewed")))
      .toContain("rose-organza-sharara-set");
    await page.goto(PDP);
    const section = page.getByRole("region", { name: "Recently viewed" });
    await expect(section.getByRole("heading", { name: "Rose Organza Sharara Set" })).toBeVisible();
  });
});
