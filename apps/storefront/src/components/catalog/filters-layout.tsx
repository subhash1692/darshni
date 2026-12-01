"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const PANEL_ID = "catalog-filters";

/**
 * Desktop: filters in a sidebar. Mobile: filters behind a disclosure button.
 * Without JavaScript the panel is always shown (see the noscript style).
 */
export function FiltersLayout({
  toolbar,
  filters,
  activeCount,
  children,
}: {
  toolbar: React.ReactNode;
  filters: React.ReactNode;
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={PANEL_ID}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex h-10 items-center gap-2 border border-line px-4 text-xs tracking-[0.15em] text-ink uppercase lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-4" strokeWidth={1.5} />
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
        {toolbar}
      </div>
      <noscript>
        <style>{`#${PANEL_ID}{display:block}`}</style>
      </noscript>
      <div className="mt-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10">
        <aside
          id={PANEL_ID}
          aria-label="Filters"
          className={cn(open ? "block" : "hidden", "mb-8 lg:mb-0 lg:block")}
        >
          {filters}
        </aside>
        <div>{children}</div>
      </div>
    </>
  );
}
