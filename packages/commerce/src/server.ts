/** Server-side entry: provider selection. Never import from client components. */
export { getCommerceProvider, type ProviderName } from "./get-provider.ts";
export { ShopifyError, type ShopifyConfig } from "./shopify/client.ts";
