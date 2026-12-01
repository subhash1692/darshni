import { clearCartId, getCartId, buyerContext, toClientCart } from "@/lib/cart-server";
import { commerce } from "@/lib/commerce";

/** Current bag for the header count and drawer. Buyer-specific: never cached anywhere. */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const cartId = await getCartId();
  if (!cartId) return Response.json({ cart: null }, { headers });
  const cart = await commerce.cart.get(cartId, await buyerContext());
  if (!cart) await clearCartId();
  return Response.json({ cart: toClientCart(cart) }, { headers });
}
