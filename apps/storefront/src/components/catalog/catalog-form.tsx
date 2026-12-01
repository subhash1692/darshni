"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

/**
 * GET form for filters and sort. Without JavaScript it submits normally.
 * With JavaScript it applies on change, drops empty fields and navigates client-side.
 */
export function CatalogForm({
  id,
  action,
  children,
}: {
  id: string;
  action: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const searchParams = useSearchParams();
  const lastSynced = useRef(searchParams.toString());

  // After client navigation (e.g. "Clear all"), re-sync fields with the URL without remounting,
  // so keyboard focus stays where it was. Skipped on first render so choices made before
  // hydration are not overwritten.
  useEffect(() => {
    const form = formRef.current;
    const current = searchParams.toString();
    if (!form || current === lastSynced.current) return;
    lastSynced.current = current;
    for (const el of Array.from(form.elements)) {
      if (el instanceof HTMLInputElement && el.type === "checkbox") {
        el.checked = searchParams.getAll(el.name).includes(el.value);
      } else if (el instanceof HTMLInputElement && el.type === "number") {
        el.value = searchParams.get(el.name) ?? "";
      } else if (el instanceof HTMLSelectElement) {
        el.value = searchParams.get(el.name) ?? el.dataset.default ?? el.value;
      }
    }
  }, [searchParams]);

  function navigate(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string" && value.trim() !== "") params.append(key, value.trim());
    }
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${action}?${qs}` : action, { scroll: false }));
  }

  return (
    <form
      ref={formRef}
      id={id}
      action={action}
      method="get"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        navigate(e.currentTarget);
      }}
      onChange={(e) => {
        // Price fields apply on blur or Enter; everything else applies immediately.
        const isNumber = e.target instanceof HTMLInputElement && e.target.type === "number";
        if (!isNumber) navigate(e.currentTarget);
      }}
      onBlur={(e) => {
        const target = e.target;
        if (target instanceof HTMLInputElement && target.type === "number" && target.form) {
          navigate(target.form);
        }
      }}
    >
      {children}
    </form>
  );
}
