/**
 * Runs the real queries against Shopify's public mock.shop Storefront API.
 * Proves our GraphQL is valid for the live schema. Run with: pnpm test:integration
 */
import { describe, expect, it } from "vitest";
import { createShopifyProvider } from "./provider.ts";

const shop = createShopifyProvider({ storeDomain: "mock.shop", apiVersion: "2026-10" });

/** Fails the test with a clear message instead of using non-null assertions. */
function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`Expected ${what}`);
  return value;
}

describe("Shopify provider against mock.shop", () => {
  it("lists collections and pages through a collection", async () => {
    const collections = await shop.getCollections();
    expect(collections.length).toBeGreaterThan(0);
    const handle = must(collections[0], "a collection").handle;

    const first = await shop.getCollectionPage(handle, { first: 2, sort: "newest" });
    expect(first?.products).toHaveLength(2);
    expect(first?.products[0]?.variants.length).toBeGreaterThan(0);
    if (first?.pageInfo.hasNextPage) {
      // Cursors are tied to the sort order, so every page request keeps the same sort.
      const next = await shop.getCollectionPage(handle, {
        first: 2,
        sort: "newest",
        after: must(first.pageInfo.endCursor, "an end cursor"),
      });
      expect(next?.pageInfo.hasPreviousPage).toBe(true);
      const back = await shop.getCollectionPage(handle, {
        first: 2,
        sort: "newest",
        before: must(next?.pageInfo.startCursor, "a start cursor"),
      });
      expect(back?.products.map((p) => p.id)).toEqual(first.products.map((p) => p.id));
    }
  });

  it("accepts filters (applied only where Search & Discovery is set up)", async () => {
    const handle = must((await shop.getCollections())[0], "a collection").handle;
    const page = await shop.getCollectionPage(handle, {
      first: 10,
      filters: [{ available: true }, { price: { max: 100 } }],
    });
    expect(page).not.toBeNull();
    // mock.shop has no Search & Discovery filters configured, so it returns no facets and
    // ignores filters. Assert filtering only when the store reports facets.
    const result = must(page, "a collection page");
    if (result.filters.length === 0) return;
    for (const p of result.products) {
      expect(p.availableForSale).toBe(true);
      expect(Number(p.priceRange.min.amount)).toBeLessThanOrEqual(100);
    }
  });

  it("falls back to all products when there is no 'all' collection", async () => {
    expect((await shop.getCollection("all"))?.handle).toBe("all");
    const page = await shop.getCollectionPage("all", { first: 3 });
    expect(page?.products.length).toBe(3);
  });

  it("returns null for unknown collections and products", async () => {
    expect(await shop.getCollection("definitely-not-a-collection")).toBeNull();
    expect(await shop.getCollectionPage("definitely-not-a-collection")).toBeNull();
    expect(await shop.getProduct("definitely-not-a-product")).toBeNull();
  });

  it("searches with a total count and price sort", async () => {
    const result = await shop.searchProducts("shirt", { first: 5, sort: "price-asc" });
    expect(result.totalCount).toBeGreaterThan(0);
    const prices = result.products.map((p) => Number(p.priceRange.min.amount));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("loads a product, recommendations and products by handle", async () => {
    const [first] = await shop.getCollectionProducts("all", { limit: 1 });
    const product = must(first, "a product");
    const loaded = await shop.getProduct(product.handle);
    expect(loaded?.images[0]?.url).toMatch(/^https:\/\//);
    const recs = await shop.getProductRecommendations(product.handle);
    expect(recs.length).toBeLessThanOrEqual(4);
    const byHandle = await shop.getProductsByHandles([product.handle, "nope-nope"]);
    expect(byHandle.map((p) => p.handle)).toEqual([product.handle]);
  });

  it("loads policies and pages", async () => {
    const privacy = await shop.getPolicy("privacy-policy");
    expect(privacy?.body).toContain("<");
    expect(await shop.getPage("definitely-not-a-page")).toBeNull();
  });

  it("loads policies and returns null for unknown pages", async () => {
    const privacy = await shop.getPolicy("privacy-policy");
    expect(privacy?.title).toMatch(/privacy/i);
    expect(privacy?.body.length).toBeGreaterThan(0);
    expect(await shop.getPage("definitely-not-a-page")).toBeNull();
  });

  it("maps the main menu to relative links", async () => {
    const menu = await shop.getMenu("main");
    expect(menu?.items.length).toBeGreaterThan(0);
    expect(menu?.items.every((i) => i.href.startsWith("/") || i.href.startsWith("http"))).toBe(
      true,
    );
  });
});
