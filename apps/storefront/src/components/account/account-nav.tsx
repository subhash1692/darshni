import Link from "next/link";

const link = "text-xs tracking-[0.15em] uppercase underline-offset-4 hover:underline";

export function AccountNav({ current }: { current: "overview" | "addresses" | "orders" }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-3">
      <nav aria-label="Account" className="flex gap-6">
        <Link
          href="/account"
          className={link}
          aria-current={current === "overview" ? "page" : undefined}
        >
          Overview
        </Link>
        <Link
          href="/account/addresses"
          className={link}
          aria-current={current === "addresses" ? "page" : undefined}
        >
          Addresses
        </Link>
        <Link href="/wishlist" className={link}>
          Wishlist
        </Link>
      </nav>
      <form action="/account/logout" method="post" className="ml-auto">
        <button type="submit" className={`${link} text-ink-muted`}>
          Sign out
        </button>
      </form>
    </div>
  );
}
