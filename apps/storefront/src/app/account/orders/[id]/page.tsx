import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isCancellable } from "@darshni/commerce/server";
import { AccountNav } from "@/components/account/account-nav";
import { CancelOrder } from "@/components/account/cancel-order";
import { statusLabel } from "@/components/account/order-status";
import { Price } from "@/components/product/price";
import { handleAccountError, orderGid, requireAccount } from "@/lib/auth/account";
import { CANCEL_REASONS, orderCanceller } from "@/lib/order-cancel";
import { robots } from "@/lib/seo";

export const metadata: Metadata = { title: "Order details", robots: robots(false) };

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const reasons = Object.entries(CANCEL_REASONS).map(([value, label]) => ({ value, label }));

export default async function OrderPage({
  params,
  searchParams,
}: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  const cancelRequested = (await searchParams).cancelled === "1";
  if (!/^\d{1,20}$/.test(id)) notFound();
  const path = `/account/orders/${id}`;
  const api = await requireAccount(path);
  const order = await api.getOrder(orderGid(id)).catch((e: unknown) => handleAccountError(e, path));
  if (!order) notFound();

  // Shopify cancels in a background job, so right after a cancel the order may still look open.
  // The notice is shown only when it can be true: the order is cancelled or was still cancellable.
  const cancelNotice = cancelRequested
    ? order.cancelledAt
      ? "Your order is cancelled. A confirmation email is on its way."
      : isCancellable(order)
        ? "We're cancelling your order. You'll get a confirmation email shortly."
        : null
    : null;
  const showCancel = cancelNotice === null && orderCanceller() !== null && isCancellable(order);
  const tracking = order.fulfillments.flatMap((f) =>
    f.tracking.map((t) => ({ ...t, status: f.latestShipmentStatus ?? f.status })),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <Link href="/account" className="text-xs text-ink-muted underline underline-offset-4">
        ← All orders
      </Link>
      <h1 className="mt-4 font-serif text-4xl text-brand">Order {order.name}</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Placed {dateFormat.format(new Date(order.processedAt))} ·{" "}
        {order.cancelledAt
          ? "Cancelled"
          : `${statusLabel(order.financialStatus)} · ${statusLabel(order.fulfillmentStatus)}`}
      </p>
      <AccountNav current="orders" />
      {cancelNotice ? (
        <p role="status" className="mt-6 border border-line bg-surface-alt p-4 text-sm text-ink">
          {cancelNotice} If you paid online, the refund goes back to your original payment method.
        </p>
      ) : null}

      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_18rem]">
        <section aria-labelledby="items">
          <h2 id="items" className="sr-only">
            Items
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {order.lineItems.map((l) => (
              <li key={l.id} className="flex gap-4 py-4">
                <div className="relative aspect-[4/5] w-16 shrink-0 bg-surface-alt">
                  {l.image ? (
                    <Image
                      src={l.image.url}
                      alt={l.image.altText}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1 text-sm">
                  <p className="text-ink">{l.title}</p>
                  {l.variantTitle ? (
                    <p className="text-xs text-ink-muted">{l.variantTitle}</p>
                  ) : null}
                  <p className="text-xs text-ink-muted">Qty {l.quantity}</p>
                </div>
                <Price price={l.total} compareAt={null} />
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-8 text-sm">
          <section aria-labelledby="totals">
            <h2 id="totals" className="text-xs tracking-[0.18em] text-ink-muted uppercase">
              Summary
            </h2>
            <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1">
              {order.subtotal ? (
                <>
                  <dt className="text-ink-muted">Subtotal</dt>
                  <dd>
                    <Price price={order.subtotal} compareAt={null} />
                  </dd>
                </>
              ) : null}
              <dt className="text-ink-muted">Shipping</dt>
              <dd>
                <Price price={order.shipping} compareAt={null} />
              </dd>
              {order.tax ? (
                <>
                  <dt className="text-ink-muted">Tax</dt>
                  <dd>
                    <Price price={order.tax} compareAt={null} />
                  </dd>
                </>
              ) : null}
              <dt className="font-medium text-ink">Total</dt>
              <dd>
                <Price price={order.total} compareAt={null} />
              </dd>
            </dl>
          </section>
          <section aria-labelledby="delivery">
            <h2 id="delivery" className="text-xs tracking-[0.18em] text-ink-muted uppercase">
              Delivery
            </h2>
            {order.shippingAddress ? (
              <address className="mt-2 text-ink-muted not-italic">
                {order.shippingAddress.formatted.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            ) : null}
            {tracking.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {tracking.map((t, i) => (
                  <li key={`${t.number ?? i}`}>
                    <p className="text-ink">
                      {t.company ?? "Courier"} {t.number ? `· ${t.number}` : ""}
                    </p>
                    {t.status ? (
                      <p className="text-xs text-ink-muted">{statusLabel(t.status)}</p>
                    ) : null}
                    {t.url ? (
                      <a
                        href={t.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline underline-offset-4"
                      >
                        Track shipment<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-ink-muted">
                Tracking details appear here once your order ships.
              </p>
            )}
          </section>
          {showCancel ? <CancelOrder orderId={id} reasons={reasons} /> : null}
          <a
            href={order.statusPageUrl}
            className="inline-block text-xs underline underline-offset-4"
          >
            View order status on Shopify
          </a>
        </aside>
      </div>
    </div>
  );
}
