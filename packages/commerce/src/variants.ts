import type { Product, ProductVariant } from "./types.ts";

/**
 * Finds the variant for the options a shopper chose. Options the shopper never sees
 * (Shopify's "Title: Default Title" on products without variants) always match.
 */
export function variantForOptions(
  product: Product,
  selected: ReadonlyMap<string, string>,
): ProductVariant | undefined {
  const shown = new Set(product.options.map((o) => o.name));
  return product.variants.find((v) =>
    v.selectedOptions.every((o) => !shown.has(o.name) || selected.get(o.name) === o.value),
  );
}
