"use client";

import { SORT_OPTIONS, type SortKey } from "@darshni/commerce";
import { useId } from "react";

/** Lives outside the filter form visually; joins it through the `form` attribute. */
export function SortSelect({
  formId,
  value,
  isSearch,
}: {
  formId: string;
  value: SortKey | undefined;
  isSearch: boolean;
}) {
  const id = useId();
  const options = SORT_OPTIONS.filter((o) => isSearch || !o.searchOnly);
  const fallback = isSearch ? "relevance" : "featured";

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-xs tracking-[0.15em] text-ink-muted uppercase">
        Sort
      </label>
      <select
        id={id}
        name="sort"
        form={formId}
        defaultValue={value ?? fallback}
        data-default={fallback}
        onChange={(e) => {
          const form = document.getElementById(formId);
          if (form instanceof HTMLFormElement) form.requestSubmit();
          else e.currentTarget.form?.requestSubmit();
        }}
        className="h-10 border border-line bg-surface px-3 text-sm text-ink"
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
