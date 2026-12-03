import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/account/account-nav";
import { AddressForm } from "@/components/account/address-form";
import { deleteAddress, makeDefaultAddress } from "@/lib/account-actions";
import { handleAccountError, requireAccount } from "@/lib/auth/account";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Addresses", robots: robots(false) };

const link = "text-xs underline underline-offset-4";

export default async function AddressesPage({ searchParams }: PageProps<"/account/addresses">) {
  const sp = await searchParams;
  const api = await requireAccount("/account/addresses");
  const customer = await api
    .getCustomer()
    .catch((e: unknown) => handleAccountError(e, "/account/addresses"));
  const editing =
    typeof sp.edit === "string" ? customer.addresses.find((a) => a.id === sp.edit) : undefined;
  const adding = sp.new === "1";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl text-brand md:text-5xl">Addresses</h1>
      <AccountNav current="addresses" />
      {sp.saved === "1" ? (
        <p role="status" className="mt-6 text-sm text-ink-muted">
          Address saved.
        </p>
      ) : null}

      {editing || adding ? (
        <section aria-labelledby="address-form" className="mt-8 max-w-2xl">
          <h2 id="address-form" className="mb-6 font-serif text-2xl text-brand">
            {editing ? "Edit address" : "Add an address"}
          </h2>
          <AddressForm
            address={editing}
            isDefault={
              editing ? editing.id === customer.defaultAddressId : customer.addresses.length === 0
            }
          />
        </section>
      ) : (
        <>
          <Link
            href="/account/addresses?new=1"
            className="mt-8 inline-flex h-11 items-center bg-brand px-6 text-xs tracking-[0.2em] text-brand-contrast uppercase"
          >
            Add an address
          </Link>
          {customer.addresses.length === 0 ? (
            <p className="mt-6 text-sm text-ink-muted">No saved addresses yet.</p>
          ) : (
            <ul className="mt-8 grid gap-6 sm:grid-cols-2">
              {customer.addresses.map((a) => {
                const isDefault = a.id === customer.defaultAddressId;
                return (
                  <li key={a.id} className="border border-line p-5 text-sm">
                    {isDefault ? (
                      <p className="mb-2 text-xs tracking-[0.18em] text-brand uppercase">Default</p>
                    ) : null}
                    <address className="text-ink-muted not-italic">
                      {a.formatted.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                    <div className="mt-4 flex flex-wrap gap-4">
                      <Link
                        href={`/account/addresses?edit=${encodeURIComponent(a.id)}`}
                        className={link}
                      >
                        Edit
                      </Link>
                      {isDefault ? null : (
                        <form action={makeDefaultAddress}>
                          <input type="hidden" name="id" value={a.id} />
                          <button type="submit" className={link}>
                            Make default
                          </button>
                        </form>
                      )}
                      <form action={deleteAddress}>
                        <input type="hidden" name="id" value={a.id} />
                        <button type="submit" className={`${link} text-ink-muted`}>
                          Delete
                        </button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
