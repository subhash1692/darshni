"use client";

import Image from "next/image";
import type { MenuItem } from "@darshni/commerce";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

/** Mobile navigation drawer built on the native modal <dialog> (focus trap + Escape for free). */
export function MobileMenu({ menu }: { menu: MenuItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center text-ink lg:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Menu aria-hidden className="size-5" strokeWidth={1.5} />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-[min(24rem,88vw)] max-w-none bg-surface p-0 text-ink backdrop:bg-charcoal/50"
        onClick={(e) => {
          // Clicking the backdrop (the dialog element itself) closes the menu.
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <Image
            src="/brand/darshni-wordmark.svg"
            alt="DARSHNI"
            width={125}
            height={26}
            unoptimized
            className="h-6 w-auto"
          />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center"
            aria-label="Close menu"
            onClick={close}
          >
            <X aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <nav aria-label="Mobile" className="px-4 py-2">
          <ul className="divide-y divide-line">
            {menu.map((item) => (
              <li key={item.title}>
                {item.items.length === 0 ? (
                  <Link
                    href={item.href}
                    onClick={close}
                    className="block py-4 text-sm tracking-[0.15em] uppercase"
                  >
                    {item.title}
                  </Link>
                ) : (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm tracking-[0.15em] uppercase [&::-webkit-details-marker]:hidden">
                      {item.title}
                      <ChevronDown
                        aria-hidden
                        className="size-4 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <div className="space-y-5 pb-5">
                      {item.items.map((group) => (
                        <div key={group.title}>
                          <p className="mb-2 font-serif text-lg text-brand">{group.title}</p>
                          <ul className="space-y-1">
                            {group.items.map((link) => (
                              <li key={link.title}>
                                <Link
                                  href={link.href}
                                  onClick={close}
                                  className="block py-1.5 text-sm text-ink-muted"
                                >
                                  {link.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-1 border-t border-line pt-6 text-sm">
            <li>
              <Link href="/account" onClick={close} className="block py-2">
                Account
              </Link>
            </li>
            <li>
              <Link href="/wishlist" onClick={close} className="block py-2">
                Wishlist
              </Link>
            </li>
          </ul>
        </nav>
      </dialog>
    </>
  );
}
