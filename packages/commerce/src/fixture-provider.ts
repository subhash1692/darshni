import { fixtureCart } from "./fixtures/cart.ts";
import { runQuery, searchScores } from "./fixtures/catalog.ts";
import { samplePages, samplePolicies } from "./fixtures/content.ts";
import { collectionSeeds, sampleCollections } from "./fixtures/collections.ts";
import { sampleHomepage } from "./fixtures/homepage.ts";
import { sampleMenus } from "./fixtures/menus.ts";
import { sampleProducts } from "./fixtures/products.ts";
import type { CommerceProvider } from "./provider.ts";
import type { Product } from "./types.ts";

function productsIn(handle: string): Product[] | null {
  const seed = collectionSeeds.find((c) => c.handle === handle);
  if (!seed) return null;
  return seed.tag === null
    ? sampleProducts
    : sampleProducts.filter((p) => p.tags.includes(seed.tag as string));
}

/** Serves labelled sample data. Used for local development and tests — no credentials. */
export const fixtureProvider: CommerceProvider = {
  name: "fixture",
  cart: fixtureCart,

  async getHomepage() {
    return sampleHomepage;
  },

  async getMenu(handle) {
    return sampleMenus.find((m) => m.handle === handle) ?? null;
  },

  async getCollection(handle) {
    return sampleCollections.find((c) => c.handle === handle) ?? null;
  },

  async getCollections() {
    return sampleCollections;
  },

  async getCollectionProducts(handle, options = {}) {
    const products = productsIn(handle) ?? [];
    return products.slice(0, options.limit ?? products.length);
  },

  async getCollectionPage(handle, query = {}) {
    const products = productsIn(handle);
    if (!products) return null;
    // Shopify gives no total count for collection products; mirror that.
    return runQuery(products, query, "featured", { withTotal: false });
  },

  async searchProducts(term, query = {}) {
    const scores = searchScores(sampleProducts, term);
    const matched = sampleProducts.filter((p) => scores.has(p.id));
    return runQuery(matched, query, "relevance", { scores, withTotal: true });
  },

  async getProduct(handle) {
    return sampleProducts.find((p) => p.handle === handle) ?? null;
  },

  async getProductsByHandles(handles) {
    return handles
      .map((h) => sampleProducts.find((p) => p.handle === h))
      .filter((p): p is Product => p !== undefined);
  },

  async getPolicy(handle) {
    return samplePolicies[handle] ?? null;
  },

  async getPage(handle) {
    return samplePages.find((p) => p.handle === handle) ?? null;
  },

  async getProductRecommendations(handle) {
    const product = sampleProducts.find((p) => p.handle === handle);
    if (!product) return [];
    const shared = (p: Product) => p.tags.filter((t) => product.tags.includes(t)).length;
    return sampleProducts
      .filter((p) => p.id !== product.id && shared(p) > 0)
      .sort((a, b) => shared(b) - shared(a))
      .slice(0, 4);
  },
};
