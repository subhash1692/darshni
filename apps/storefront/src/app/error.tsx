"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl text-brand">Something went wrong</h1>
      <p className="mt-4 text-sm text-ink-muted">
        We couldn&apos;t load this page. Please try again in a moment.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center bg-brand px-8 text-xs tracking-[0.2em] text-brand-contrast uppercase"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-12 items-center border border-ink px-8 text-xs tracking-[0.2em] text-ink uppercase"
        >
          Home
        </Link>
      </div>
    </section>
  );
}
