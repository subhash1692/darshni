/**
 * Shopify → domain mapping. The only place Shopify field names appear (ADR-0009).
 */
import type {
  Collection,
  Filter,
  FilterInput,
  FilterValue,
  Image,
  MenuItem,
  Money,
  PageInfo,
  Product,
  SortKey,
} from "../types.ts";
import { ATTRIBUTE_NAMESPACE } from "./queries.ts";

/* ---------- Raw Shopify shapes (only the fields we query) ---------- */

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface ShopifyProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  availableForSale: boolean;
  createdAt: string;
  tags: string[];
  priceRange: { minVariantPrice: ShopifyMoney; maxVariantPrice: ShopifyMoney };
  compareAtPriceRange: { maxVariantPrice: ShopifyMoney };
  images: { nodes: ShopifyImage[] };
  options: Array<{ name: string; optionValues: Array<{ name: string }> }>;
  variants: {
    nodes: Array<{
      id: string;
      title: string;
      sku: string | null;
      availableForSale: boolean;
      price: ShopifyMoney;
      compareAtPrice: ShopifyMoney | null;
      selectedOptions: Array<{ name: string; value: string }>;
    }>;
  };
  metafields: Array<{ key: string; namespace: string; value: string } | null>;
}

export interface ShopifyCollection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage | null;
}

export interface ShopifyFilter {
  id: string;
  label: string;
  type: string;
  values: Array<{ id: string; label: string; count: number; input: string }>;
}

export interface ShopifyMenuItem {
  title: string;
  url: string | null;
  type: string;
  items?: ShopifyMenuItem[];
}

export type ShopifyProductFilter =
  | { available: boolean }
  | { price: { min?: number; max?: number } }
  | { variantOption: { name: string; value: string } }
  | { productMetafield: { namespace: string; key: string; value: string } };

/* ---------- Primitives ---------- */

export const money = (m: ShopifyMoney): Money => ({
  amount: m.amount,
  currencyCode: m.currencyCode,
});

/** Shopify returns "0.0" when there is no compare-at price. */
export function compareAt(m: ShopifyMoney | null | undefined): Money | null {
  return m && Number(m.amount) > 0 ? money(m) : null;
}

export function image(i: ShopifyImage, fallbackAlt: string): Image {
  return {
    url: i.url,
    altText: i.altText || fallbackAlt,
    width: i.width ?? 1000,
    height: i.height ?? 1250,
  };
}

/** List metafields arrive as JSON arrays; show them as comma-separated text. */
function metafieldText(value: string): string {
  if (!value.startsWith("[")) return value;
  try {
    const list: unknown = JSON.parse(value);
    return Array.isArray(list) ? list.map(String).join(", ") : value;
  } catch {
    return value;
  }
}

/* ---------- Products and collections ---------- */

export function mapProduct(p: ShopifyProduct): Product {
  const attributes: Record<string, string> = {};
  for (const m of p.metafields) {
    if (m && m.namespace === ATTRIBUTE_NAMESPACE && m.value)
      attributes[m.key] = metafieldText(m.value);
  }
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    description: p.description,
    availableForSale: p.availableForSale,
    priceRange: {
      min: money(p.priceRange.minVariantPrice),
      max: money(p.priceRange.maxVariantPrice),
    },
    compareAtPrice: compareAt(p.compareAtPriceRange.maxVariantPrice),
    images: p.images.nodes.map((i, n) =>
      image(i, n === 0 ? p.title : `${p.title} — image ${n + 1}`),
    ),
    // Products without variants have Shopify's placeholder option "Title: Default Title".
    options: p.options
      .filter((o) => !(o.optionValues.length === 1 && o.optionValues[0]?.name === "Default Title"))
      .map((o) => ({ name: o.name, values: o.optionValues.map((v) => v.name) })),
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku || null,
      availableForSale: v.availableForSale,
      price: money(v.price),
      compareAtPrice: compareAt(v.compareAtPrice),
      selectedOptions: v.selectedOptions,
    })),
    tags: p.tags,
    createdAt: p.createdAt,
    attributes,
    isSample: false,
  };
}

export function mapCollection(c: ShopifyCollection): Collection {
  return {
    id: c.id,
    handle: c.handle,
    title: c.title,
    description: c.description,
    image: c.image ? image(c.image, c.title) : null,
    isSample: false,
  };
}

/* ---------- Filters ---------- */

/** Shopify filter `input` (JSON) → our FilterInput. Types we don't model return null. */
export function fromShopifyFilterInput(json: string): FilterInput | null {
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (typeof input.available === "boolean") return { available: input.available };
  if (input.price && typeof input.price === "object") {
    const { min, max } = input.price as { min?: unknown; max?: unknown };
    return {
      price: {
        min: typeof min === "number" ? min : undefined,
        max: typeof max === "number" ? max : undefined,
      },
    };
  }
  const option = input.variantOption as { name?: unknown; value?: unknown } | undefined;
  if (option && typeof option.name === "string" && typeof option.value === "string") {
    return { variantOption: { name: option.name, value: option.value } };
  }
  const meta = input.productMetafield as
    { namespace?: unknown; key?: unknown; value?: unknown } | undefined;
  if (
    meta?.namespace === ATTRIBUTE_NAMESPACE &&
    typeof meta.key === "string" &&
    typeof meta.value === "string"
  ) {
    return { attribute: { key: meta.key, value: meta.value } };
  }
  return null;
}

export function toShopifyFilter(input: FilterInput): ShopifyProductFilter {
  if ("available" in input) return { available: input.available };
  if ("price" in input) {
    const price: { min?: number; max?: number } = {};
    if (input.price.min !== undefined) price.min = input.price.min;
    if (input.price.max !== undefined) price.max = input.price.max;
    return { price };
  }
  if ("variantOption" in input) return { variantOption: input.variantOption };
  return { productMetafield: { namespace: ATTRIBUTE_NAMESPACE, ...input.attribute } };
}

export function mapFilters(filters: ShopifyFilter[]): Filter[] {
  return filters.flatMap((f) => {
    const values: FilterValue[] = f.values.flatMap((v) => {
      const input = fromShopifyFilterInput(v.input);
      return input ? [{ id: v.id, label: v.label, count: v.count, input }] : [];
    });
    if (values.length === 0) return [];
    const type: Filter["type"] =
      f.type === "PRICE_RANGE" ? "PRICE_RANGE" : f.type === "BOOLEAN" ? "BOOLEAN" : "LIST";
    return [{ id: f.id, label: f.label, type, values }];
  });
}

/* ---------- Sorting and paging ---------- */

type Sort<K extends string> = { sortKey: K; reverse: boolean };

export function collectionSort(sort: SortKey | undefined): Sort<string> {
  switch (sort) {
    case "best-selling":
      return { sortKey: "BEST_SELLING", reverse: false };
    case "newest":
      return { sortKey: "CREATED", reverse: true };
    case "price-asc":
      return { sortKey: "PRICE", reverse: false };
    case "price-desc":
      return { sortKey: "PRICE", reverse: true };
    default:
      return { sortKey: "COLLECTION_DEFAULT", reverse: false };
  }
}

/** Root `products` query uses ProductSortKeys (different names). */
export function allProductsSort(sort: SortKey | undefined): Sort<string> {
  switch (sort) {
    case "newest":
      return { sortKey: "CREATED_AT", reverse: true };
    case "price-asc":
      return { sortKey: "PRICE", reverse: false };
    case "price-desc":
      return { sortKey: "PRICE", reverse: true };
    default:
      return { sortKey: "BEST_SELLING", reverse: false };
  }
}

/** Search supports only RELEVANCE and PRICE. */
export function searchSort(sort: SortKey | undefined): Sort<string> {
  if (sort === "price-asc") return { sortKey: "PRICE", reverse: false };
  if (sort === "price-desc") return { sortKey: "PRICE", reverse: true };
  return { sortKey: "RELEVANCE", reverse: false };
}

/** Cursor paging: `before` requires `last` instead of `first`. */
export function pageArgs(
  q: { first?: number | undefined; after?: string | undefined; before?: string | undefined },
  size = 12,
) {
  const n = Math.min(Math.max(q.first ?? size, 1), 100);
  if (q.before && !q.after) return { last: n, before: q.before };
  return { first: n, ...(q.after ? { after: q.after } : {}) };
}

export const mapPageInfo = (p: PageInfo): PageInfo => ({
  hasNextPage: p.hasNextPage,
  hasPreviousPage: p.hasPreviousPage,
  startCursor: p.startCursor,
  endCursor: p.endCursor,
});

/* ---------- Menus ---------- */

/**
 * Shopify menu URLs are absolute (store domain). Links on the store's own domains become
 * relative paths so they route within our storefront; anything else stays external.
 */
export function menuHref(item: ShopifyMenuItem, ownHosts: string[]): string {
  if (item.type === "FRONTPAGE") return "/";
  if (item.type === "CATALOG") return "/collections/all";
  if (item.type === "SEARCH") return "/search";
  if (!item.url) return "/";
  try {
    const url = new URL(item.url);
    const own =
      ownHosts.includes(url.host) ||
      url.host.endsWith(".myshopify.com") ||
      url.host.endsWith("mock.shop");
    return own ? `${url.pathname}${url.search}` : item.url;
  } catch {
    return item.url.startsWith("/") ? item.url : "/";
  }
}

export function mapMenuItems(items: ShopifyMenuItem[], ownHosts: string[]): MenuItem[] {
  return items.map((item) => ({
    title: item.title,
    href: menuHref(item, ownHosts),
    items: mapMenuItems(item.items ?? [], ownHosts),
  }));
}
