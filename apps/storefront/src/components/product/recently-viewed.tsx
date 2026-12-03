"use client";

import { useEffect } from "react";
import { recentlyViewed } from "@/lib/local-list";
import { useProducts } from "@/lib/use-products";
import { ProductCard } from "./product-card";

/** Records this product as viewed and shows the others the shopper has looked at. */
export function RecentlyViewed({ handle }: { handle: string }) {
  const handles = recentlyViewed.useList();
  const others = handles.filter((h) => h !== handle).slice(0, 4);
  const { products } = useProducts(others);

  useEffect(() => {
    recentlyViewed.add(handle);
  }, [handle]);

  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recently-viewed" className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <h2 id="recently-viewed" className="mb-8 font-serif text-3xl text-brand">
        Recently viewed
      </h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
