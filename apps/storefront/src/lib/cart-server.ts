import "server-only";
import type { Cart, CartNotice } from "@darshni/commerce";
import { cookies, headers } from "next/headers";

/** Cart as sent to the browser: no checkout URL (it's requested fresh at checkout). */
export type ClientCart = Omit<Cart, "checkoutUrl">;

export interface CartState {
  cart: ClientCart | null;
  notices: CartNotice[];
  /** Set after a successful add, so the UI can open the bag. */
  added?: boolean;
  /** True when Shopify couldn't be reached: keep showing the current bag. */
  keepCart?: boolean;
}

const CART_COOKIE = "darshni_cart";
const NOTICE_COOKIE = "darshni_cart_notice";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function toClientCart(cart: Cart | null): ClientCart | null {
  if (!cart) return null;
  const { checkoutUrl: _omit, ...rest } = cart;
  void _omit;
  return rest;
}

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value;
}

/** Only callable from Server Actions and Route Handlers. */
export async function setCartId(id: string) {
  (await cookies()).set(CART_COOKIE, id, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearCartId() {
  (await cookies()).delete(CART_COOKIE);
}

/** First hop of x-forwarded-for (set by Vercel), for Shopify-Storefront-Buyer-IP. */
export async function buyerContext() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return { buyerIp: forwarded || h.get("x-real-ip") || undefined };
}

/** Short-lived notices for the no-JavaScript cart page flow. */
export async function setFlashNotices(notices: CartNotice[]) {
  const jar = await cookies();
  if (notices.length === 0) jar.delete(NOTICE_COOKIE);
  else
    jar.set(NOTICE_COOKIE, JSON.stringify(notices.slice(0, 5)), { ...cookieOptions, maxAge: 15 });
}

export async function getFlashNotices(): Promise<CartNotice[]> {
  const raw = (await cookies()).get(NOTICE_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartNotice[]) : [];
  } catch {
    return [];
  }
}
