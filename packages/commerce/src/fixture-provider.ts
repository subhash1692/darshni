import { collectionSeeds, sampleCollections } from "./fixtures/collections.ts";
import { sampleHomepage } from "./fixtures/homepage.ts";
import { sampleMenus } from "./fixtures/menus.ts";
import { sampleProducts } from "./fixtures/products.ts";
import type { CommerceProvider } from "./provider.ts";

/** Serves labelled sample data. Used for local development and tests — no credentials. */
export const fixtureProvider: CommerceProvider = {
  name: "fixture",

  async getHomepage() {
    return sampleHomepage;
  },

  async getMenu(handle) {
    return sampleMenus.find((m) => m.handle === handle) ?? null;
  },

  async getCollection(handle) {
    return sampleCollections.find((c) => c.handle === handle) ?? null;
  },

  async getCollectionProducts(handle, options = {}) {
    const seed = collectionSeeds.find((c) => c.handle === handle);
    const products =
      handle === "all"
        ? sampleProducts
        : seed
          ? sampleProducts.filter((p) => p.tags.includes(seed.tag))
          : [];
    return products.slice(0, options.limit ?? products.length);
  },

  async getProduct(handle) {
    return sampleProducts.find((p) => p.handle === handle) ?? null;
  },
};
