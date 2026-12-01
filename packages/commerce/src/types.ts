/**
 * DARSHNI commerce domain types.
 * Shaped after Shopify Storefront concepts but owned by us: UI code depends on these,
 * never on Shopify GraphQL types. Only provider implementations map between the two.
 */

export type CurrencyCode = "INR";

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
  variants: ProductVariant[];
  tags: string[];
  /** Merchandising attributes (Shopify metafields later): fabric, occasion, etc. */
  attributes: Record<string, string>;
  /** True for fixture data. UI must label sample products visibly. */
  isSample: boolean;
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
