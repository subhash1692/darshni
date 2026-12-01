"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "./cart-context";

/** Opens the bag drawer; without JavaScript it's a plain link to /cart. */
export function CartButton({ className }: { className: string }) {
  const { cart, open } = useCart();
  const count = cart?.totalQuantity ?? 0;
  return (
    <Link
      href="/cart"
      className={`${className} relative`}
      aria-label={
        count > 0 ? `Shopping bag, ${count} ${count === 1 ? "item" : "items"}` : "Shopping bag"
      }
      onClick={(e) => {
        e.preventDefault();
        open();
      }}
    >
      <ShoppingBag aria-hidden className="size-5" strokeWidth={1.5} />
      {count > 0 ? (
        <span
          aria-hidden
          className="absolute top-1.5 right-1 min-w-4 rounded-full bg-brand px-1 text-center text-[10px] leading-4 text-brand-contrast"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
