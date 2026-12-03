import type { Product } from "@darshni/commerce";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackViewItem } from "@/components/analytics/track";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetails } from "@/components/product/product-details";
import { ProductForm } from "@/components/product/product-form";
import { ProductGallery } from "@/components/product/product-gallery";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { Badge } from "@/components/ui/badge";
import { commerce } from "@/lib/commerce";
import { env } from "@/lib/env";
import { optional } from "@/lib/resilience";
import { absoluteUrl, robots } from "@/lib/seo";

export async function generateStaticParams() {
  // If Shopify is unavailable at build time, build anyway: pages render on first request.
  const products = await optional(
    commerce.getCollectionProducts("all"),
    [],
    "static product params",
  );
  return products.map((p) => ({ handle: p.handle }));
}

const httpImages = (product: Product) => product.images.filter((i) => i.url.startsWith("https://"));

export async function generateMetadata({
  params,
}: PageProps<"/products/[handle]">): Promise<Metadata> {
  const product = await commerce.getProduct((await params).handle);
  if (!product) return {};
  const description = product.description.slice(0, 160);
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.handle}` },
    robots: robots(true),
    openGraph: {
      title: product.title,
      description,
      url: `/products/${product.handle}`,
      images: httpImages(product).map((i) => ({
        url: i.url,
        width: i.width,
        height: i.height,
        alt: i.altText,
      })),
    },
  };
}

function productJsonLd(product: Product) {
  const url = absoluteUrl(`/products/${product.handle}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    url,
    image: httpImages(product).map((i) => i.url),
    brand: { "@type": "Brand", name: "DARSHNI" },
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku ?? undefined,
      name: v.title,
      price: v.price.amount,
      priceCurrency: v.price.currencyCode,
      availability: v.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${url}?variant=${encodeURIComponent(v.id)}`,
    })),
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await commerce.getProduct(handle);
  if (!product) notFound();
  const related = await optional(
    commerce.getProductRecommendations(product.handle),
    [],
    "recommendations",
  );

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-12 md:px-6 md:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "All products", href: "/collections/all" },
            { label: product.title, href: `/products/${product.handle}` },
          ]}
        />
        <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <ProductGallery images={product.images} title={product.title} />
          <div className="mt-8 lg:sticky lg:top-40 lg:mt-0 lg:self-start">
            {product.isSample ? <Badge tone="sample">Sample product</Badge> : null}
            <h1 className="mt-3 font-serif text-3xl leading-tight text-brand md:text-4xl">
              {product.title}
            </h1>
            <ProductForm product={product} whatsappNumber={env.whatsappNumber} />
            <ProductDetails product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related"
          className="mx-auto max-w-7xl border-t border-line px-4 py-12 md:px-6"
        >
          <h2 id="related" className="mb-8 font-serif text-3xl text-brand">
            You may also like
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RecentlyViewed handle={product.handle} />
      <TrackViewItem product={product} />
      <JsonLd data={productJsonLd(product)} />
    </>
  );
}
