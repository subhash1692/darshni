import { fixtureProvider } from "./fixture-provider.ts";
import type { CommerceProvider } from "./provider.ts";

export type ProviderName = CommerceProvider["name"];

export function getCommerceProvider(name: ProviderName): CommerceProvider {
  switch (name) {
    case "fixture":
      return fixtureProvider;
    case "shopify":
      throw new Error(
        "The Shopify provider is not implemented yet (Phase 3). Set COMMERCE_PROVIDER=fixture.",
      );
  }
}
