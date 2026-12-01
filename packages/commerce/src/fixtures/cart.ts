/**
 * In-memory cart for the fixture provider (ADR-0010). Per server process, for local
 * development and e2e tests only. Mirrors Shopify behaviour: stock limits produce warnings,
 * unknown discount codes are kept but not applicable.
 */
import type { Cart, CartApi, CartLine, CartNotice, CartResult } from "../cart.ts";
import type { Money } from "../types.ts";
import { sampleProducts } from "./products.ts";

/** Sample stock per variant, so "not enough stock" can be exercised. */
const STOCK_PER_VARIANT = 5;
/** The only sample code that applies: 10% off, for testing the discount UI. */
const SAMPLE_CODE = "SAMPLE10";

interface StoredCart {
  id: string;
  lines: Array<{ id: string; variantId: string; quantity: number }>;
  codes: string[];
}

/**
 * Next.js bundles server code per route, so module-level state would be duplicated
 * (the product page's action and /api/cart would see different carts). Keep one
 * store per process on globalThis.
 */
const store = ((
  globalThis as { __darshniFixtureCarts?: { carts: Map<string, StoredCart>; nextId: number } }
).__darshniFixtureCarts ??= { carts: new Map<string, StoredCart>(), nextId: 1 });
const carts = store.carts;
const newId = (prefix: string) => `${prefix}-${store.nextId++}`;

function findVariant(variantId: string) {
  for (const product of sampleProducts) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

const inr = (n: number): Money => ({ amount: n.toFixed(1), currencyCode: "INR" });

function view(stored: StoredCart): Cart {
  const lines: CartLine[] = stored.lines.flatMap((line) => {
    const found = findVariant(line.variantId);
    if (!found) return [];
    const { product, variant } = found;
    const unit = Number(variant.price.amount);
    return [
      {
        id: line.id,
        quantity: line.quantity,
        unitPrice: variant.price,
        compareAtUnitPrice: variant.compareAtPrice,
        total: inr(unit * line.quantity),
        merchandise: {
          variantId: variant.id,
          variantTitle: variant.title,
          selectedOptions: variant.selectedOptions,
          availableForSale: variant.availableForSale,
          quantityAvailable: variant.availableForSale ? STOCK_PER_VARIANT : 0,
          product: {
            handle: product.handle,
            title: product.title,
            image: product.images[0] ?? null,
            isSample: true,
          },
        },
      },
    ];
  });
  const subtotal = lines.reduce((sum, l) => sum + Number(l.total.amount), 0);
  const discount = stored.codes.includes(SAMPLE_CODE) ? Math.round(subtotal * 0.1) : 0;
  return {
    id: stored.id,
    checkoutUrl: "/checkout/sample",
    totalQuantity: lines.reduce((n, l) => n + l.quantity, 0),
    lines,
    cost: { subtotal: inr(subtotal), total: inr(subtotal - discount), totalIsEstimated: true },
    discountCodes: stored.codes.map((code) => ({ code, applicable: code === SAMPLE_CODE })),
  };
}

function result(stored: StoredCart, notices: CartNotice[] = []): CartResult {
  return { cart: view(stored), notices };
}

/** Clamp to stock like Shopify does, returning a warning when we had to. */
function clamp(stored: StoredCart, lineId: string, wanted: number, notices: CartNotice[]): number {
  if (wanted <= STOCK_PER_VARIANT) return wanted;
  notices.push({
    kind: "warning",
    code: "MERCHANDISE_NOT_ENOUGH_STOCK",
    message: `Only ${STOCK_PER_VARIANT} of this item are available, so we've added ${STOCK_PER_VARIANT}.`,
    lineId,
  });
  return STOCK_PER_VARIANT;
}

function addInto(
  stored: StoredCart,
  lines: Array<{ variantId: string; quantity: number }>,
): CartNotice[] {
  const notices: CartNotice[] = [];
  for (const input of lines) {
    const found = findVariant(input.variantId);
    if (!found) {
      notices.push({
        kind: "error",
        code: "INVALID_MERCHANDISE_LINE",
        message: "This item is no longer available.",
      });
      continue;
    }
    if (!found.variant.availableForSale) {
      notices.push({
        kind: "error",
        code: "MERCHANDISE_OUT_OF_STOCK",
        message: "This size is sold out.",
      });
      continue;
    }
    const existing = stored.lines.find((l) => l.variantId === input.variantId);
    if (existing) {
      existing.quantity = clamp(stored, existing.id, existing.quantity + input.quantity, notices);
    } else {
      const id = newId("sample-line");
      stored.lines.push({
        id,
        variantId: input.variantId,
        quantity: clamp(stored, id, input.quantity, notices),
      });
    }
  }
  return notices;
}

function load(cartId: string): StoredCart | null {
  return carts.get(cartId) ?? null;
}

const missing = (): CartResult => ({
  cart: null,
  notices: [
    {
      kind: "error",
      code: "INVALID",
      message: "Your bag has expired. Please add your items again.",
    },
  ],
});

export const fixtureCart: CartApi = {
  async get(cartId) {
    const stored = load(cartId);
    return stored ? view(stored) : null;
  },

  async create(lines) {
    const stored: StoredCart = { id: newId("sample-cart"), lines: [], codes: [] };
    carts.set(stored.id, stored);
    return result(stored, addInto(stored, lines));
  },

  async addLines(cartId, lines) {
    const stored = load(cartId);
    return stored ? result(stored, addInto(stored, lines)) : missing();
  },

  async updateLines(cartId, lines) {
    const stored = load(cartId);
    if (!stored) return missing();
    const notices: CartNotice[] = [];
    for (const { id, quantity } of lines) {
      const line = stored.lines.find((l) => l.id === id);
      if (!line) continue;
      if (quantity <= 0) stored.lines = stored.lines.filter((l) => l.id !== id);
      else line.quantity = clamp(stored, id, quantity, notices);
    }
    return result(stored, notices);
  },

  async removeLines(cartId, lineIds) {
    const stored = load(cartId);
    if (!stored) return missing();
    stored.lines = stored.lines.filter((l) => !lineIds.includes(l.id));
    return result(stored);
  },

  async updateDiscountCodes(cartId, codes) {
    const stored = load(cartId);
    if (!stored) return missing();
    stored.codes = codes.map((c) => c.toUpperCase());
    const notices: CartNotice[] = stored.codes
      .filter((c) => c !== SAMPLE_CODE)
      .map((code) => ({
        kind: "warning" as const,
        code: "DISCOUNT_NOT_FOUND",
        message: `“${code}” isn't a valid discount code.`,
      }));
    return result(stored, notices);
  },
};
