import { describe, expect, it } from "vitest";
import { fixtureProvider } from "./fixture-provider.ts";
import { getCommerceProvider } from "./get-provider.ts";
import { formatMoney, isOnSale } from "./money.ts";
import type { HomepageSection } from "./types.ts";

const inr = (amount: string) => ({ amount, currencyCode: "INR" as const });

describe("formatMoney", () => {
  it("uses Indian digit grouping and the rupee symbol", () => {
    expect(formatMoney(inr("123456.0"))).toBe("₹1,23,456");
  });

  it("keeps paise when present", () => {
    expect(formatMoney(inr("499.5"))).toBe("₹499.50");
  });

  it("rejects invalid amounts", () => {
    expect(() => formatMoney(inr("abc"))).toThrow();
  });
});

describe("isOnSale", () => {
  it("is true only when compare-at is higher", () => {
    expect(isOnSale(inr("100.0"), inr("120.0"))).toBe(true);
    expect(isOnSale(inr("100.0"), inr("100.0"))).toBe(false);
    expect(isOnSale(inr("100.0"), null)).toBe(false);
  });
});

describe("getCommerceProvider", () => {
  it("returns the fixture provider", () => {
    expect(getCommerceProvider("fixture").name).toBe("fixture");
  });

  it("requires configuration for shopify", () => {
    expect(() => getCommerceProvider("shopify")).toThrow(/store domain/);
    expect(
      getCommerceProvider("shopify", { storeDomain: "mock.shop", apiVersion: "2026-10" }).name,
    ).toBe("shopify");
  });
});

describe("fixtureProvider", () => {
  it("marks all sample data as sample", async () => {
    const products = await fixtureProvider.getCollectionProducts("all");
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((p) => p.isSample)).toBe(true);
    expect((await fixtureProvider.getHomepage()).isSample).toBe(true);
  });

  it("has unique product handles and variant ids", async () => {
    const products = await fixtureProvider.getCollectionProducts("all");
    const handles = products.map((p) => p.handle);
    const variantIds = products.flatMap((p) => p.variants.map((v) => v.id));
    expect(new Set(handles).size).toBe(handles.length);
    expect(new Set(variantIds).size).toBe(variantIds.length);
  });

  it("derives product availability from its variants", async () => {
    const products = await fixtureProvider.getCollectionProducts("all");
    for (const p of products) {
      expect(p.availableForSale).toBe(p.variants.some((v) => v.availableForSale));
    }
  });

  it("filters collections by tag and respects the limit", async () => {
    const lehengas = await fixtureProvider.getCollectionProducts("lehengas");
    expect(lehengas.length).toBeGreaterThan(0);
    expect(lehengas.every((p) => p.tags.includes("lehenga"))).toBe(true);
    expect(await fixtureProvider.getCollectionProducts("bestsellers", { limit: 2 })).toHaveLength(
      2,
    );
  });

  it("returns empty or null for unknown handles", async () => {
    expect(await fixtureProvider.getCollectionProducts("nope")).toEqual([]);
    expect(await fixtureProvider.getProduct("nope")).toBeNull();
    expect(await fixtureProvider.getCollection("nope")).toBeNull();
    expect(await fixtureProvider.getMenu("nope")).toBeNull();
  });

  it("every homepage reference resolves to real fixture data", async () => {
    const { sections } = await fixtureProvider.getHomepage();
    const handles = sections.flatMap((s: HomepageSection) =>
      s.type === "productRail"
        ? [s.collectionHandle]
        : s.type === "collections"
          ? s.collectionHandles
          : [],
    );
    for (const h of handles) {
      expect(await fixtureProvider.getCollection(h), h).not.toBeNull();
    }
  });

  it("never ships unverified testimonials", async () => {
    const { sections } = await fixtureProvider.getHomepage();
    for (const s of sections) {
      if (s.type === "testimonials") expect(s.items.every((t) => t.verified)).toBe(true);
    }
  });
});

describe("fixture content", () => {
  it("serves all four sample policies and the footer pages, labelled as sample", async () => {
    for (const h of [
      "privacy-policy",
      "refund-policy",
      "shipping-policy",
      "terms-of-service",
    ] as const) {
      const policy = await fixtureProvider.getPolicy(h);
      expect(policy?.isSample).toBe(true);
      expect(policy?.body).toContain("Sample");
    }
    for (const h of ["our-story", "contact", "size-guide", "help"]) {
      expect((await fixtureProvider.getPage(h))?.isSample).toBe(true);
    }
    expect(await fixtureProvider.getPage("nope")).toBeNull();
  });
});
