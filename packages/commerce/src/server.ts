/** Server-side entry: provider selection. Never import from client components. */
export { getCommerceProvider, type ProviderName } from "./get-provider.ts";
export { ShopifyError, type ShopifyConfig } from "./shopify/client.ts";
export {
  createCustomerAccountClient,
  CUSTOMER_ACCOUNT_DOCUMENTS,
} from "./shopify/customer-account.ts";
export {
  createOrderCanceller,
  isCancellable,
  type CancelOutcome,
  type OrderCanceller,
  type OrderCancelConfig,
} from "./shopify/order-cancel.ts";
export type {
  AddressInput,
  AddressResult,
  Customer,
  CustomerAccountApi,
  CustomerAddress,
  OrderDetail,
  OrderSummary,
} from "./customer.ts";
