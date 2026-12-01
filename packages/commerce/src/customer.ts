import type { Image, Money } from "./types.ts";

export interface CustomerAddress {
  id: string;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  /** State/province code, e.g. "MH". */
  zoneCode: string | null;
  zip: string | null;
  /** Country code, e.g. "IN". */
  territoryCode: string | null;
  phoneNumber: string | null;
  /** Display lines, as Shopify formats them for the country. */
  formatted: string[];
}

export interface OrderSummary {
  id: string;
  name: string;
  processedAt: string;
  cancelledAt: string | null;
  financialStatus: string | null;
  fulfillmentStatus: string;
  total: Money;
}

export interface Customer {
  id: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  defaultAddressId: string | null;
  addresses: CustomerAddress[];
  recentOrders: OrderSummary[];
}

export interface OrderDetail extends OrderSummary {
  statusPageUrl: string;
  subtotal: Money | null;
  shipping: Money;
  tax: Money | null;
  shippingAddress: CustomerAddress | null;
  lineItems: Array<{
    id: string;
    title: string;
    variantTitle: string | null;
    quantity: number;
    image: Image | null;
    total: Money;
  }>;
  fulfillments: Array<{
    id: string;
    status: string | null;
    latestShipmentStatus: string | null;
    tracking: Array<{ company: string | null; number: string | null; url: string | null }>;
  }>;
}

export interface AddressInput {
  firstName: string;
  lastName: string;
  company?: string | undefined;
  address1: string;
  address2?: string | undefined;
  city: string;
  zoneCode: string;
  zip: string;
  territoryCode: string;
  phoneNumber?: string | undefined;
}

export interface AddressResult {
  ok: boolean;
  errors: Array<{ field: string | null; message: string }>;
}

/** Customer Account API operations for a signed-in customer (ADR-0011). */
export interface CustomerAccountApi {
  getCustomer(): Promise<Customer>;
  getOrder(id: string): Promise<OrderDetail | null>;
  createAddress(address: AddressInput, makeDefault: boolean): Promise<AddressResult>;
  updateAddress(id: string, address: AddressInput, makeDefault: boolean): Promise<AddressResult>;
  deleteAddress(id: string): Promise<AddressResult>;
}
