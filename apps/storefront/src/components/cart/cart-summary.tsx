import { cartIsPurchasable } from "@darshni/commerce";
import { Price } from "@/components/product/price";
import { checkout } from "@/lib/cart-actions";
import type { ClientCart } from "@/lib/cart-server";

/** Totals and the checkout button. Totals come from Shopify; we never compute prices. */
export function CartSummary({ cart }: { cart: ClientCart }) {
  const purchasable = cartIsPurchasable({ ...cart, checkoutUrl: "" });
  const discounted = cart.cost.total.amount !== cart.cost.subtotal.amount;
  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-ink-muted">Subtotal</span>
        <Price price={cart.cost.subtotal} compareAt={null} />
      </div>
      {discounted ? (
        <div className="flex justify-between">
          <span className="text-ink-muted">Total after discounts</span>
          <Price price={cart.cost.total} compareAt={null} />
        </div>
      ) : null}
      <p className="text-xs text-ink-muted">Shipping and taxes are calculated at checkout.</p>
      <form action={checkout} className="pt-3">
        <button
          type="submit"
          disabled={!purchasable}
          className="h-12 w-full bg-brand text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase disabled:cursor-not-allowed disabled:opacity-60"
        >
          Checkout
        </button>
      </form>
    </div>
  );
}
