import type { Metadata } from "next";
import { WishlistView } from "@/components/product/wishlist-view";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Wishlist", robots: robots(false) };

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl text-brand md:text-5xl">Wishlist</h1>
      <p className="mt-2 text-sm text-ink-muted">Saved on this device.</p>
      <div className="mt-10">
        <WishlistView />
      </div>
    </div>
  );
}
