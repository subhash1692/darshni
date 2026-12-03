import type { SortKey } from "./types.ts";

/**
 * Sort options shown to customers. Shopify search only supports relevance and price,
 * so other options are offered on collections only (ADR-0009).
 */
export const SORT_OPTIONS: ReadonlyArray<{
  key: SortKey;
  label: string;
  scope: "collection" | "search" | "both";
}> = [
  { key: "relevance", label: "Relevance", scope: "search" },
  { key: "featured", label: "Featured", scope: "collection" },
  { key: "best-selling", label: "Best selling", scope: "collection" },
  { key: "newest", label: "Newest", scope: "collection" },
  { key: "price-asc", label: "Price: low to high", scope: "both" },
  { key: "price-desc", label: "Price: high to low", scope: "both" },
];

export function isSortKey(value: unknown): value is SortKey {
  return SORT_OPTIONS.some((o) => o.key === value);
}

export function sortOptionsFor(context: "collection" | "search") {
  return SORT_OPTIONS.filter((o) => o.scope === "both" || o.scope === context);
}
