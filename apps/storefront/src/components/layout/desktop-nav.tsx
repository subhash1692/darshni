"use client";

import type { MenuItem } from "@darshni/commerce";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const topLink =
  "inline-flex h-12 items-center gap-1 text-xs font-medium tracking-[0.18em] text-ink uppercase hover:text-brand";

/** Desktop navigation with an accessible disclosure-pattern mega menu. */
export function DesktopNav({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const baseId = useId();

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      navRef.current?.querySelector<HTMLButtonElement>(`[data-index="${open}"]`)?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="hidden border-t border-line lg:block"
      onBlur={(e) => {
        if (!navRef.current?.contains(e.relatedTarget as Node | null)) setOpen(null);
      }}
    >
      <ul className="mx-auto flex max-w-7xl items-center justify-center gap-10 px-6">
        {items.map((item, index) => {
          if (item.items.length === 0) {
            return (
              <li key={item.title}>
                <Link href={item.href} className={topLink}>
                  {item.title}
                </Link>
              </li>
            );
          }
          const panelId = `${baseId}-panel-${index}`;
          const isOpen = open === index;
          return (
            <li key={item.title}>
              <button
                type="button"
                data-index={index}
                className={topLink}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                {item.title}
                <ChevronDown
                  aria-hidden
                  className={cn("size-3.5 transition-transform", isOpen && "rotate-180")}
                />
              </button>
              <div
                id={panelId}
                hidden={!isOpen}
                className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-[0_12px_24px_-16px_rgb(36_33_31/0.25)]"
              >
                <div className="mx-auto grid max-w-7xl grid-cols-4 gap-10 px-10 py-10">
                  {item.items.map((group) => (
                    <div key={group.title}>
                      <p className="mb-4 font-serif text-lg text-brand">{group.title}</p>
                      <ul className="space-y-3">
                        {group.items.map((link) => (
                          <li key={link.title}>
                            <Link
                              href={link.href}
                              className="text-sm text-ink-muted hover:text-ink"
                              onClick={() => setOpen(null)}
                            >
                              {link.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className="self-end text-right">
                    <Link
                      href={item.href}
                      className="text-xs tracking-[0.15em] text-brand uppercase underline underline-offset-4"
                      onClick={() => setOpen(null)}
                    >
                      Shop all
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
