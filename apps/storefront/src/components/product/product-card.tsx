import { isOnSale, type Product } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Price } from "./price";

export function ProductCard({ product, sizes }: { product: Product; sizes: string }) {
  const image = product.images[0];
  const onSale = isOnSale(product.priceRange.min, product.compareAtPrice);
  const isNew = product.tags.includes("new-arrival");

  return (
    <article className="group">
      <Link href={`/products/${product.handle}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
          {image ? (
            <Image
              src={image.url}
              alt={image.altText}
              fill
              sizes={sizes}
              className="duration-slow object-cover transition-transform ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : null}
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {product.isSample ? <Badge tone="sample">Sample</Badge> : null}
            {!product.availableForSale ? <Badge tone="muted">Sold out</Badge> : null}
            {product.availableForSale && onSale ? <Badge tone="sale">Sale</Badge> : null}
            {product.availableForSale && isNew ? <Badge tone="new">New</Badge> : null}
          </div>
        </div>
        <h3 className="mt-3 text-sm leading-snug text-ink">{product.title}</h3>
      </Link>
      <div className="mt-1">
        <Price price={product.priceRange.min} compareAt={product.compareAtPrice} />
      </div>
    </article>
  );
}
