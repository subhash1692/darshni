import { describe, expect, it } from "vitest";
import { fixtureProvider as p } from "./fixture-provider.ts";
import { applyFilters, paginate } from "./fixtures/catalog.ts";
import { sampleProducts } from "./fixtures/products.ts";
import { isSortKey } from "./sort.ts";
import type { Filter, ProductConnection } from "./types.ts";

const amount = (c: ProductConnection) => c.products.map((x) => Number(x.priceRange.min.amount));
const filter = (c: ProductConnection, id: string): Filter | undefined =>
  c.filters.find((f) => f.id === id);

async function page(handle: string, query = {}) {
  const result = await p.getCollectionPage(handle, query);
  if (!result) throw new Error(`no collection ${handle}`);
  return result;
}

describe("getCollectionPage", () => {
  it("returns null for unknown collections", async () => {
    expect(await p.getCollectionPage("nope")).toBeNull();
  });

  it("paginates 12 per page with cursors in both directions", async () => {
    const first = await page("all");
    expect(first.products).toHaveLength(12);
    expect(first.pageInfo).toMatchObject({ hasNextPage: true, hasPreviousPage: false });
    expect(first.totalCount).toBeNull();

    const second = await page("all", { after: first.pageInfo.endCursor ?? undefined });
    expect(second.products).toHaveLength(sampleProducts.length - 12);
    expect(second.pageInfo).toMatchObject({ hasNextPage: false, hasPreviousPage: true });

    const back = await page("all", { before: second.pageInfo.startCursor ?? undefined });
    expect(back.products.map((x) => x.id)).toEqual(first.products.map((x) => x.id));
  });

  it("ignores malformed cursors", async () => {
    expect((await page("all", { after: "garbage" })).pageInfo.hasPreviousPage).toBe(false);
  });

  it("sorts by price both ways", async () => {
    const asc = amount(await page("all", { sort: "price-asc", first: 48 }));
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = amount(await page("all", { sort: "price-desc", first: 48 }));
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it("sorts newest first", async () => {
    const dates = (await page("all", { sort: "newest", first: 48 })).products.map(
      (x) => x.createdAt,
    );
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("ORs values within a group and ANDs across groups", async () => {
    const either = await page("all", {
      first: 48,
      filters: [
        { attribute: { key: "fabric", value: "Velvet" } },
        { attribute: { key: "fabric", value: "Organza" } },
      ],
    });
    expect(
      either.products.every((x) => ["Velvet", "Organza"].includes(x.attributes.fabric ?? "")),
    ).toBe(true);
    expect(either.products.length).toBeGreaterThan(2);

    const both = await page("all", {
      first: 48,
      filters: [
        { attribute: { key: "fabric", value: "Velvet" } },
        { attribute: { key: "occasion", value: "Wedding" } },
      ],
    });
    expect(both.products.map((x) => x.handle)).toEqual(["charcoal-velvet-lehenga"]);
  });

  it("filters by availability, price range and variant option", async () => {
    const inStock = await page("all", { first: 48, filters: [{ available: true }] });
    expect(inStock.products.every((x) => x.availableForSale)).toBe(true);

    const cheap = await page("all", { first: 48, filters: [{ price: { max: 3000 } }] });
    expect(amount(cheap).every((a) => a <= 3000)).toBe(true);

    const free = await page("all", {
      first: 48,
      filters: [{ variantOption: { name: "Size", value: "Free size" } }],
    });
    expect(free.products.every((x) => x.attributes.stitching === "Unstitched")).toBe(true);
  });

  it("returns facet counts that exclude the facet's own selection", async () => {
    const result = await page("all", {
      filters: [{ attribute: { key: "fabric", value: "Velvet" } }],
    });
    const fabric = filter(result, "filter.attribute.fabric");
    // Other fabrics still offered, so customers can widen the selection.
    expect(fabric?.values.length).toBeGreaterThan(1);
    const velvet = fabric?.values.find((v) => v.label === "Velvet");
    expect(velvet?.count).toBe(2);
    // Other groups are narrowed by the fabric selection.
    const occasion = filter(result, "filter.attribute.occasion");
    expect(occasion?.values.map((v) => v.label).sort()).toEqual(["Party", "Wedding"]);
  });

  it("orders size values naturally and exposes price bounds", async () => {
    const result = await page("all");
    expect(filter(result, "filter.option.size")?.values.map((v) => v.label)).toEqual([
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "Free size",
    ]);
    const priceInput = filter(result, "filter.price")?.values[0]?.input;
    expect(priceInput).toEqual({ price: { min: 2490, max: 24990 } });
  });
});

describe("searchProducts", () => {
  it("matches title, tags and attributes, with a total count", async () => {
    const result = await p.searchProducts("velvet lehenga");
    expect(result.products.map((x) => x.handle)).toEqual(["charcoal-velvet-lehenga"]);
    expect(result.totalCount).toBe(1);
  });

  it("handles plurals and ranks title matches first", async () => {
    const result = await p.searchProducts("lehengas", { first: 48 });
    expect(result.products.length).toBeGreaterThan(2);
    expect(result.products[0]?.title.toLowerCase()).toContain("lehenga");
  });

  it("returns nothing for an empty or unmatched term", async () => {
    expect((await p.searchProducts("   ")).products).toEqual([]);
    expect((await p.searchProducts("tuxedo")).totalCount).toBe(0);
  });
});

describe("product lookups", () => {
  it("keeps handle order and skips unknown handles", async () => {
    const result = await p.getProductsByHandles([
      "rose-organza-sharara-set",
      "nope",
      "blush-tissue-lehenga",
    ]);
    expect(result.map((x) => x.handle)).toEqual([
      "rose-organza-sharara-set",
      "blush-tissue-lehenga",
    ]);
  });

  it("recommends related products, never the product itself", async () => {
    const recs = await p.getProductRecommendations("blush-tissue-lehenga");
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.length).toBeLessThanOrEqual(4);
    expect(recs.some((x) => x.handle === "blush-tissue-lehenga")).toBe(false);
    expect(await p.getProductRecommendations("nope")).toEqual([]);
  });

  it("gives every variant a unique SKU and both options", () => {
    const skus = sampleProducts.flatMap((x) => x.variants.map((v) => v.sku));
    expect(new Set(skus).size).toBe(skus.length);
    for (const x of sampleProducts)
      expect(x.options.map((o) => o.name)).toEqual(["Size", "Colour"]);
  });
});

describe("helpers", () => {
  it("applyFilters with no filters returns everything", () => {
    expect(applyFilters(sampleProducts, [])).toHaveLength(sampleProducts.length);
  });

  it("paginate clamps page size", () => {
    expect(paginate(sampleProducts, { first: 0 }).products).toHaveLength(1);
    expect(paginate(sampleProducts, { first: 1000 }).products).toHaveLength(sampleProducts.length);
  });

  it("isSortKey validates", () => {
    expect(isSortKey("price-asc")).toBe(true);
    expect(isSortKey("cheapest")).toBe(false);
  });
});
