import { fixtureProvider } from "./fixture-provider.ts";
import type { CommerceProvider } from "./provider.ts";
import type { ShopifyConfig } from "./shopify/client.ts";
import { createShopifyProvider } from "./shopify/provider.ts";

export type ProviderName = CommerceProvider["name"];

export function getCommerceProvider(name: ProviderName, shopify?: ShopifyConfig): CommerceProvider {
  switch (name) {
    case "fixture":
      return fixtureProvider;
    case "shopify":
      if (!shopify) throw new Error("Shopify provider needs a store domain and API version.");
      return createShopifyProvider(shopify);
  }
}
