import type { Image, Money, SelectedOption } from "./types.ts";

export interface CartLine {
  id: string;
  quantity: number;
  /** Current unit price from Shopify — never from the browser. */
  unitPrice: Money;
  compareAtUnitPrice: Money | null;
  total: Money;
  merchandise: {
    variantId: string;
    variantTitle: string;
    selectedOptions: SelectedOption[];
    availableForSale: boolean;
    /** Null when the store doesn't expose stock levels. */
    quantityAvailable: number | null;
    product: { handle: string; title: string; image: Image | null; isSample: boolean };
  };
}

export interface Cart {
  id: string;
  /** Server-only use: request it fresh at checkout time (ADR-0010). */
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  cost: { subtotal: Money; total: Money; totalIsEstimated: boolean };
  discountCodes: Array<{ code: string; applicable: boolean }>;
}

/** A message to show the shopper: Shopify warnings (stock, discounts) or errors. */
export interface CartNotice {
  kind: "warning" | "error";
  code: string;
  message: string;
  /** Cart line the notice refers to, if any. */
  lineId?: string | undefined;
}

export interface CartResult {
  cart: Cart | null;
  notices: CartNotice[];
}

export interface CartLineInput {
  variantId: string;
  quantity: number;
}

export interface BuyerContext {
  /** Forwarded as Shopify-Storefront-Buyer-IP. */
  buyerIp?: string | undefined;
}

export interface CartApi {
  get(cartId: string, ctx?: BuyerContext): Promise<Cart | null>;
  create(lines: CartLineInput[], ctx?: BuyerContext): Promise<CartResult>;
  addLines(cartId: string, lines: CartLineInput[], ctx?: BuyerContext): Promise<CartResult>;
  updateLines(
    cartId: string,
    lines: Array<{ id: string; quantity: number }>,
    ctx?: BuyerContext,
  ): Promise<CartResult>;
  removeLines(cartId: string, lineIds: string[], ctx?: BuyerContext): Promise<CartResult>;
  /** Replaces all discount codes; pass [] to clear. */
  updateDiscountCodes(cartId: string, codes: string[], ctx?: BuyerContext): Promise<CartResult>;
}

/** True when every line can be bought, so checkout can proceed. */
export function cartIsPurchasable(cart: Cart): boolean {
  return cart.lines.length > 0 && cart.lines.every((l) => l.merchandise.availableForSale);
}
