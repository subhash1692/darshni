import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackItemList } from "@/components/analytics/track";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogView } from "@/components/catalog/catalog-view";
import { Badge } from "@/components/ui/badge";
import { parseCatalogParams } from "@/lib/catalog-params";
import { commerce } from "@/lib/commerce";
import { robots } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const collection = await commerce.getCollection(handle);
  if (!collection) return {};
  const { isRefined } = parseCatalogParams(await searchParams);
  return {
    title: collection.title,
    // Shopify collections often have no description; never ship a page without one.
    description:
      collection.description || `Shop ${collection.title} at ${site.name}. ${site.description}`,
    // Filtered, sorted and paged views point to the clean URL (ADR-0007).
    alternates: { canonical: `/collections/${collection.handle}` },
    robots: robots(!isRefined),
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const sp = await searchParams;
  const [collection, connection] = await Promise.all([
    commerce.getCollection(handle),
    commerce.getCollectionPage(handle, parseCatalogParams(sp).query),
  ]);
  if (!collection || !connection) notFound();
  const pathname = `/collections/${collection.handle}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: collection.title, href: pathname },
        ]}
      />
      <header className="mt-6 mb-8 max-w-2xl md:mt-10 md:mb-10">
        {collection.isSample ? <Badge tone="sample">Sample collection</Badge> : null}
        <h1 className="mt-3 font-serif text-4xl leading-tight text-brand md:text-5xl">
          {collection.title}
        </h1>
        {collection.description ? (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
            {collection.description}
          </p>
        ) : null}
      </header>
      <CatalogView pathname={pathname} sp={sp} connection={connection} />
      <TrackItemList
        listId={collection.handle}
        listName={collection.title}
        products={connection.products}
      />
    </div>
  );
}
