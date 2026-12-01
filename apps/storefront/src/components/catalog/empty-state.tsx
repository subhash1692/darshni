import Link from "next/link";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { label: string; href: string } | undefined;
}) {
  return (
    <div className="border border-line px-6 py-16 text-center">
      <p className="font-serif text-2xl text-brand">{title}</p>
      <p className="mx-auto mt-3 max-w-sm text-sm text-ink-muted">{body}</p>
      {action ? (
        <Link
          href={action.href}
          className="mt-6 inline-flex h-11 items-center bg-brand px-6 text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
