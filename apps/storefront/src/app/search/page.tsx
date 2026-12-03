import type { Metadata } from "next";
import Link from "next/link";
import { TrackItemList, TrackSearch } from "@/components/analytics/track";
import { CatalogView } from "@/components/catalog/catalog-view";
import { parseCatalogParams } from "@/lib/catalog-params";
import { commerce } from "@/lib/commerce";
import { robots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Search",
  // Internal search results are never indexed.
  robots: robots(false),
};

const SUGGESTIONS = [
  { label: "Lehengas", href: "/collections/lehengas" },
  { label: "Anarkali suits", href: "/collections/anarkali-suits" },
  { label: "Wedding", href: "/collections/the-wedding-edit" },
  { label: "New arrivals", href: "/collections/new-arrivals" },
];

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);
  const connection = q ? await commerce.searchProducts(q, parseCatalogParams(sp).query) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl text-brand md:text-5xl">
        {q ? `Results for “${q}”` : "Search"}
      </h1>
      <form action="/search" method="get" role="search" className="mt-6 mb-10 flex max-w-xl gap-2">
        <label htmlFor="search-q" className="sr-only">
          Search products
        </label>
        <input
          id="search-q"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search lehengas, silk, wedding…"
          maxLength={100}
          className="h-12 flex-1 border border-ink bg-surface px-4 text-sm text-ink placeholder:text-ink-muted"
        />
        <button
          type="submit"
          className="h-12 bg-brand px-6 text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase"
        >
          Search
        </button>
      </form>

      {connection ? (
        <>
          <CatalogView pathname="/search" sp={sp} connection={connection} isSearch />
          <TrackSearch term={q} resultCount={connection.totalCount ?? connection.products.length} />
          <TrackItemList listId="search" listName="Search results" products={connection.products} />
        </>
      ) : (
        <section aria-labelledby="suggestions">
          <h2 id="suggestions" className="text-xs tracking-[0.18em] text-ink-muted uppercase">
            Popular
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-flex h-10 items-center border border-line px-4 text-sm text-ink hover:bg-surface-alt"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
