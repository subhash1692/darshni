/**
 * DARSHNI commerce domain types.
 * Shaped after Shopify Storefront concepts but owned by us: UI code depends on these,
 * never on Shopify GraphQL types. Only provider implementations map between the two.
 */

/** ISO 4217 code. INR for DARSHNI; other currencies appear in development stores (e.g. mock.shop uses CAD). */
export type CurrencyCode = string;

export interface Money {
  /** Decimal string, as Shopify returns it, e.g. "6490.0". Never computed client-side. */
  amount: string;
  currencyCode: CurrencyCode;
}

export interface Image {
  url: string;
  altText: string;
  width: number;
  height: number;
}

export interface Link {
  label: string;
  href: string;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string | null;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: SelectedOption[];
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  availableForSale: boolean;
  priceRange: { min: Money; max: Money };
  compareAtPrice: Money | null;
  images: Image[];
  options: ProductOption[];
  variants: ProductVariant[];
  tags: string[];
  /** ISO 8601. Used for "newest" sorting. */
  createdAt: string;
  /** Merchandising attributes (Shopify metafields later): fabric, occasion, etc. */
  attributes: Record<string, string>;
  /** True for fixture data. UI must label sample products visibly. */
  isSample: boolean;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: Image | null;
  isSample: boolean;
}

export interface MenuItem {
  title: string;
  href: string;
  items: MenuItem[];
}

export interface Menu {
  handle: string;
  items: MenuItem[];
}

export interface Tile {
  title: string;
  href: string;
  image: Image;
}

/** Homepage is configured as data (Shopify metaobjects later), not hardcoded in components. */
export type HomepageSection =
  | {
      type: "hero";
      eyebrow: string;
      heading: string;
      body: string;
      primaryCta: Link;
      secondaryCta: Link | null;
      image: Image;
      /** Optional photos shown side by side on wider screens (three portrait images). */
      gallery?: Image[];
    }
  | { type: "tiles"; id: string; heading: string; layout: "category" | "occasion"; tiles: Tile[] }
  | { type: "productRail"; id: string; heading: string; collectionHandle: string; viewAll: Link }
  | { type: "collections"; heading: string; collectionHandles: string[] }
  | { type: "editorial"; heading: string; body: string; image: Image; cta: Link }
  | { type: "testimonials"; heading: string; items: Testimonial[] }
  | { type: "brandStory"; heading: string; body: string; image: Image }
  | { type: "instagram"; heading: string; handle: string; profileUrl: string }
  | { type: "newsletter"; heading: string; body: string };

/** Only verified customer testimonials may be shown. Never fabricated. */
export interface Testimonial {
  quote: string;
  author: string;
  verified: true;
}

export interface Homepage {
  announcements: string[];
  sections: HomepageSection[];
  isSample: boolean;
}

/* ---------- Catalogue queries (mirrors Shopify Storefront filtering; see ADR-0007) ---------- */

/** One filter condition. Same-group conditions are OR'd; different groups are AND'd. */
export type FilterInput =
  | { available: boolean }
  | { price: { min?: number | undefined; max?: number | undefined } }
  | { variantOption: { name: string; value: string } }
  /** Product attribute, e.g. fabric or occasion (a Shopify metafield in Phase 3). */
  | { attribute: { key: string; value: string } };

export interface FilterValue {
  id: string;
  label: string;
  count: number;
  input: FilterInput;
}

export interface Filter {
  id: string;
  label: string;
  type: "LIST" | "PRICE_RANGE" | "BOOLEAN";
  values: FilterValue[];
}

export type SortKey =
  "featured" | "best-selling" | "newest" | "price-asc" | "price-desc" | "relevance";

export interface ProductQuery {
  filters?: FilterInput[] | undefined;
  sort?: SortKey | undefined;
  first?: number | undefined;
  after?: string | undefined;
  before?: string | undefined;
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface ProductConnection {
  products: Product[];
  /** Available filters with counts for the current query. */
  filters: Filter[];
  pageInfo: PageInfo;
  /** Total matching products. Null where the backend can't provide it (Shopify collections). */
  totalCount: number | null;
}

/* ---------- Content ---------- */

/** A store policy (privacy, refund, shipping, terms). `body` is HTML from Shopify; sanitise before rendering. */
export interface Policy {
  handle: string;
  title: string;
  body: string;
  isSample: boolean;
}

/** A content page (our story, contact, help). `body` is HTML from Shopify; sanitise before rendering. */
export interface ContentPage {
  handle: string;
  title: string;
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  isSample: boolean;
}

/** Shopify's standard policy handles. */
export const POLICY_HANDLES = [
  "privacy-policy",
  "refund-policy",
  "shipping-policy",
  "terms-of-service",
] as const;
export type PolicyHandle = (typeof POLICY_HANDLES)[number];
