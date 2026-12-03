/**
 * In-memory catalogue querying for the fixture provider.
 * Behaves like Shopify Storefront filtering (see ADR-0007): OR within a group, AND across groups,
 * facet counts computed with the group's own selection excluded, opaque cursors.
 */
import type {
  Filter,
  FilterInput,
  FilterValue,
  PageInfo,
  Product,
  ProductConnection,
  ProductQuery,
  SortKey,
} from "../types.ts";
import { SIZES } from "./products.ts";

export const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 48;

/** Attributes exposed as filters, in display order. */
const ATTRIBUTE_FILTERS = [
  { key: "fabric", label: "Fabric" },
  { key: "occasion", label: "Occasion" },
] as const;

const OPTION_FILTERS = ["Size", "Colour"] as const;

export function groupOf(input: FilterInput): string {
  if ("available" in input) return "available";
  if ("price" in input) return "price";
  if ("variantOption" in input) return `option:${input.variantOption.name}`;
  return `attribute:${input.attribute.key}`;
}

const price = (p: Product) => Number(p.priceRange.min.amount);

function matches(product: Product, input: FilterInput): boolean {
  if ("available" in input) return product.availableForSale === input.available;
  if ("price" in input) {
    const { min, max } = input.price;
    return (
      (min === undefined || price(product) >= min) && (max === undefined || price(product) <= max)
    );
  }
  if ("variantOption" in input) {
    const { name, value } = input.variantOption;
    return product.variants.some((v) =>
      v.selectedOptions.some((o) => o.name === name && o.value === value),
    );
  }
  return product.attributes[input.attribute.key] === input.attribute.value;
}

export function applyFilters(
  products: Product[],
  filters: FilterInput[],
  excludeGroup?: string,
): Product[] {
  const groups = new Map<string, FilterInput[]>();
  for (const f of filters) {
    const g = groupOf(f);
    if (g === excludeGroup) continue;
    groups.set(g, [...(groups.get(g) ?? []), f]);
  }
  return products.filter((p) =>
    [...groups.values()].every((group) => group.some((f) => matches(p, f))),
  );
}

function listFilter(
  id: string,
  label: string,
  base: Product[],
  filters: FilterInput[],
  candidates: Array<{ label: string; input: FilterInput }>,
): Filter | null {
  const pool = applyFilters(base, filters, groupOf(candidates[0]?.input ?? { available: true }));
  const values: FilterValue[] = candidates
    .map(({ label: valueLabel, input }) => ({
      id: `${id}.${valueLabel.toLowerCase().replace(/\s+/g, "-")}`,
      label: valueLabel,
      count: pool.filter((p) => matches(p, input)).length,
      input,
    }))
    .filter(
      (v) => v.count > 0 || filters.some((f) => JSON.stringify(f) === JSON.stringify(v.input)),
    );
  return values.length > 0 ? { id, label, type: "LIST", values } : null;
}

/** Available filters for a product set, given the filters already applied. */
export function buildFilters(base: Product[], filters: FilterInput[]): Filter[] {
  const out: Filter[] = [];

  const availPool = applyFilters(base, filters, "available");
  out.push({
    id: "filter.availability",
    label: "Availability",
    type: "BOOLEAN",
    values: [
      {
        id: "filter.availability.1",
        label: "In stock",
        count: availPool.filter((p) => p.availableForSale).length,
        input: { available: true },
      },
      {
        id: "filter.availability.0",
        label: "Out of stock",
        count: availPool.filter((p) => !p.availableForSale).length,
        input: { available: false },
      },
    ],
  });

  const pricePool = applyFilters(base, filters, "price");
  if (pricePool.length > 0) {
    const prices = pricePool.map(price);
    out.push({
      id: "filter.price",
      label: "Price",
      type: "PRICE_RANGE",
      values: [
        {
          id: "filter.price",
          label: "Price",
          count: pricePool.length,
          input: { price: { min: Math.min(...prices), max: Math.max(...prices) } },
        },
      ],
    });
  }

  for (const name of OPTION_FILTERS) {
    const values = new Set(
      base.flatMap((p) => p.options.find((o) => o.name === name)?.values ?? []),
    );
    const order: readonly string[] = name === "Size" ? [...SIZES, "Free size"] : [...values].sort();
    const candidates = order
      .filter((v) => values.has(v))
      .map((value) => ({ label: value, input: { variantOption: { name, value } } }));
    const f = candidates.length
      ? listFilter(`filter.option.${name.toLowerCase()}`, name, base, filters, candidates)
      : null;
    if (f) out.push(f);
  }

  for (const { key, label } of ATTRIBUTE_FILTERS) {
    const values = [
      ...new Set(base.map((p) => p.attributes[key]).filter((v): v is string => !!v)),
    ].sort();
    const candidates = values.map((value) => ({
      label: value,
      input: { attribute: { key, value } },
    }));
    const f = candidates.length
      ? listFilter(`filter.attribute.${key}`, label, base, filters, candidates)
      : null;
    if (f) out.push(f);
  }

  return out;
}

export function sortProducts(
  products: Product[],
  sort: SortKey,
  scores?: Map<string, number>,
): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => price(a) - price(b));
    case "price-desc":
      return list.sort((a, b) => price(b) - price(a));
    case "newest":
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "best-selling": {
      const rank = (p: Product) => (p.tags.includes("bestseller") ? 0 : 1);
      return list.sort((a, b) => rank(a) - rank(b));
    }
    case "relevance":
      return scores ? list.sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0)) : list;
    case "featured":
      return list;
  }
}

/** Opaque to callers, like Shopify cursors. */
const encodeCursor = (index: number) => `fx${index.toString(36)}`;

function decodeCursor(cursor: string | undefined): number | null {
  const match = cursor ? /^fx([0-9a-z]+)$/.exec(cursor) : null;
  return match?.[1] ? Number.parseInt(match[1], 36) : null;
}

export function paginate(
  products: Product[],
  query: Pick<ProductQuery, "first" | "after" | "before">,
): { products: Product[]; pageInfo: PageInfo } {
  const size = Math.min(Math.max(query.first ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
  const after = decodeCursor(query.after);
  const before = decodeCursor(query.before);
  let start = after !== null ? after + 1 : 0;
  let end = start + size;
  if (before !== null && after === null) {
    end = Math.min(before, products.length);
    start = Math.max(end - size, 0);
  }
  end = Math.min(end, products.length);
  start = Math.min(start, end);
  return {
    products: products.slice(start, end),
    pageInfo: {
      hasPreviousPage: start > 0,
      hasNextPage: end < products.length,
      startCursor: end > start ? encodeCursor(start) : null,
      endCursor: end > start ? encodeCursor(end - 1) : null,
    },
  };
}

export function runQuery(
  base: Product[],
  query: ProductQuery,
  defaultSort: SortKey,
  options: { scores?: Map<string, number>; withTotal: boolean },
): ProductConnection {
  const filters = query.filters ?? [];
  const filtered = applyFilters(base, filters);
  const sorted = sortProducts(filtered, query.sort ?? defaultSort, options.scores);
  const page = paginate(sorted, query);
  return {
    products: page.products,
    pageInfo: page.pageInfo,
    filters: buildFilters(base, filters),
    totalCount: options.withTotal ? filtered.length : null,
  };
}

/** Simple token search across title, tags and attributes. All terms must match. */
export function searchScores(products: Product[], term: string): Map<string, number> {
  const tokens = term.toLowerCase().split(/\s+/).filter(Boolean);
  const scores = new Map<string, number>();
  if (tokens.length === 0) return scores;
  for (const p of products) {
    const title = p.title.toLowerCase();
    const rest = [...p.tags, ...Object.values(p.attributes), ...p.options.flatMap((o) => o.values)]
      .join(" ")
      .toLowerCase();
    let score = 0;
    for (const t of tokens) {
      const stem = t.replace(/s$/, "");
      if (title.includes(stem)) score += 2;
      else if (rest.includes(stem)) score += 1;
      else {
        score = 0;
        break;
      }
    }
    if (score > 0) scores.set(p.id, score);
  }
  return scores;
}
