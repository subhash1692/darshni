import type { Product } from "@darshni/commerce";
import { ProductCard } from "@/components/product/product-card";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            // First row (2 on mobile, 3 on larger screens) is above the fold.
            priority={i === 0 ? "lcp" : i < 3 ? "eager" : undefined}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            headingLevel="h2"
          />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse motion-reduce:animate-none">
          <div className="aspect-[4/5] bg-surface-alt" />
          <div className="mt-3 h-4 w-3/4 bg-surface-alt" />
          <div className="mt-2 h-4 w-1/3 bg-surface-alt" />
        </li>
      ))}
    </ul>
  );
}
