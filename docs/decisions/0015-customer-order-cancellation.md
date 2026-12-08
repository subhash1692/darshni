# ADR-0015: Customer self-cancellation of unshipped orders

Status: Accepted

## Context

Customers asked for a way to cancel an order themselves before it ships. Most large Indian fashion stores allow this; until now ours required a WhatsApp message or call.

Verified on 2026-12-08 against shopify.dev and the store's live schema (Admin API 2026-10):

- The Customer Account API has no cancel mutation. For orders it offers only `orderRequestEdit` and `orderRequestReturn`, and returns apply only to fulfilled items.
- The Admin API `orderCancel(orderId, reason, restock, notifyCustomer, refundMethod, staffNote)` cancels asynchronously and returns a `job` and `orderCancelUserErrors`. `refundMethod.originalPaymentMethodsRefund` refunds captured payments.
- The Customer Account API `Order.fulfillmentStatus` is an `OrderFulfillmentStatus`, where `UNFULFILLED` means no item has been fulfilled.

ADR-0011 and the environment specification said Admin API credentials were not planned and would need an ADR first. This is that ADR.

## Decision

- **Rule (owner's choice):** a customer may cancel any time **before shipping**. That means the order is not cancelled, `fulfillmentStatus` is `UNFULFILLED`, and it has no fulfillments. `IN_PROGRESS`, `ON_HOLD`, `SCHEDULED` and anything partly fulfilled are refused. A fulfillment that was itself cancelled doesn't count.
- **Where:** a "Cancel order" control on `/account/orders/[id]`, shown only to the signed-in owner when the order qualifies. The customer must choose a reason, which is saved as a staff note. A `<details>` confirmation works without JavaScript.
- **Ownership is proven twice:**
  1. Through the customer's own Customer Account session. Shopify only returns their orders and profile.
  2. On the Admin side, `order.customer.id` must equal the session's customer id, and the shipping state is checked again just before cancelling.

  If either check fails, nothing is cancelled.

- **Cancel call:** `reason: CUSTOMER`, `restock: true` and `notifyCustomer: true` (Shopify sends the cancellation email). The refund decision is made on the Admin read immediately before cancelling. Every order except an unpaid one (`PENDING`, i.e. cash on delivery) is cancelled with `originalPaymentMethodsRefund: true`. That way a payment captured between page load and cancel is still refunded. Shopify voids authorisations that were never captured.
- **Credentials:** the cancel uses the Admin API through the store's existing operations app (`darshni-ops`), authenticated with the client-credentials grant. The token is cached in memory until shortly before expiry. The owner chose this on 2026-12-08 over a separate least-scope app. That app had to gain `read_customers`, because reading `Order.customer` for the ownership check needs it; without it the check fails safe and nothing can be cancelled. Its values are `SHOPIFY_ORDERS_CLIENT_ID` and `SHOPIFY_ORDERS_CLIENT_SECRET`: server-only, set per environment in Vercel, and never in source. When they are unset, the feature is hidden.
- **Background job:** `orderCancel` returns a job. The server waits briefly (about 2 seconds) for it to finish and logs any job still running so staff can check the order. If the request gets no answer at all (timeout or network), the customer is told the cancellation couldn't be confirmed, not that it failed.
- **Duplicates:** while Shopify is still cancelling, `cancelledAt` stays empty. A repeat request for the same order within 10 minutes on the same server instance is treated as already cancelled.
- **Server Action:** Next.js checks the Origin. Input is validated with zod: a numeric order id and a reason from a fixed list.

## Consequences

- **Operational rule:** staff must mark an order **fulfilled** in Shopify as soon as a courier pickup is booked (Shiprocket can do this automatically when an AWB is assigned). Otherwise a customer could cancel a parcel that is already with the courier.
- The cancel runs in the background, so right after a cancel the order page says "we're cancelling your order". The notice appears only if the order is cancelled or was still cancellable, so a hand-edited URL can't show it on a shipped order.
- The storefront server now holds a broad Admin credential, not just order access. A leak would expose the whole store, so it is stored as a Vercel _sensitive_ variable and never logged. Moving to a dedicated app with only `read_orders`, `write_orders` and `read_customers` remains the recommended hardening, and only needs the two values changed.
- Previews must not point at the production store (existing safety guard). The DEV environment needs its own orders app, or leaves the feature off.
