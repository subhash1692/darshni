"use client";

import type { Product } from "@darshni/commerce";
import { useEffect, useState } from "react";

interface Result {
  key: string;
  status: "ok" | "error";
  products: Product[];
}

/** Fetches fresh catalogue data for stored handles (prices and stock are never stored). */
export function useProducts(handles: readonly string[]): {
  status: "loading" | "ok" | "error";
  products: Product[];
  ready: boolean;
} {
  const key = handles.slice(0, 24).join(",");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch(`/api/products?handles=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ products: Product[] }>;
      })
      .then(({ products }) => setResult({ key, status: "ok", products }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResult({ key, status: "error", products: [] });
      });
    return () => controller.abort();
  }, [key]);

  if (!key) return { status: "ok", products: [], ready: true };
  if (result?.key !== key) return { status: "loading", products: [], ready: false };
  return { status: result.status, products: result.products, ready: true };
}
