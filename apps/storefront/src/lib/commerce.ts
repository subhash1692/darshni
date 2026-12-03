import "server-only";
import type { CommerceProvider } from "@darshni/commerce";
import { getCommerceProvider } from "@darshni/commerce/server";
import { cache } from "react";
import { env } from "./env";

const provider = getCommerceProvider(env.commerceProvider, env.shopify ?? undefined);

/**
 * Server-side commerce access. Components never pick a provider themselves.
 * Each method is wrapped in React `cache` so repeated calls in one request
 * (e.g. generateMetadata + page) hit the provider once.
 */
export const commerce: CommerceProvider = {
  name: provider.name,
  getHomepage: cache(provider.getHomepage),
  getMenu: cache(provider.getMenu),
  getCollection: cache(provider.getCollection),
  getCollections: cache(provider.getCollections),
  getCollectionProducts: cache(provider.getCollectionProducts),
  getCollectionPage: cache(provider.getCollectionPage),
  searchProducts: cache(provider.searchProducts),
  getProduct: cache(provider.getProduct),
  getProductsByHandles: cache(provider.getProductsByHandles),
  getProductRecommendations: cache(provider.getProductRecommendations),
  getPolicy: cache(provider.getPolicy),
  getPage: cache(provider.getPage),
  // Buyer-specific: deliberately not memoised (ADR-0010).
  cart: provider.cart,
};
