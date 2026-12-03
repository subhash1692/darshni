"use server";

import {
  cartIsPurchasable,
  variantForOptions,
  type CartNotice,
  type CartResult,
} from "@darshni/commerce";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import {
  buyerContext,
  clearCartId,
  getCartId,
  setCartId,
  setFlashNotices,
  toClientCart,
  type CartState,
} from "./cart-server";
import { commerce } from "./commerce";

/**
 * Cart Server Actions (ADR-0010). Next.js checks the Origin header on every action (CSRF).
 * Inputs are validated; prices never come from the browser.
 */

const MAX_QTY = 10;
const id = z.string().min(1).max(300);
const quantity = z.coerce.number().int().min(0).max(MAX_QTY);
const handle = z.string().regex(/^[a-z0-9][a-z0-9-]{0,99}$/);
const code = z
  .string()
  .trim()
  .min(1)
  .max(50)
  .regex(/^[A-Za-z0-9_-]+$/, "Discount codes contain only letters, numbers, - and _");

const error = (message: string, code = "INVALID"): CartNotice => ({ kind: "error", code, message });

/**
 * If Shopify fails mid-action, tell the shopper and keep the bag they see unchanged,
 * rather than crashing the page. Next.js redirects are re-thrown untouched.
 */
async function guarded(label: string, work: () => Promise<CartState>): Promise<CartState> {
  try {
    return await work();
  } catch (e) {
    unstable_rethrow(e);
    console.error(`[degraded] cart ${label}: ${(e as Error).message}`);
    return {
      cart: null,
      keepCart: true,
      notices: [
        error(
          "We couldn't update your bag right now. Please try again in a moment.",
          "SERVICE_UNAVAILABLE",
        ),
      ],
    };
  }
}

async function toState(result: CartResult, extra: Partial<CartState> = {}): Promise<CartState> {
  if (result.cart) await setCartId(result.cart.id);
  return { cart: toClientCart(result.cart), notices: result.notices, ...extra };
}

/** Runs an operation on the existing cart; clears the cookie if Shopify no longer has it. */
async function withCart(op: (cartId: string) => Promise<CartResult>): Promise<CartState> {
  const cartId = await getCartId();
  if (!cartId) return { cart: null, notices: [error("Your bag is empty.")] };
  const result = await op(cartId);
  if (!result.cart) await clearCartId();
  return toState(result);
}

/** Read the current cart (used after hydration and by the cart page sync). */
export async function getCartState(): Promise<CartState> {
  const cartId = await getCartId();
  if (!cartId) return { cart: null, notices: [] };
  const cart = await commerce.cart.get(cartId, await buyerContext());
  return { cart: toClientCart(cart), notices: [] };
}

/**
 * Product form action (works with and without JavaScript). Resolves the variant on the
 * server from the product handle and selected options, then adds it. `intent=checkout`
 * ("Buy now") goes straight to checkout.
 */
export async function addToCart(prev: CartState | null, form: FormData): Promise<CartState> {
  return guarded("add", () => addToCartUnguarded(prev, form));
}

async function addToCartUnguarded(_prev: CartState | null, form: FormData): Promise<CartState> {
  const parsed = z
    .object({
      handle,
      quantity: quantity.pipe(z.number().min(1)),
      intent: z.enum(["add", "checkout"]).default("add"),
    })
    .safeParse({
      handle: form.get("handle"),
      quantity: form.get("quantity") ?? 1,
      intent: form.get("intent") ?? undefined,
    });
  if (!parsed.success) return { cart: null, notices: [error("Please choose a valid quantity.")] };

  const product = await commerce.getProduct(parsed.data.handle);
  if (!product) return { cart: null, notices: [error("This product is no longer available.")] };

  const selected = new Map<string, string>();
  for (const [key, value] of form) {
    if (key.startsWith("option.") && typeof value === "string") selected.set(key.slice(7), value);
  }
  const variant = variantForOptions(product, selected);
  if (!variant) return { cart: null, notices: [error("Please choose a size.")] };
  if (!variant.availableForSale)
    return { cart: null, notices: [error("This size is sold out.", "MERCHANDISE_OUT_OF_STOCK")] };

  const ctx = await buyerContext();
  const line = { variantId: variant.id, quantity: parsed.data.quantity };
  const cartId = await getCartId();
  let result = cartId
    ? await commerce.cart.addLines(cartId, [line], ctx)
    : await commerce.cart.create([line], ctx);
  if (!result.cart) result = await commerce.cart.create([line], ctx); // expired cart: start a new one

  const failed = result.notices.some((n) => n.kind === "error");
  const state = await toState(result, { added: !failed });
  revalidatePath("/cart");
  if (parsed.data.intent === "checkout" && !failed) await goToCheckout();
  return state;
}

export async function updateLine(lineId: string, qty: number): Promise<CartState> {
  return guarded("update", () => updateLineUnguarded(lineId, qty));
}

async function updateLineUnguarded(lineId: string, qty: number): Promise<CartState> {
  const input = z.object({ lineId: id, qty: quantity }).safeParse({ lineId, qty });
  if (!input.success) return getCartState();
  const ctx = await buyerContext();
  const state = await withCart((cartId) =>
    input.data.qty === 0
      ? commerce.cart.removeLines(cartId, [input.data.lineId], ctx)
      : commerce.cart.updateLines(
          cartId,
          [{ id: input.data.lineId, quantity: input.data.qty }],
          ctx,
        ),
  );
  revalidatePath("/cart");
  return state;
}

export async function removeLine(lineId: string): Promise<CartState> {
  return updateLine(lineId, 0);
}

export async function applyDiscount(raw: string): Promise<CartState> {
  return guarded("discount", () => applyDiscountUnguarded(raw));
}

async function applyDiscountUnguarded(raw: string): Promise<CartState> {
  const parsed = code.safeParse(raw);
  if (!parsed.success) {
    const current = await getCartState();
    return { ...current, notices: [error(parsed.error.issues[0]?.message ?? "Invalid code")] };
  }
  const ctx = await buyerContext();
  const state = await withCart(async (cartId) => {
    const current = await commerce.cart.get(cartId, ctx);
    const codes = new Set((current?.discountCodes ?? []).map((d) => d.code));
    codes.add(parsed.data.toUpperCase());
    return commerce.cart.updateDiscountCodes(cartId, [...codes], ctx);
  });
  revalidatePath("/cart");
  return state;
}

export async function removeDiscount(raw: string): Promise<CartState> {
  return guarded("discount", () => removeDiscountUnguarded(raw));
}

async function removeDiscountUnguarded(raw: string): Promise<CartState> {
  const ctx = await buyerContext();
  const state = await withCart(async (cartId) => {
    const current = await commerce.cart.get(cartId, ctx);
    const codes = (current?.discountCodes ?? []).map((d) => d.code).filter((c) => c !== raw);
    return commerce.cart.updateDiscountCodes(cartId, codes, ctx);
  });
  revalidatePath("/cart");
  return state;
}

/** Cart page form action (no-JavaScript friendly). Notices survive the redirect via a short cookie. */
export async function cartFormAction(form: FormData): Promise<void> {
  const op = form.get("op");
  let state: CartState;
  if (op === "update")
    state = await updateLine(String(form.get("lineId")), Number(form.get("quantity")));
  else if (op === "remove") state = await removeLine(String(form.get("lineId")));
  else if (op === "discount-apply") state = await applyDiscount(String(form.get("code") ?? ""));
  else if (op === "discount-remove") state = await removeDiscount(String(form.get("code") ?? ""));
  else return;
  await setFlashNotices(state.notices);
}

/** Shopify returns the checkout URL; only ever follow https or a same-site path. */
function safeCheckoutUrl(url: string): string {
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    if (new URL(url).protocol === "https:") return url;
  } catch {
    // fall through
  }
  console.error("[security] refused a non-https checkout URL");
  return "/cart";
}

async function goToCheckout(): Promise<never> {
  const cartId = await getCartId();
  // Always re-read the cart so the checkout URL is fresh and stock is re-checked.
  let cart;
  try {
    cart = cartId ? await commerce.cart.get(cartId, await buyerContext()) : null;
  } catch (e) {
    console.error(`[degraded] checkout: ${(e as Error).message}`);
    await setFlashNotices([
      error(
        "Checkout is temporarily unavailable. Please try again in a moment.",
        "SERVICE_UNAVAILABLE",
      ),
    ]);
    redirect("/cart");
  }
  if (!cart) {
    if (cartId) await clearCartId();
    redirect("/cart");
  }
  if (!cartIsPurchasable(cart)) {
    await setFlashNotices([
      error("Some items in your bag are no longer available. Please remove them to continue."),
    ]);
    redirect("/cart");
  }
  redirect(safeCheckoutUrl(cart.checkoutUrl));
}

export async function checkout(): Promise<void> {
  await goToCheckout();
}
