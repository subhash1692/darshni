import { formatMoney, type FilterInput } from "@darshni/commerce";
import { X } from "lucide-react";
import Link from "next/link";
import {
  filterParam,
  hrefClearFilters,
  hrefWithout,
  type SearchParams,
} from "@/lib/catalog-params";

function label(input: FilterInput): string {
  if ("available" in input) return input.available ? "In stock" : "Out of stock";
  if ("variantOption" in input) return `${input.variantOption.name}: ${input.variantOption.value}`;
  if ("attribute" in input) return input.attribute.value;
  const inr = (n: number) => formatMoney({ amount: String(n), currencyCode: "INR" });
  const { min, max } = input.price;
  if (min !== undefined && max !== undefined) return `${inr(min)} – ${inr(max)}`;
  return min !== undefined ? `From ${inr(min)}` : `Up to ${inr(max ?? 0)}`;
}

export function ActiveFilters({
  pathname,
  sp,
  filters,
}: {
  pathname: string;
  sp: SearchParams;
  filters: FilterInput[];
}) {
  if (filters.length === 0) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <h2 className="sr-only">Active filters</h2>
      <ul className="flex flex-wrap gap-2">
        {filters.map((input) => {
          const param = filterParam(input);
          const text = label(input);
          // Price is one chip for both bounds.
          const href = param
            ? hrefWithout(pathname, sp, param[0], param[1])
            : hrefWithout(pathname, omit(sp, "min"), "max");
          return (
            <li key={JSON.stringify(input)}>
              <Link
                href={href}
                className="inline-flex h-8 items-center gap-1.5 bg-surface-alt px-3 text-xs text-ink hover:bg-line"
              >
                {text}
                <X aria-hidden className="size-3" />
                <span className="sr-only">— remove filter</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        href={hrefClearFilters(pathname, sp)}
        className="ml-1 text-xs text-ink underline underline-offset-4"
      >
        Clear all
      </Link>
    </div>
  );
}

function omit(sp: SearchParams, key: string): SearchParams {
  const rest = { ...sp };
  delete rest[key];
  return rest;
}
