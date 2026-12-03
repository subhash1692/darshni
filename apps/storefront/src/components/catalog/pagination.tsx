import type { PageInfo } from "@darshni/commerce";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { hrefWithCursor, type SearchParams } from "@/lib/catalog-params";

const linkClass =
  "inline-flex h-11 items-center gap-2 border border-ink px-5 text-xs font-medium tracking-[0.18em] text-ink uppercase hover:bg-surface-alt";

export function Pagination({
  pathname,
  sp,
  pageInfo,
}: {
  pathname: string;
  sp: SearchParams;
  pageInfo: PageInfo;
}) {
  const prev = pageInfo.hasPreviousPage && pageInfo.startCursor;
  const next = pageInfo.hasNextPage && pageInfo.endCursor;
  if (!prev && !next) return null;
  return (
    <nav aria-label="Pagination" className="mt-12 flex justify-center gap-3">
      {prev ? (
        <Link
          href={hrefWithCursor(pathname, sp, { before: prev })}
          rel="prev"
          className={linkClass}
        >
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </Link>
      ) : null}
      {next ? (
        <Link href={hrefWithCursor(pathname, sp, { after: next })} rel="next" className={linkClass}>
          Next
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
