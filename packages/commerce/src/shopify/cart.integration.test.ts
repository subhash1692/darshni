/** Cart lifecycle against Shopify's public mock.shop. Run with: pnpm test:integration */
import { describe, expect, it } from "vitest";
import { createShopifyProvider } from "./provider.ts";

const shop = createShopifyProvider({ storeDomain: "mock.shop", apiVersion: "2026-10" });

describe("Shopify cart against mock.shop", () => {
  it("creates, updates, discounts and empties a cart", async () => {
    const products = await shop.getCollectionProducts("all", { limit: 10 });
    const variant = products.flatMap((p) => p.variants).find((v) => v.availableForSale);
    if (!variant) throw new Error("Expected an available variant on mock.shop");

    const created = await shop.cart.create([{ variantId: variant.id, quantity: 1 }]);
    const cart = created.cart;
    if (!cart) throw new Error(`Cart not created: ${JSON.stringify(created.notices)}`);
    expect(cart.totalQuantity).toBe(1);
    expect(cart.checkoutUrl).toMatch(/^https:\/\//);
    expect(cart.lines[0]?.unitPrice.amount).toBe(variant.price.amount);

    const line = cart.lines[0];
    if (!line) throw new Error("Expected a cart line");
    const updated = await shop.cart.updateLines(cart.id, [{ id: line.id, quantity: 2 }]);
    expect(updated.cart?.totalQuantity).toBe(2);
    expect(Number(updated.cart?.cost.subtotal.amount)).toBeCloseTo(
      Number(variant.price.amount) * 2,
    );

    const discounted = await shop.cart.updateDiscountCodes(cart.id, ["NOT-A-REAL-CODE"]);
    expect(discounted.cart?.discountCodes).toEqual([
      { code: "NOT-A-REAL-CODE", applicable: false },
    ]);

    const fetched = await shop.cart.get(cart.id);
    expect(fetched?.id).toBe(cart.id);

    const removed = await shop.cart.removeLines(cart.id, [line.id]);
    expect(removed.cart?.totalQuantity).toBe(0);
  });

  // mock.shop accepts unknown variants (it's a mock); real stores return a userError.
  // That response shape is covered by unit tests in cart.test.ts.

  it("returns null for an unknown cart", async () => {
    expect(await shop.cart.get("gid://shopify/Cart/does-not-exist?key=nope")).toBeNull();
  });
});
