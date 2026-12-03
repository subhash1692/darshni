"use client";

import { Heart } from "lucide-react";
import { numericId, track } from "@/lib/analytics/events";
import { cn } from "@/lib/cn";
import { wishlist } from "@/lib/local-list";

export function WishlistButton({
  handle,
  productId,
  title,
  variant = "icon",
  className,
}: {
  handle: string;
  /** Shopify product id, for analytics; the handle is used when absent. */
  productId?: string | undefined;
  title: string;
  variant?: "icon" | "full";
  className?: string | undefined;
}) {
  const saved = wishlist.useList().includes(handle);
  const label = saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={variant === "icon" ? label : undefined}
      onClick={() => {
        if (!saved) {
          track({
            name: "add_to_wishlist",
            item: { id: productId ? numericId(productId) : handle, name: title },
          });
        }
        wishlist.toggle(handle);
      }}
      className={cn(
        variant === "icon"
          ? "inline-flex size-10 items-center justify-center bg-surface/90 text-ink transition-colors hover:text-brand"
          : "inline-flex h-12 items-center justify-center gap-2 border border-ink px-6 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:bg-surface-alt",
        className,
      )}
    >
      <Heart
        aria-hidden
        className={cn("size-4", saved && "fill-brand text-brand")}
        strokeWidth={1.5}
      />
      {variant === "full" ? (saved ? "Saved" : "Save to wishlist") : null}
    </button>
  );
}
