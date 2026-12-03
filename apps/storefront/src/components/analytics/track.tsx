"use client";

import type { Product } from "@darshni/commerce";
import { useEffect } from "react";
import { consent } from "@/lib/analytics/consent";
import { numericId, track, type AnalyticsItem } from "@/lib/analytics/events";

/** Product → analytics item, using the lowest price (the product page's default view). */
export function toItem(product: Product): AnalyticsItem {
  return {
    id: numericId(product.id),
    name: product.title,
    price: Number(product.priceRange.min.amount),
  };
}

/**
 * Page-level events. They fire once consent is given — also when the visitor accepts on this
 * very page — and again only when the page's subject changes.
 */
export function TrackViewItem({ product }: { product: Product }) {
  const granted = consent.use() === "granted";
  useEffect(() => {
    if (!granted) return;
    track({
      name: "view_item",
      currency: product.priceRange.min.currencyCode,
      item: toItem(product),
    });
    // Keyed on the id: the page re-renders (new object) after an add to bag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granted, product.id]);
  return null;
}

export function TrackItemList({
  listId,
  listName,
  products,
}: {
  listId: string;
  listName: string;
  products: Product[];
}) {
  const granted = consent.use() === "granted";
  const key = products.map((p) => p.id).join(",");
  useEffect(() => {
    if (!granted || products.length === 0) return;
    track({ name: "view_item_list", listId, listName, items: products.map(toItem) });
    // `key` stands in for `products`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granted, listId, listName, key]);
  return null;
}

export function TrackSearch({ term, resultCount }: { term: string; resultCount: number }) {
  const granted = consent.use() === "granted";
  useEffect(() => {
    if (!granted || !term) return;
    track({ name: "search", term, resultCount });
  }, [granted, term, resultCount]);
  return null;
}
