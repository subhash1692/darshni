import type { Metadata } from "next";
import Link from "next/link";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Checkout unavailable", robots: robots(false) };

/** Where the fixture cart "checks out": sample products can't be bought (ADR-0010). */
export default function SampleCheckoutPage() {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-xs tracking-[0.3em] text-ink-muted uppercase">Development preview</p>
      <h1 className="mt-4 font-serif text-4xl text-brand">
        Checkout isn&apos;t available for sample products
      </h1>
      <p className="mt-4 text-sm text-ink-muted">
        With the live Shopify store connected, this button takes you to Shopify&apos;s secure
        checkout.
      </p>
      <Link
        href="/cart"
        className="mt-8 inline-flex h-12 items-center bg-brand px-8 text-xs tracking-[0.2em] text-brand-contrast uppercase"
      >
        Back to bag
      </Link>
    </section>
  );
}
