import { isSortKey, type FilterInput, type ProductQuery, type SortKey } from "@darshni/commerce";

/**
 * Catalogue state lives in the URL (ADR-0007):
 *   opt.<Option>=<value>   variant option, e.g. opt.Size=M
 *   attr.<key>=<value>     product attribute, e.g. attr.fabric=Velvet
 *   available=true|false   availability
 *   min, max               price range (INR)
 *   sort, after, before    sort key and pagination cursors
 */

export type SearchParams = Record<string, string | string[] | undefined>;

const MAX_VALUES_PER_KEY = 20;
const MAX_VALUE_LENGTH = 100;

function values(v: string | string[] | undefined): string[] {
  const list = v === undefined ? [] : Array.isArray(v) ? v : [v];
  return list
    .filter((x) => x.length > 0 && x.length <= MAX_VALUE_LENGTH)
    .slice(0, MAX_VALUES_PER_KEY);
}

function amount(v: string | string[] | undefined): number | undefined {
  const raw = values(v)[0];
  if (raw === undefined) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

export interface CatalogState {
  query: ProductQuery;
  filters: FilterInput[];
  sort: SortKey | undefined;
  /** True when anything other than the clean URL is shown (filters, sort or page). */
  isRefined: boolean;
}

export function parseCatalogParams(sp: SearchParams): CatalogState {
  const filters: FilterInput[] = [];
  for (const [key, raw] of Object.entries(sp)) {
    if (key.startsWith("opt.") && key.length > 4) {
      for (const value of values(raw))
        filters.push({ variantOption: { name: key.slice(4), value } });
    } else if (key.startsWith("attr.") && key.length > 5) {
      for (const value of values(raw)) filters.push({ attribute: { key: key.slice(5), value } });
    } else if (key === "available") {
      for (const value of values(raw)) {
        if (value === "true" || value === "false") filters.push({ available: value === "true" });
      }
    }
  }
  const min = amount(sp.min);
  const max = amount(sp.max);
  if (min !== undefined || max !== undefined) filters.push({ price: { min, max } });

  const sortRaw = values(sp.sort)[0];
  const sort = isSortKey(sortRaw) ? sortRaw : undefined;
  const after = values(sp.after)[0];
  const before = values(sp.before)[0];

  return {
    filters,
    sort,
    query: { filters, sort, after, before },
    isRefined:
      filters.length > 0 || sort !== undefined || after !== undefined || before !== undefined,
  };
}

/** URL parameter for a list/boolean filter value. Price is handled by min/max fields. */
export function filterParam(input: FilterInput): [string, string] | null {
  if ("available" in input) return ["available", String(input.available)];
  if ("variantOption" in input)
    return [`opt.${input.variantOption.name}`, input.variantOption.value];
  if ("attribute" in input) return [`attr.${input.attribute.key}`, input.attribute.value];
  return null;
}

export function toURLSearchParams(sp: SearchParams): URLSearchParams {
  const out = new URLSearchParams();
  for (const [key, raw] of Object.entries(sp)) for (const v of values(raw)) out.append(key, v);
  return out;
}

function href(pathname: string, params: URLSearchParams): string {
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

/** Link that removes one filter value (or a whole key) and returns to the first page. */
export function hrefWithout(
  pathname: string,
  sp: SearchParams,
  key: string,
  value?: string,
): string {
  const params = toURLSearchParams(sp);
  params.delete("after");
  params.delete("before");
  if (value === undefined) params.delete(key);
  else params.delete(key, value);
  return href(pathname, params);
}

/** Link with a pagination cursor, keeping filters and sort. */
export function hrefWithCursor(
  pathname: string,
  sp: SearchParams,
  cursor: { after: string } | { before: string },
): string {
  const params = toURLSearchParams(sp);
  params.delete("after");
  params.delete("before");
  if ("after" in cursor) params.set("after", cursor.after);
  else params.set("before", cursor.before);
  return href(pathname, params);
}

/** Quick price ranges shown above the From/To fields (INR, GST included). */
export const PRICE_RANGES: { label: string; min?: number; max?: number }[] = [
  { label: "Under ₹2,500", max: 2499 },
  { label: "₹2,500 – ₹3,499", min: 2500, max: 3499 },
  { label: "₹3,500 and above", min: 3500 },
];

/** Link that sets the price range (replacing any current one) and returns to the first page. */
export function hrefWithPrice(
  pathname: string,
  sp: SearchParams,
  range: { min?: number; max?: number },
): string {
  const params = toURLSearchParams(sp);
  for (const key of ["min", "max", "after", "before"]) params.delete(key);
  if (range.min !== undefined) params.set("min", String(range.min));
  if (range.max !== undefined) params.set("max", String(range.max));
  return href(pathname, params);
}

/** True when the URL's price range is exactly this range. */
export function isPriceRange(sp: SearchParams, range: { min?: number; max?: number }): boolean {
  return amount(sp.min) === range.min && amount(sp.max) === range.max;
}

/** Link that clears all filters, keeping only the search term. */
export function hrefClearFilters(pathname: string, sp: SearchParams): string {
  const params = new URLSearchParams();
  const q = values(sp.q)[0];
  if (q) params.set("q", q);
  return href(pathname, params);
}

export function isSelected(sp: SearchParams, input: FilterInput): boolean {
  const param = filterParam(input);
  return param !== null && values(sp[param[0]]).includes(param[1]);
}
