import { describe, expect, it } from "vitest";
import {
  filterParam,
  hrefClearFilters,
  hrefWithCursor,
  hrefWithout,
  hrefWithPrice,
  isPriceRange,
  isSelected,
  parseCatalogParams,
} from "./catalog-params";

describe("parseCatalogParams", () => {
  it("returns a clean state for no params", () => {
    expect(parseCatalogParams({})).toMatchObject({
      filters: [],
      sort: undefined,
      isRefined: false,
    });
  });

  it("parses options, attributes, availability, price and sort", () => {
    const state = parseCatalogParams({
      "opt.Size": ["M", "L"],
      "attr.fabric": "Velvet",
      available: "true",
      min: "1000",
      max: "5000",
      sort: "price-asc",
      after: "fx1",
    });
    expect(state.filters).toEqual([
      { variantOption: { name: "Size", value: "M" } },
      { variantOption: { name: "Size", value: "L" } },
      { attribute: { key: "fabric", value: "Velvet" } },
      { available: true },
      { price: { min: 1000, max: 5000 } },
    ]);
    expect(state.query).toMatchObject({ sort: "price-asc", after: "fx1" });
    expect(state.isRefined).toBe(true);
  });

  it("ignores invalid and abusive input", () => {
    const state = parseCatalogParams({
      sort: "cheapest",
      available: "maybe",
      min: "-5",
      max: "abc",
      "opt.": "x",
      "attr.fabric": ["", "x".repeat(500)],
      "opt.Size": Array.from({ length: 100 }, (_, i) => `v${i}`),
    });
    expect(state.sort).toBeUndefined();
    expect(state.filters).toHaveLength(20);
  });
});

describe("URL helpers", () => {
  const sp = { q: "silk", "attr.fabric": ["Velvet", "Silk"], sort: "newest", after: "fx3" };

  it("maps filter inputs to params", () => {
    expect(filterParam({ available: false })).toEqual(["available", "false"]);
    expect(filterParam({ variantOption: { name: "Size", value: "M" } })).toEqual(["opt.Size", "M"]);
    expect(filterParam({ price: { min: 1 } })).toBeNull();
  });

  it("removes one value and resets the page", () => {
    expect(hrefWithout("/search", sp, "attr.fabric", "Velvet")).toBe(
      "/search?q=silk&attr.fabric=Silk&sort=newest",
    );
  });

  it("sets a cursor and keeps filters", () => {
    expect(hrefWithCursor("/c", { sort: "newest", before: "fx1" }, { after: "fx9" })).toBe(
      "/c?sort=newest&after=fx9",
    );
  });

  it("clears filters but keeps the search term", () => {
    expect(hrefClearFilters("/search", sp)).toBe("/search?q=silk");
    expect(hrefClearFilters("/collections/all", { sort: "newest" })).toBe("/collections/all");
  });

  it("detects selected values", () => {
    expect(isSelected(sp, { attribute: { key: "fabric", value: "Silk" } })).toBe(true);
    expect(isSelected(sp, { attribute: { key: "fabric", value: "Cotton" } })).toBe(false);
  });
});

describe("price ranges", () => {
  it("sets a range, replacing the old one and dropping the page cursor", () => {
    expect(
      hrefWithPrice(
        "/c",
        { sort: "newest", min: "100", max: "900", after: "x" },
        { min: 2500, max: 3499 },
      ),
    ).toBe("/c?sort=newest&min=2500&max=3499");
    expect(hrefWithPrice("/c", { min: "2500" }, {})).toBe("/c");
  });

  it("matches only the exact range", () => {
    expect(isPriceRange({ max: "2499" }, { max: 2499 })).toBe(true);
    expect(isPriceRange({ min: "0", max: "2499" }, { max: 2499 })).toBe(false);
  });
});
