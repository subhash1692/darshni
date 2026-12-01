import { expect, test, type Page } from "@playwright/test";
import { expectNoA11yViolations } from "./helpers";

const PDP = "/products/burgundy-velvet-straight-suit";

async function addToBag(page: Page, path = PDP) {
  await page.goto(path);
  await page.getByRole("button", { name: "Add to bag" }).first().click();
  const drawer = page.getByRole("dialog", { name: /Your bag/ });
  await expect(drawer).toBeVisible();
  return drawer;
}

test.describe("bag", () => {
  test("add from the product page opens the bag and updates the count", async ({ page }) => {
    const drawer = await addToBag(page);
    await expect(drawer.getByRole("link", { name: "Burgundy Velvet Straight Suit" })).toBeVisible();
    await expect(drawer.getByText("Size: XS · Colour: Burgundy")).toBeVisible();
    await expectNoA11yViolations(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("link", { name: "Shopping bag, 1 item" })).toBeVisible();
  });

  test("quantity changes, totals come from the cart, and lines can be removed", async ({
    page,
  }) => {
    const drawer = await addToBag(page);
    await drawer.getByRole("button", { name: /Increase quantity/ }).click();
    await expect(drawer.getByText("Quantity 2")).toBeVisible();
    await expect(drawer.getByText("₹17,980").first()).toBeVisible();
    await drawer.getByRole("button", { name: /Remove/ }).click();
    await expect(drawer.getByText("Your bag is empty")).toBeVisible();
  });

  test("warns when more is requested than is in stock", async ({ page }) => {
    await page.goto(PDP);
    await page.getByRole("spinbutton", { name: "Quantity" }).fill("9");
    await page.getByRole("button", { name: "Add to bag" }).first().click();
    const drawer = page.getByRole("dialog", { name: /Your bag/ });
    await expect(drawer.getByText(/Only 5 of this item are available/)).toBeVisible();
    await expect(drawer.getByText("Quantity 5")).toBeVisible();
  });

  test("applies valid and flags invalid discount codes", async ({ page }) => {
    const drawer = await addToBag(page);
    await drawer.getByLabel("Discount code").fill("sample10");
    await drawer.getByRole("button", { name: "Apply" }).click();
    await expect(drawer.getByRole("button", { name: /SAMPLE10/ })).toBeVisible();
    await expect(drawer.getByText("Total after discounts")).toBeVisible();
    await drawer.getByLabel("Discount code").fill("NOPE");
    await drawer.getByRole("button", { name: "Apply" }).click();
    await expect(drawer.getByRole("button", { name: /NOPE \(not applicable\)/ })).toBeVisible();
  });

  test("checkout re-reads the bag and redirects", async ({ page }) => {
    const drawer = await addToBag(page);
    await drawer.getByRole("button", { name: "Checkout" }).click();
    await expect(page).toHaveURL(/\/checkout\/sample$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Checkout isn't available");
  });

  test("buy now goes straight to checkout", async ({ page }) => {
    await page.goto(PDP);
    await page.getByRole("button", { name: "Buy now" }).click();
    await expect(page).toHaveURL(/\/checkout\/sample$/);
  });

  test("the bag survives a reload and the cart page edits it", async ({ page }) => {
    await addToBag(page);
    await page.goto("/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Your bag" })).toBeVisible();
    await expectNoA11yViolations(page);
    await page.getByLabel("Qty").selectOption("3");
    await page.getByRole("button", { name: /Update/ }).click();
    await expect(page.getByLabel("Qty")).toHaveValue("3");
    await expect(page.getByRole("link", { name: "Shopping bag, 3 items" })).toBeVisible();
    await page.getByRole("button", { name: /Remove/ }).click();
    await expect(page.getByRole("main").getByText("Your bag is empty")).toBeVisible();
  });

  test("the bag page runs under a strict nonce CSP with no violations", async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (m) => {
      if (/Content Security Policy|CSP/i.test(m.text())) violations.push(m.text());
    });
    await addToBag(page);
    const res = await page.goto("/cart");
    const csp = res?.headers()["content-security-policy"] ?? "";
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    // Interactivity proves the nonce reached every script.
    await page.getByLabel("Qty").selectOption("2");
    await page.getByRole("button", { name: /Update/ }).click();
    await expect(page.getByLabel("Qty")).toHaveValue("2");
    await page.getByRole("link", { name: /Shopping bag/ }).click();
    await expect(page.getByRole("dialog", { name: /Your bag/ })).toBeVisible();
    expect(violations).toEqual([]);
  });

  test("sold-out sizes can't be added", async ({ page }) => {
    await page.goto("/products/charcoal-velvet-lehenga");
    await expect(page.getByRole("button", { name: "Sold out" }).first()).toBeDisabled();
  });
});

test.describe("bag without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("add, update and check out through plain forms", async ({ page }) => {
    await page.goto(PDP);
    await page.locator("label", { hasText: /^M$/ }).click();
    await page.getByRole("button", { name: "Add to bag" }).first().click();
    await expect(page.getByText("Added to your bag.")).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByText("Size: M · Colour: Burgundy")).toBeVisible();
    await page.getByLabel("Qty").selectOption("2");
    await page.getByRole("button", { name: /Update/ }).click();
    await expect(page.getByLabel("Qty")).toHaveValue("2");
    await page.getByRole("button", { name: "Checkout" }).click();
    await expect(page).toHaveURL(/\/checkout\/sample$/);
  });
});
