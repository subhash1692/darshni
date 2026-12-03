import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/account/account-nav";
import { statusLabel } from "@/components/account/order-status";
import { Price } from "@/components/product/price";
import { accountState, handleAccountError, orderPath } from "@/lib/auth/account";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Account", robots: robots(false) };

const ERRORS: Record<string, string> = {
  denied: "Sign-in was cancelled.",
  state: "Your sign-in link expired. Please try again.",
  signin: "We couldn't sign you in. Please try again.",
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const state = await accountState("/account");
  const error = (await searchParams).error;
  const errorMessage = typeof error === "string" ? ERRORS[error] : undefined;

  if (state.status !== "signed-in") {
    return (
      <section className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="font-serif text-4xl text-brand">Your account</h1>
        {errorMessage ? (
          <p role="alert" className="mt-4 text-sm text-brand">
            {errorMessage}
          </p>
        ) : null}
        {state.status === "unavailable" ? (
          <p className="mt-4 text-sm text-ink-muted">
            Sign-in isn&apos;t available in this preview. It works once the Shopify store and
            customer accounts are connected.
          </p>
        ) : (
          <>
            <p className="mt-4 text-sm text-ink-muted">
              Sign in with your email to see orders, track deliveries and save addresses. New here?
              The same step creates your account.
            </p>
            <a
              href="/account/login"
              className="mt-8 inline-flex h-12 items-center bg-brand px-8 text-xs tracking-[0.2em] text-brand-contrast uppercase"
            >
              Sign in or create account
            </a>
          </>
        )}
      </section>
    );
  }

  const customer = await state.api
    .getCustomer()
    .catch((e: unknown) => handleAccountError(e, "/account"));
  const defaultAddress = customer.addresses.find((a) => a.id === customer.defaultAddressId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl text-brand md:text-5xl">
        Hello{customer.firstName ? `, ${customer.firstName}` : ""}
      </h1>
      <AccountNav current="overview" />

      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_18rem]">
        <section aria-labelledby="orders">
          <h2 id="orders" className="font-serif text-2xl text-brand">
            Recent orders
          </h2>
          {customer.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              No orders yet.{" "}
              <Link
                href="/collections/new-arrivals"
                className="text-ink underline underline-offset-4"
              >
                Explore new arrivals
              </Link>
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {customer.recentOrders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={orderPath(o.id)}
                    className="flex flex-wrap items-center justify-between gap-2 py-4 hover:bg-surface-alt"
                  >
                    <span>
                      <span className="text-sm text-ink">Order {o.name}</span>
                      <span className="block text-xs text-ink-muted">
                        {dateFormat.format(new Date(o.processedAt))}
                      </span>
                    </span>
                    <span className="text-xs text-ink-muted">
                      {o.cancelledAt ? "Cancelled" : statusLabel(o.fulfillmentStatus)}
                    </span>
                    <Price price={o.total} compareAt={null} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-8 text-sm">
          <section aria-labelledby="profile">
            <h2 id="profile" className="text-xs tracking-[0.18em] text-ink-muted uppercase">
              Profile
            </h2>
            <p className="mt-2 text-ink">{customer.displayName}</p>
            {/* Without a saved name, Shopify's displayName already is the email. */}
            {customer.email && customer.email !== customer.displayName ? (
              <p className="text-ink-muted">{customer.email}</p>
            ) : null}
            {customer.phone ? <p className="text-ink-muted">{customer.phone}</p> : null}
          </section>
          <section aria-labelledby="default-address">
            <h2 id="default-address" className="text-xs tracking-[0.18em] text-ink-muted uppercase">
              Default address
            </h2>
            {defaultAddress ? (
              <address className="mt-2 text-ink-muted not-italic">
                {defaultAddress.formatted.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            ) : (
              <p className="mt-2 text-ink-muted">None saved yet.</p>
            )}
            <Link
              href="/account/addresses"
              className="mt-2 inline-block text-xs underline underline-offset-4"
            >
              Manage addresses
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
