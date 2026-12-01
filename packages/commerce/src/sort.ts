import type { SortKey } from "./types.ts";

/** Sort options shown to customers. `relevance` only applies to search. */
export const SORT_OPTIONS: ReadonlyArray<{ key: SortKey; label: string; searchOnly?: boolean }> = [
  { key: "relevance", label: "Relevance", searchOnly: true },
  { key: "featured", label: "Featured" },
  { key: "best-selling", label: "Best selling" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
];

export function isSortKey(value: unknown): value is SortKey {
  return SORT_OPTIONS.some((o) => o.key === value);
}
