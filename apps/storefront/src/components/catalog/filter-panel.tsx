import type { Filter } from "@darshni/commerce";
import { ChevronDown } from "lucide-react";
import { filterParam, isSelected, type SearchParams } from "@/lib/catalog-params";
import { CatalogForm } from "./catalog-form";

function PriceFilter({ filter, sp }: { filter: Filter; sp: SearchParams }) {
  const input = filter.values[0]?.input;
  const bounds = input && "price" in input ? input.price : {};
  const current = (key: "min" | "max") => (typeof sp[key] === "string" ? (sp[key] as string) : "");
  return (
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
  );
}

function ListFilter({ filter, sp }: { filter: Filter; sp: SearchParams }) {
  return (
    <ul className="space-y-2.5">
      {filter.values.map((value) => {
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
                {value.label} <span className="text-ink-muted">({value.count})</span>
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
        {filters.map((filter) => (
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
                <PriceFilter filter={filter} sp={sp} />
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
