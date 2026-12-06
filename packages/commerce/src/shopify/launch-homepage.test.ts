import { describe, expect, it } from "vitest";
import type { Product } from "../types.ts";
import { buildLaunchHomepage, LAUNCH_COLLECTION } from "./launch-homepage.ts";

function build(products: Product[]) {
  const home = buildLaunchHomepage(products);
  if (!home) throw new Error("expected a homepage");
  return home;
}

const product = (n: number, withImage = true): Product => ({
  id: `gid://shopify/Product/${n}`,
  handle: `suit-${n}`,
  title: `Suit ${n}`,
  description: "",
  availableForSale: true,
  priceRange: {
    min: { amount: "2499.0", currencyCode: "INR" },
    max: { amount: "2499.0", currencyCode: "INR" },
  },
  compareAtPrice: null,
  images: withImage
    ? [{ url: `https://cdn.shopify.com/${n}.jpg`, altText: `Suit ${n}`, width: 3, height: 4 }]
    : [],
  options: [],
  variants: [],
  tags: ["new-arrival"],
  createdAt: "2026-12-06T00:00:00Z",
  attributes: {},
  isSample: false,
});

describe("buildLaunchHomepage", () => {
  it("returns null when there are no real product photos", () => {
    expect(buildLaunchHomepage([])).toBeNull();
    expect(buildLaunchHomepage([product(1, false)])).toBeNull();
  });

  it("builds a non-sample page from real photos only, with no sample sections", () => {
    const home = build([product(1), product(2, false), product(3), product(4)]);
    expect(home.isSample).toBe(false);
    expect(home.announcements).toEqual([]);
    expect(home.sections.map((s) => s.type)).toEqual(["hero", "productRail"]);

    const hero = home.sections[0];
    if (hero?.type !== "hero") throw new Error("hero first");
    expect(hero.image.url).toBe("https://cdn.shopify.com/1.jpg");
    expect(hero.gallery?.map((i) => i.url)).toEqual([
      "https://cdn.shopify.com/1.jpg",
      "https://cdn.shopify.com/3.jpg",
      "https://cdn.shopify.com/4.jpg",
    ]);
    expect(hero.primaryCta.href).toBe(`/collections/${LAUNCH_COLLECTION}`);
  });

  it("skips the gallery when fewer than three photos exist", () => {
    const hero = build([product(1), product(2)]).sections[0];
    expect(hero?.type === "hero" && hero.gallery).toEqual([]);
  });
});
