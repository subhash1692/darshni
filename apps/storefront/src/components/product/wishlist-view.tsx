"use client";

import { EmptyState } from "@/components/catalog/empty-state";
import { ProductGrid, ProductGridSkeleton } from "@/components/catalog/product-grid";
import { wishlist } from "@/lib/local-list";
import { useProducts } from "@/lib/use-products";

export function WishlistView() {
  const handles = wishlist.useList();
  const { products, status, ready } = useProducts(handles);

  if (handles.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        body="Tap the heart on any product to save it here."
        action={{ label: "Explore new arrivals", href: "/collections/new-arrivals" }}
      />
    );
  }
  if (status === "error") {
    return (
      <EmptyState
        title="Couldn't load your wishlist"
        body="Please refresh the page to try again."
      />
    );
  }
  if (!ready) return <ProductGridSkeleton count={Math.min(handles.length, 6)} />;
  // Keep the shopper's order; products no longer available are simply not returned.
  return <ProductGrid products={products} />;
}
