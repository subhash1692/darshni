import type { Metadata } from "next";
import Link from "next/link";
import { CartSync } from "@/components/cart/cart-context";
import { CartLineItem } from "@/components/cart/cart-line";
import { CartSummary } from "@/components/cart/cart-summary";
import { EmptyState } from "@/components/catalog/empty-state";
import { cartFormAction } from "@/lib/cart-actions";
import { buyerContext, getCartId, getFlashNotices, toClientCart } from "@/lib/cart-server";
import { commerce } from "@/lib/commerce";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Your bag", robots: robots(false) };

const button = "text-xs underline underline-offset-4";

/** Server-rendered bag: every control is a form, so it works without JavaScript (ADR-0010). */
export default async function CartPage() {
  const cartId = await getCartId();
  const notices = await getFlashNotices();
  let cart = null;
  try {
    cart = toClientCart(cartId ? await commerce.cart.get(cartId, await buyerContext()) : null);
  } catch (error) {
    console.error(`[degraded] cart page: ${(error as Error).message}`);
    notices.push({
      kind: "error",
      code: "SERVICE_UNAVAILABLE",
      message:
        "We couldn't load your bag right now. Your items are safe — please try again in a moment.",
    });
  }
  const lines = cart?.lines ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <CartSync state={{ cart, notices }} />
      <h1 className="font-serif text-4xl text-brand md:text-5xl">Your bag</h1>
      {notices.length > 0 ? (
        <div role="status" className="mt-6 border border-line px-4 py-3 text-sm">
          {notices.map((n) => (
            <p
              key={n.code + n.message}
              className={n.kind === "error" ? "text-brand" : "text-ink-muted"}
            >
              {n.message}
            </p>
          ))}
        </div>
      ) : null}

      {lines.length === 0 || !cart ? (
        <div className="mt-10">
          <EmptyState
            title="Your bag is empty"
            body="Save pieces you love to your wishlist, or explore what's new."
            action={{ label: "Explore new arrivals", href: "/collections/new-arrivals" }}
          />
        </div>
      ) : (
        <div className="mt-8 md:grid md:grid-cols-[1fr_20rem] md:gap-12">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((line) => (
              <CartLineItem
                key={line.id}
                line={line}
                notices={notices}
                controls={
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Keyed by quantity: React resets forms after an action, and a fresh form
                        always starts from the server's current quantity. */}
                    <form
                      key={`${line.id}-${line.quantity}`}
                      action={cartFormAction}
                      className="flex items-center gap-2"
                    >
                      <input type="hidden" name="op" value="update" />
                      <input type="hidden" name="lineId" value={line.id} />
                      <label htmlFor={`qty-${line.id}`} className="text-xs text-ink-muted">
                        Qty
                      </label>
                      <select
                        id={`qty-${line.id}`}
                        name="quantity"
                        defaultValue={line.quantity}
                        className="h-9 border border-line bg-surface px-2 text-sm"
                      >
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className={button}>
                        Update
                        <span className="sr-only">
                          {" "}
                          quantity of {line.merchandise.product.title}
                        </span>
                      </button>
                    </form>
                    <form action={cartFormAction}>
                      <input type="hidden" name="op" value="remove" />
                      <input type="hidden" name="lineId" value={line.id} />
                      <button type="submit" className={`${button} text-ink-muted`}>
                        Remove<span className="sr-only"> {line.merchandise.product.title}</span>
                      </button>
                    </form>
                  </div>
                }
              />
            ))}
          </ul>
          <aside aria-label="Order summary" className="mt-8 md:mt-0">
            <form action={cartFormAction} className="mb-4 flex gap-2">
              <input type="hidden" name="op" value="discount-apply" />
              <label htmlFor="cart-discount" className="sr-only">
                Discount code
              </label>
              <input
                id="cart-discount"
                name="code"
                placeholder="Discount code"
                maxLength={50}
                autoComplete="off"
                className="h-10 min-w-0 flex-1 border border-line bg-surface px-3 text-sm"
              />
              <button
                type="submit"
                className="h-10 border border-ink px-4 text-xs tracking-[0.15em] uppercase"
              >
                Apply
              </button>
            </form>
            {cart.discountCodes.length > 0 ? (
              <ul className="mb-4 flex flex-wrap gap-2">
                {cart.discountCodes.map((d) => (
                  <li key={d.code}>
                    <form action={cartFormAction}>
                      <input type="hidden" name="op" value="discount-remove" />
                      <input type="hidden" name="code" value={d.code} />
                      <button
                        type="submit"
                        className="inline-flex h-8 items-center bg-surface-alt px-3 text-xs"
                      >
                        {d.code}
                        {d.applicable ? "" : " (not applicable)"} ×
                        <span className="sr-only"> remove code</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : null}
            <CartSummary cart={cart} />
            <Link
              href="/collections/all"
              className="mt-4 block text-center text-xs underline underline-offset-4"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
