"use client";

import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart-context";
import { CartLineItem } from "./cart-line";
import { CartSummary } from "./cart-summary";

const MAX_QTY = 10;

export function CartDrawer() {
  const { cart, notices, pending, isOpen, close, setQuantity, remove, addDiscount, dropDiscount } =
    useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const lines = cart?.lines ?? [];
  const general = notices.filter((n) => !n.lineId || !lines.some((l) => l.id === n.lineId));

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="my-0 mr-0 ml-auto h-dvh max-h-none w-[min(26rem,92vw)] max-w-none bg-surface p-0 text-ink backdrop:bg-charcoal/50"
    >
      <div className="flex h-full flex-col" aria-busy={pending}>
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <h2 id="cart-title" className="font-serif text-2xl text-brand">
            Your bag{" "}
            {cart?.totalQuantity ? (
              <span className="text-base text-ink-muted">({cart.totalQuantity})</span>
            ) : null}
          </h2>
          <button
            type="button"
            aria-label="Close bag"
            className="inline-flex size-11 items-center justify-center"
            onClick={close}
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {general.length > 0 ? (
          <div className="border-b border-line px-5 py-3" role="status">
            {general.map((n) => (
              <p
                key={n.code + n.message}
                className={n.kind === "error" ? "text-sm text-brand" : "text-sm text-ink-muted"}
              >
                {n.message}
              </p>
            ))}
          </div>
        ) : null}

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-serif text-2xl text-brand">Your bag is empty</p>
            <Link
              href="/collections/new-arrivals"
              onClick={close}
              className="inline-flex h-11 items-center bg-brand px-6 text-xs tracking-[0.2em] text-brand-contrast uppercase"
            >
              Explore new arrivals
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  notices={notices}
                  controls={
                    <div className="flex items-center gap-4">
                      <div className="inline-flex items-center border border-line">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                          disabled={pending}
                          onClick={() => setQuantity(line.id, line.quantity - 1)}
                          className="inline-flex size-9 items-center justify-center disabled:opacity-50"
                        >
                          <Minus aria-hidden className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm">
                          <span className="sr-only">Quantity </span>
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                          disabled={pending || line.quantity >= MAX_QTY}
                          onClick={() => setQuantity(line.id, line.quantity + 1)}
                          className="inline-flex size-9 items-center justify-center disabled:opacity-50"
                        >
                          <Plus aria-hidden className="size-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => remove(line.id)}
                        className="text-xs text-ink-muted underline underline-offset-4"
                      >
                        Remove<span className="sr-only"> {line.merchandise.product.title}</span>
                      </button>
                    </div>
                  }
                />
              ))}
            </ul>
            {cart ? (
              <div className="border-t border-line px-5 py-5">
                <form
                  className="mb-4 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (code.trim()) addDiscount(code);
                    setCode("");
                  }}
                >
                  <label htmlFor="drawer-discount" className="sr-only">
                    Discount code
                  </label>
                  <input
                    id="drawer-discount"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Discount code"
                    maxLength={50}
                    autoComplete="off"
                    className="h-10 min-w-0 flex-1 border border-line bg-surface px-3 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={pending}
                    className="h-10 border border-ink px-4 text-xs tracking-[0.15em] uppercase"
                  >
                    Apply
                  </button>
                </form>
                {cart.discountCodes.length > 0 ? (
                  <ul className="mb-4 flex flex-wrap gap-2">
                    {cart.discountCodes.map((d) => (
                      <li key={d.code}>
                        <button
                          type="button"
                          onClick={() => dropDiscount(d.code)}
                          className="inline-flex h-8 items-center gap-1.5 bg-surface-alt px-3 text-xs"
                        >
                          {d.code}
                          {d.applicable ? "" : " (not applicable)"}
                          <X aria-hidden className="size-3" />
                          <span className="sr-only">— remove code</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <CartSummary cart={cart} />
                <Link
                  href="/cart"
                  onClick={close}
                  className="mt-3 block text-center text-xs underline underline-offset-4"
                >
                  View bag
                </Link>
              </div>
            ) : null}
          </>
        )}
      </div>
    </dialog>
  );
}
