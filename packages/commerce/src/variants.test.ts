import { describe, expect, it } from "vitest";
import { sampleProducts } from "./fixtures/products.ts";
import type { Product } from "./types.ts";
import { variantForOptions } from "./variants.ts";

const suit = sampleProducts.find((p) => p.handle === "burgundy-velvet-straight-suit") as Product;

describe("variantForOptions", () => {
  it("matches every visible option", () => {
    const v = variantForOptions(
      suit,
      new Map([
        ["Size", "M"],
        ["Colour", "Burgundy"],
      ]),
    );
    expect(v?.title).toBe("M / Burgundy");
  });

  it("returns nothing when a visible option is missing or wrong", () => {
    expect(variantForOptions(suit, new Map([["Size", "M"]]))).toBeUndefined();
    expect(
      variantForOptions(
        suit,
        new Map([
          ["Size", "XXL"],
          ["Colour", "Burgundy"],
        ]),
      ),
    ).toBeUndefined();
  });

  it("matches products without variants (Shopify's hidden Default Title)", () => {
    const single: Product = {
      ...suit,
      options: [],
      variants: [
        {
          ...(suit.variants[0] as Product["variants"][number]),
          title: "Default Title",
          selectedOptions: [{ name: "Title", value: "Default Title" }],
        },
      ],
    };
    expect(variantForOptions(single, new Map())?.title).toBe("Default Title");
  });
});
