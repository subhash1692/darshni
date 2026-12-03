import { isOnSale, type Product } from "@darshni/commerce";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Price } from "./price";
import { ProductImage } from "./product-image";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  sizes,
  headingLevel = "h3",
  priority,
}: {
  product: Product;
  sizes: string;
  headingLevel?: "h2" | "h3";
  /** For cards in the first row of a page (see ProductImage). */
  priority?: "lcp" | "eager" | undefined;
}) {
  const onSale = isOnSale(product.priceRange.min, product.compareAtPrice);
  const isNew = product.tags.includes("new-arrival");
  const Heading = headingLevel;

  return (
    <article className="group relative">
      <Link href={`/products/${product.handle}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
          <ProductImage
            image={product.images[0]}
            sizes={sizes}
            priority={priority}
            // The title is right below, inside the same link: the image needs no alt of its own.
            decorative
            className="transition-transform duration-(--duration-slow) ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {product.isSample ? <Badge tone="sample">Sample</Badge> : null}
            {!product.availableForSale ? <Badge tone="muted">Sold out</Badge> : null}
            {product.availableForSale && onSale ? <Badge tone="sale">Sale</Badge> : null}
            {product.availableForSale && isNew ? <Badge tone="new">New</Badge> : null}
          </div>
        </div>
        <Heading className="mt-3 text-sm leading-snug text-ink">{product.title}</Heading>
      </Link>
      <WishlistButton
        handle={product.handle}
        productId={product.id}
        title={product.title}
        className="absolute top-1 right-1"
      />
      <div className="mt-1">
        <Price price={product.priceRange.min} compareAt={product.compareAtPrice} />
      </div>
    </article>
  );
}
