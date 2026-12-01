import type { Collection, Homepage, Menu, Product } from "./types.ts";

/**
 * The only way UI code reads commerce data. Keep it minimal:
 * add a method only when a screen needs it.
 */
export interface CommerceProvider {
  readonly name: "fixture" | "shopify";
  getHomepage(): Promise<Homepage>;
  getMenu(handle: string): Promise<Menu | null>;
  getCollection(handle: string): Promise<Collection | null>;
  getCollectionProducts(handle: string, options?: { limit?: number }): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | null>;
}
