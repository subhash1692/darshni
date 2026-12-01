/**
 * Shopify Customer Account API client (ADR-0011). Server-only; uses the customer's access
 * token (raw, no "Bearer"). Never cached: every response is customer-specific.
 */
import type {
  AddressInput,
  AddressResult,
  Customer,
  CustomerAccountApi,
  CustomerAddress,
  OrderDetail,
  OrderSummary,
} from "../customer.ts";
import { ShopifyError } from "./client.ts";
import { image, money, type ShopifyImage, type ShopifyMoney } from "./mappers.ts";

const ADDRESS = `id firstName lastName company address1 address2 city zoneCode zip territoryCode phoneNumber formatted(withName: true)`;
const ORDER_SUMMARY = `id name processedAt cancelledAt financialStatus fulfillmentStatus totalPrice { amount currencyCode }`;

export const CUSTOMER_QUERY = `
  query Customer {
    customer {
      id displayName firstName lastName
      emailAddress { emailAddress }
      phoneNumber { phoneNumber }
      defaultAddress { id }
      addresses(first: 20) { nodes { ${ADDRESS} } }
      orders(first: 10, sortKey: PROCESSED_AT, reverse: true) { nodes { ${ORDER_SUMMARY} } }
    }
  }
`;

export const ORDER_QUERY = `
  query Order($id: ID!) {
    order(id: $id) {
      ${ORDER_SUMMARY}
      statusPageUrl
      subtotal { amount currencyCode }
      totalShipping { amount currencyCode }
      totalTax { amount currencyCode }
      shippingAddress { ${ADDRESS} }
      lineItems(first: 100) { nodes { id title variantTitle quantity image { url altText width height } totalPrice { amount currencyCode } } }
      fulfillments(first: 20) { nodes { id status latestShipmentStatus trackingInformation { company number url } } }
    }
  }
`;

const USER_ERRORS = `userErrors { field message code }`;
const CREATE = `mutation AddressCreate($address: CustomerAddressInput!, $default: Boolean) { customerAddressCreate(address: $address, defaultAddress: $default) { customerAddress { id } ${USER_ERRORS} } }`;
const UPDATE = `mutation AddressUpdate($id: ID!, $address: CustomerAddressInput, $default: Boolean) { customerAddressUpdate(addressId: $id, address: $address, defaultAddress: $default) { customerAddress { id } ${USER_ERRORS} } }`;
const DELETE = `mutation AddressDelete($id: ID!) { customerAddressDelete(addressId: $id) { deletedAddressId ${USER_ERRORS} } }`;

interface RawAddress extends Omit<CustomerAddress, "formatted"> {
  formatted: string[] | null;
}
interface RawOrderSummary extends Omit<OrderSummary, "total"> {
  totalPrice: ShopifyMoney;
}

const mapAddress = (a: RawAddress): CustomerAddress => ({ ...a, formatted: a.formatted ?? [] });
const mapSummary = ({ totalPrice, ...o }: RawOrderSummary): OrderSummary => ({
  ...o,
  total: money(totalPrice),
});

export function createCustomerAccountClient(
  endpoint: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): CustomerAccountApi {
  async function request<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const res = await fetchImpl(endpoint, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: accessToken,
        "User-Agent": "darshni-storefront",
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok)
      throw new ShopifyError(`Customer Account API responded with HTTP ${res.status}`, res.status);
    const body = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
    if (body.errors?.length)
      throw new ShopifyError(
        `Customer Account API error: ${body.errors.map((e) => e.message).join("; ")}`,
      );
    if (!body.data) throw new ShopifyError("Customer Account API returned no data");
    return body.data;
  }

  const result = (errors: Array<{ field: string[] | null; message: string }>): AddressResult => ({
    ok: errors.length === 0,
    errors: errors.map((e) => ({ field: e.field?.at(-1) ?? null, message: e.message })),
  });

  return {
    async getCustomer() {
      const { customer: c } = await request<{
        customer: {
          id: string;
          displayName: string;
          firstName: string | null;
          lastName: string | null;
          emailAddress: { emailAddress: string } | null;
          phoneNumber: { phoneNumber: string } | null;
          defaultAddress: { id: string } | null;
          addresses: { nodes: RawAddress[] };
          orders: { nodes: RawOrderSummary[] };
        };
      }>(CUSTOMER_QUERY);
      return {
        id: c.id,
        displayName: c.displayName,
        firstName: c.firstName,
        lastName: c.lastName,
        email: c.emailAddress?.emailAddress ?? null,
        phone: c.phoneNumber?.phoneNumber ?? null,
        defaultAddressId: c.defaultAddress?.id ?? null,
        addresses: c.addresses.nodes.map(mapAddress),
        recentOrders: c.orders.nodes.map(mapSummary),
      } satisfies Customer;
    },

    async getOrder(id) {
      const { order: o } = await request<{
        order:
          | (RawOrderSummary & {
              statusPageUrl: string;
              subtotal: ShopifyMoney | null;
              totalShipping: ShopifyMoney;
              totalTax: ShopifyMoney | null;
              shippingAddress: RawAddress | null;
              lineItems: {
                nodes: Array<{
                  id: string;
                  title: string;
                  variantTitle: string | null;
                  quantity: number;
                  image: ShopifyImage | null;
                  totalPrice: ShopifyMoney;
                }>;
              };
              fulfillments: {
                nodes: Array<{
                  id: string;
                  status: string | null;
                  latestShipmentStatus: string | null;
                  trackingInformation: Array<{
                    company: string | null;
                    number: string | null;
                    url: string | null;
                  }>;
                }>;
              };
            })
          | null;
      }>(ORDER_QUERY, { id });
      if (!o) return null;
      return {
        ...mapSummary(o),
        statusPageUrl: o.statusPageUrl,
        subtotal: o.subtotal ? money(o.subtotal) : null,
        shipping: money(o.totalShipping),
        tax: o.totalTax ? money(o.totalTax) : null,
        shippingAddress: o.shippingAddress ? mapAddress(o.shippingAddress) : null,
        lineItems: o.lineItems.nodes.map((l) => ({
          id: l.id,
          title: l.title,
          variantTitle: l.variantTitle,
          quantity: l.quantity,
          image: l.image ? image(l.image, l.title) : null,
          total: money(l.totalPrice),
        })),
        fulfillments: o.fulfillments.nodes.map((f) => ({
          id: f.id,
          status: f.status,
          latestShipmentStatus: f.latestShipmentStatus,
          tracking: f.trackingInformation,
        })),
      } satisfies OrderDetail;
    },

    async createAddress(address: AddressInput, makeDefault) {
      const d = await request<{
        customerAddressCreate: { userErrors: Array<{ field: string[] | null; message: string }> };
      }>(CREATE, { address, default: makeDefault });
      return result(d.customerAddressCreate.userErrors);
    },

    async updateAddress(id, address, makeDefault) {
      const d = await request<{
        customerAddressUpdate: { userErrors: Array<{ field: string[] | null; message: string }> };
      }>(UPDATE, { id, address, default: makeDefault });
      return result(d.customerAddressUpdate.userErrors);
    },

    async deleteAddress(id) {
      const d = await request<{
        customerAddressDelete: { userErrors: Array<{ field: string[] | null; message: string }> };
      }>(DELETE, { id });
      return result(d.customerAddressDelete.userErrors);
    },
  };
}

/** Field lists for a schema check after the first real sign-in (development only). */
export const CUSTOMER_ACCOUNT_DOCUMENTS = { CUSTOMER_QUERY, ORDER_QUERY, CREATE, UPDATE, DELETE };
