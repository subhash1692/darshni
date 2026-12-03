/**
 * Shopify Cart API (ADR-0010). Fields verified by schema introspection on 2026-10.
 * Every request is buyer-specific: never cached, buyer IP forwarded.
 */
import type { Cart, CartApi, CartNotice, CartResult } from "../cart.ts";
import type { ShopifyRequest } from "./client.ts";
import { compareAt, image, money, type ShopifyImage, type ShopifyMoney } from "./mappers.ts";

const CART_FIELDS = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
      totalAmount {
        amount
        currencyCode
      }
      totalAmountEstimated
    }
    discountCodes {
      code
      applicable
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost {
          amountPerQuantity {
            amount
            currencyCode
          }
          compareAtAmountPerQuantity {
            amount
            currencyCode
          }
          totalAmount {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            selectedOptions {
              name
              value
            }
            image {
              url
              altText
              width
              height
            }
            product {
              handle
              title
              featuredImage {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
    }
  }
`;

const PAYLOAD = `cart { ...CartFields } userErrors { code field message } warnings { code message target }`;

export const CART_QUERY = `query Cart($id: ID!) { cart(id: $id) { ...CartFields } } ${CART_FIELDS}`;
const CREATE = `mutation CartCreate($lines: [CartLineInput!]) { cartCreate(input: { lines: $lines }) { ${PAYLOAD} } } ${CART_FIELDS}`;
const ADD = `mutation CartLinesAdd($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { ${PAYLOAD} } } ${CART_FIELDS}`;
const UPDATE = `mutation CartLinesUpdate($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { ${PAYLOAD} } } ${CART_FIELDS}`;
const REMOVE = `mutation CartLinesRemove($id: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $id, lineIds: $lineIds) { ${PAYLOAD} } } ${CART_FIELDS}`;
const DISCOUNTS = `mutation CartDiscountCodesUpdate($id: ID!, $codes: [String!]!) { cartDiscountCodesUpdate(cartId: $id, discountCodes: $codes) { ${PAYLOAD} } } ${CART_FIELDS}`;

interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: ShopifyMoney; totalAmount: ShopifyMoney; totalAmountEstimated: boolean };
  discountCodes: Array<{ code: string; applicable: boolean }>;
  lines: {
    nodes: Array<{
      id: string;
      quantity: number;
      cost: {
        amountPerQuantity: ShopifyMoney;
        compareAtAmountPerQuantity: ShopifyMoney | null;
        totalAmount: ShopifyMoney;
      };
      merchandise: {
        id: string;
        title: string;
        availableForSale: boolean;
        selectedOptions: Array<{ name: string; value: string }>;
        image: ShopifyImage | null;
        product: { handle: string; title: string; featuredImage: ShopifyImage | null };
      };
    }>;
  };
}

interface Payload {
  cart: ShopifyCart | null;
  userErrors: Array<{ code: string | null; field: string[] | null; message: string }>;
  warnings: Array<{ code: string; message: string; target: string }>;
}

export function mapCart(c: ShopifyCart): Cart {
  return {
    id: c.id,
    checkoutUrl: c.checkoutUrl,
    totalQuantity: c.totalQuantity,
    cost: {
      subtotal: money(c.cost.subtotalAmount),
      total: money(c.cost.totalAmount),
      totalIsEstimated: c.cost.totalAmountEstimated,
    },
    discountCodes: c.discountCodes,
    lines: c.lines.nodes.map((l) => {
      const img = l.merchandise.image ?? l.merchandise.product.featuredImage;
      return {
        id: l.id,
        quantity: l.quantity,
        unitPrice: money(l.cost.amountPerQuantity),
        compareAtUnitPrice: compareAt(l.cost.compareAtAmountPerQuantity),
        total: money(l.cost.totalAmount),
        merchandise: {
          variantId: l.merchandise.id,
          variantTitle: l.merchandise.title,
          selectedOptions: l.merchandise.selectedOptions,
          availableForSale: l.merchandise.availableForSale,
          // Not queried: it needs the unauthenticated_read_product_inventory scope, which
          // headless tokens may lack (found on the live store). Stock limits still reach the
          // shopper through Shopify's cart warnings (MERCHANDISE_NOT_ENOUGH_STOCK).
          quantityAvailable: null,
          product: {
            handle: l.merchandise.product.handle,
            title: l.merchandise.product.title,
            image: img ? image(img, l.merchandise.product.title) : null,
            isSample: false,
          },
        },
      };
    }),
  };
}

export function mapPayload(p: Payload): CartResult {
  const notices: CartNotice[] = [
    ...p.userErrors.map((e) => ({
      kind: "error" as const,
      code: e.code ?? "INVALID",
      message: e.message,
    })),
    ...p.warnings.map((w) => ({
      kind: "warning" as const,
      code: w.code,
      message: w.message,
      lineId: w.target,
    })),
  ];
  return { cart: p.cart ? mapCart(p.cart) : null, notices };
}

export function createShopifyCart(shopify: ShopifyRequest): CartApi {
  async function mutate(
    document: string,
    field: string,
    variables: Record<string, unknown>,
    buyerIp?: string,
  ) {
    const data = await shopify<Record<string, Payload>>(document, variables, {
      revalidate: false,
      buyerIp,
    });
    const payload = data[field];
    if (!payload) throw new Error(`Shopify returned no ${field} payload`);
    return mapPayload(payload);
  }

  const toLines = (lines: Array<{ variantId: string; quantity: number }>) =>
    lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity }));

  return {
    async get(cartId, ctx = {}) {
      const data = await shopify<{ cart: ShopifyCart | null }>(
        CART_QUERY,
        { id: cartId },
        { revalidate: false, buyerIp: ctx.buyerIp },
      );
      return data.cart ? mapCart(data.cart) : null;
    },
    create: (lines, ctx = {}) =>
      mutate(CREATE, "cartCreate", { lines: toLines(lines) }, ctx.buyerIp),
    addLines: (cartId, lines, ctx = {}) =>
      mutate(ADD, "cartLinesAdd", { id: cartId, lines: toLines(lines) }, ctx.buyerIp),
    updateLines: (cartId, lines, ctx = {}) =>
      mutate(UPDATE, "cartLinesUpdate", { id: cartId, lines }, ctx.buyerIp),
    removeLines: (cartId, lineIds, ctx = {}) =>
      mutate(REMOVE, "cartLinesRemove", { id: cartId, lineIds }, ctx.buyerIp),
    updateDiscountCodes: (cartId, codes, ctx = {}) =>
      mutate(DISCOUNTS, "cartDiscountCodesUpdate", { id: cartId, codes }, ctx.buyerIp),
  };
}
