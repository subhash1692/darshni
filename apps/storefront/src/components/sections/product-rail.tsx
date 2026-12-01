import type { HomepageSection } from "@darshni/commerce";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { commerce } from "@/lib/commerce";
import { optional } from "@/lib/resilience";

type Props = Extract<HomepageSection, { type: "productRail" }>;

export async function ProductRail({ id, heading, collectionHandle, viewAll }: Props) {
  const products = await optional(
    commerce.getCollectionProducts(collectionHandle, { limit: 4 }),
    [],
    `homepage rail ${collectionHandle}`,
  );
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl py-14 md:px-6 md:py-20">
      <div className="px-4 md:px-0">
        <SectionHeading id={id} title={heading} link={viewAll} />
      </div>
      <ul className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
        {products.map((product) => (
          <li key={product.id} className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-auto">
            <ProductCard product={product} sizes="(min-width: 768px) 25vw, 68vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
