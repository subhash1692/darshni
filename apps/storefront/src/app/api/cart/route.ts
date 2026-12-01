import { clearCartId, getCartId, buyerContext, toClientCart } from "@/lib/cart-server";
import { commerce } from "@/lib/commerce";

/** Current bag for the header count and drawer. Buyer-specific: never cached anywhere. */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const cartId = await getCartId();
  if (!cartId) return Response.json({ cart: null }, { headers });
  try {
    const cart = await commerce.cart.get(cartId, await buyerContext());
    if (!cart) await clearCartId();
    return Response.json({ cart: toClientCart(cart) }, { headers });
  } catch (error) {
    // Keep the cookie: the bag still exists, Shopify is just unavailable right now.
    console.error(`[degraded] cart read: ${(error as Error).message}`);
    return Response.json({ cart: null, unavailable: true }, { status: 503, headers });
  }
}
