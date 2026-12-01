import type { CartApi } from "./cart.ts";
import type {
  Collection,
  ContentPage,
  Policy,
  PolicyHandle,
  Homepage,
  Menu,
  Product,
  ProductConnection,
  ProductQuery,
} from "./types.ts";

/**
 * The only way UI code reads commerce data. Keep it minimal:
 * add a method only when a screen needs it.
 */
export interface CommerceProvider {
  readonly name: "fixture" | "shopify";
  getHomepage(): Promise<Homepage>;
  getMenu(handle: string): Promise<Menu | null>;
  getCollection(handle: string): Promise<Collection | null>;
  getCollections(): Promise<Collection[]>;
  /** Simple product list for homepage rails. */
  getCollectionProducts(handle: string, options?: { limit?: number }): Promise<Product[]>;
  /** Filtered, sorted, paginated products. Null when the collection doesn't exist. */
  getCollectionPage(handle: string, query?: ProductQuery): Promise<ProductConnection | null>;
  searchProducts(term: string, query?: ProductQuery): Promise<ProductConnection>;
  getProduct(handle: string): Promise<Product | null>;
  /** Products in the same order as the handles; unknown handles are skipped. */
  getProductsByHandles(handles: string[]): Promise<Product[]>;
  getProductRecommendations(handle: string): Promise<Product[]>;
  /** Null when the store hasn't published this policy. */
  getPolicy(handle: PolicyHandle): Promise<Policy | null>;
  getPage(handle: string): Promise<ContentPage | null>;
  /** Buyer-specific; never cached (ADR-0010). */
  cart: CartApi;
}
