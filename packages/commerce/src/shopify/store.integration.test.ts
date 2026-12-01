/**
 * Runs our Storefront queries against the real DARSHNI store with its own token and scopes.
 * mock.shop allows fields a real headless token may not (e.g. inventory), so this catches
 * permission gaps. Skipped unless SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_PRIVATE_TOKEN
 * are set (local only; never in CI).
 */
import { describe, expect, it } from "vitest";
import { createShopifyProvider } from "./provider.ts";

const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const enabled = Boolean(storeDomain && privateToken && storeDomain !== "mock.shop");

describe.skipIf(!enabled)("Shopify provider against the real store", () => {
  const shop = createShopifyProvider({
    storeDomain: storeDomain ?? "",
    apiVersion: "2026-10",
    privateToken,
  });

  it("runs every catalogue query without permission errors", async () => {
    const products = await shop.getCollectionProducts("all", { limit: 5 });
    await shop.getCollections();
    await shop.getMenu("main");
    await shop.searchProducts("suit");
    await shop.getPolicy("privacy-policy");
    await shop.getPage("contact");
    await shop.getPolicy("privacy-policy");
    await shop.getPage("contact");
    if (products[0]) {
      await shop.getProduct(products[0].handle);
      await shop.getProductRecommendations(products[0].handle);
      await shop.getProductsByHandles([products[0].handle]);
    }
    expect(true).toBe(true);
  });

  it("runs the cart query without permission errors", async () => {
    // A well-formed but unknown cart id: GraphQL still validates every field and scope.
    expect(await shop.cart.get("gid://shopify/Cart/unknown?key=unknown")).toBeNull();
  });
});
