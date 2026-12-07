import type { ProductConnection } from "@darshni/commerce";
import { hrefClearFilters, parseCatalogParams, type SearchParams } from "@/lib/catalog-params";
import { ActiveFilters } from "./active-filters";
import { EmptyState } from "./empty-state";
import { FilterPanel } from "./filter-panel";
import { FiltersLayout } from "./filters-layout";
import { Pagination } from "./pagination";
import { ProductGrid } from "./product-grid";
import { SortSelect } from "./sort-select";

const FORM_ID = "catalog-form";

/** Shared listing UI for collection and search pages. */
export function CatalogView({
  pathname,
  sp,
  connection,
  isSearch = false,
}: {
  pathname: string;
  sp: SearchParams;
  connection: ProductConnection;
  isSearch?: boolean;
}) {
  const { filters, sort } = parseCatalogParams(sp);
  const { products, pageInfo } = connection;
  // Shopify doesn't count collection results; on a single page the count is simply what's shown.
  const totalCount =
    connection.totalCount ??
    (pageInfo.hasNextPage || pageInfo.hasPreviousPage ? null : products.length);

  return (
    <FiltersLayout
      activeCount={filters.length}
      filters={
        <FilterPanel formId={FORM_ID} action={pathname} filters={connection.filters} sp={sp} />
      }
      toolbar={
        <>
          <p className="text-xs text-ink-muted" aria-live="polite">
            {totalCount !== null
              ? `${totalCount} ${isSearch ? "result" : "product"}${totalCount === 1 ? "" : "s"}`
              : null}
          </p>
          <SortSelect formId={FORM_ID} value={sort} isSearch={isSearch} />
        </>
      }
    >
      <ActiveFilters pathname={pathname} sp={sp} filters={filters} />
      {products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination pathname={pathname} sp={sp} pageInfo={connection.pageInfo} />
        </>
      ) : (
        <EmptyState
          title="No products match"
          body={
            filters.length > 0
              ? "Try removing a filter to see more styles."
              : "There's nothing here yet. Explore our other collections."
          }
          action={
            filters.length > 0
              ? { label: "Clear filters", href: hrefClearFilters(pathname, sp) }
              : { label: "Shop all", href: "/collections/all" }
          }
        />
      )}
    </FiltersLayout>
  );
}
