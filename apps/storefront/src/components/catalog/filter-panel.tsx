import type { Filter } from "@darshni/commerce";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import {
  filterParam,
  hrefWithPrice,
  PRICE_RANGES,
  isPriceRange,
  isSelected,
  type SearchParams,
} from "@/lib/catalog-params";
import { CatalogForm } from "./catalog-form";

function PriceFilter({
  filter,
  sp,
  pathname,
}: {
  filter: Filter;
  sp: SearchParams;
  pathname: string;
}) {
  const input = filter.values[0]?.input;
  const bounds = input && "price" in input ? input.price : {};
  const current = (key: "min" | "max") => (typeof sp[key] === "string" ? (sp[key] as string) : "");
  return (
    <>
      <ul className="mb-4 space-y-2.5">
        {PRICE_RANGES.map((range) => {
          const selected = isPriceRange(sp, range);
          return (
            <li key={range.label}>
              <Link
                href={
                  selected ? hrefWithPrice(pathname, sp, {}) : hrefWithPrice(pathname, sp, range)
                }
                scroll={false}
                aria-current={selected ? "true" : undefined}
                className="flex items-center gap-3 text-sm text-ink"
              >
                <span
                  aria-hidden
                  className={`size-4 rounded-full border ${selected ? "border-brand bg-brand" : "border-ink-muted"}`}
                />
                {range.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex items-end gap-2">
        {(["min", "max"] as const).map((key) => (
          <label key={key} className="flex-1 text-xs text-ink-muted">
            {key === "min" ? "From (₹)" : "To (₹)"}
            <input
              type="number"
              name={key}
              inputMode="numeric"
              min={0}
              step={100}
              defaultValue={current(key)}
              placeholder={String((key === "min" ? bounds.min : bounds.max) ?? "")}
              className="mt-1 h-10 w-full border border-line bg-surface px-2 text-sm text-ink"
            />
          </label>
        ))}
      </div>
    </>
  );
}

/**
 * Shopify marks a product "out of stock" as soon as any one size is, so that option misleads
 * shoppers; like most fashion stores we offer only "In stock only".
 */
function visibleValues(filter: Filter) {
  return filter.values.filter((v) => !("available" in v.input && !v.input.available));
}

function valueLabel(input: Filter["values"][number]["input"], label: string) {
  return "available" in input && input.available ? "In stock only" : label;
}

function ListFilter({ filter, sp }: { filter: Filter; sp: SearchParams }) {
  return (
    <ul className="space-y-2.5">
      {visibleValues(filter).map((value) => {
        const param = filterParam(value.input);
        if (!param) return null;
        return (
          <li key={value.id}>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                name={param[0]}
                value={param[1]}
                defaultChecked={isSelected(sp, value.input)}
                className="size-4 accent-brand"
              />
              <span>
                {valueLabel(value.input, value.label)}{" "}
                <span className="text-ink-muted">({value.count})</span>
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export function FilterPanel({
  formId,
  action,
  filters,
  sp,
}: {
  formId: string;
  action: string;
  filters: Filter[];
  sp: SearchParams;
}) {
  const q = typeof sp.q === "string" ? sp.q : undefined;
  return (
    <CatalogForm id={formId} action={action}>
      {q !== undefined ? <input type="hidden" name="q" value={q} /> : null}
      <div className="divide-y divide-line border-b border-line">
        {filters
          .filter((filter) => filter.type === "PRICE_RANGE" || visibleValues(filter).length > 0)
          .map((filter) => (
            <details key={filter.id} open className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium tracking-[0.18em] text-ink uppercase [&::-webkit-details-marker]:hidden">
                {filter.label}
                <ChevronDown
                  aria-hidden
                  className="size-4 transition-transform group-open:rotate-180"
                />
              </summary>
              <fieldset className="mt-4">
                <legend className="sr-only">{filter.label}</legend>
                {filter.type === "PRICE_RANGE" ? (
                  <PriceFilter filter={filter} sp={sp} pathname={action} />
                ) : (
                  <ListFilter filter={filter} sp={sp} />
                )}
              </fieldset>
            </details>
          ))}
      </div>
      <button
        type="submit"
        className="mt-6 h-11 w-full bg-brand text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase"
      >
        Apply filters
      </button>
    </CatalogForm>
  );
}
