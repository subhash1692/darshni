import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-xs tracking-[0.3em] text-ink-muted uppercase">404</p>
      <h1 className="mt-4 font-serif text-4xl text-brand">Page not found</h1>
      <p className="mt-4 text-sm text-ink-muted">
        This page doesn&apos;t exist yet. Collection, product, cart and account pages arrive in the
        next development phases.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center bg-brand px-8 text-xs tracking-[0.2em] text-brand-contrast uppercase"
      >
        Back to home
      </Link>
    </section>
  );
}
