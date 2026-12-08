/**
 * Customer self-cancellation of unshipped orders (ADR-0015). Server-only.
 *
 * The Customer Account API has no cancel mutation, so the cancel itself uses the Admin API
 * (`orderCancel`) through a dedicated app limited to orders scopes, authenticated with the
 * client-credentials grant. Callers must first prove ownership through the customer's own
 * session; this module re-checks ownership and shipping state on the Admin side before acting.
 */
import type { OrderDetail } from "../customer.ts";
import { ShopifyError } from "./client.ts";

export interface OrderCancelConfig {
  /** `<store>.myshopify.com` — never mock.shop. */
  storeDomain: string;
  apiVersion: string;
  clientId: string;
  clientSecret: string;
}

export type CancelOutcome =
  | { ok: true }
  | {
      ok: false;
      /** `unconfirmed`: the cancel request may have reached Shopify, but no answer came back. */
      reason:
        "not-found" | "not-owner" | "already-cancelled" | "shipped" | "failed" | "unconfirmed";
      message?: string;
    };

export interface CancelRequest {
  /** Order gid, e.g. gid://shopify/Order/123. */
  orderId: string;
  /** The signed-in customer's gid, from their Customer Account session. */
  customerId: string;
  /** Free text kept on the order for staff; not shown to the customer. */
  staffNote: string;
}

export interface OrderCanceller {
  cancel(request: CancelRequest): Promise<CancelOutcome>;
}

/** A fulfillment that was later cancelled never left with a courier. */
const isLive = (f: { status: string | null }) => f.status !== "CANCELLED";

/**
 * Whether the customer may cancel this order themselves: not already cancelled and nothing
 * handed to a courier yet. Staff must mark an order fulfilled when the pickup is booked.
 */
export function isCancellable(
  order: Pick<OrderDetail, "cancelledAt" | "fulfillmentStatus" | "fulfillments">,
): boolean {
  return (
    order.cancelledAt === null &&
    order.fulfillmentStatus === "UNFULFILLED" &&
    !order.fulfillments.some(isLive)
  );
}

const ORDER_GID = /^gid:\/\/shopify\/Order\/\d{1,20}$/;
const CUSTOMER_GID = /^gid:\/\/shopify\/Customer\/\d{1,20}$/;
const TIMEOUT_MS = 10_000;
/** Refresh the access token this long before Shopify says it expires. */
const EXPIRY_MARGIN_MS = 60_000;
/** Shopify cancels in a background job; a repeat request inside this window is a duplicate. */
const RECENT_MS = 10 * 60_000;
const JOB_POLLS = 3;
const JOB_POLL_MS = 700;

const ORDER_STATE = `
  query OrderState($id: ID!) {
    order(id: $id) {
      id
      cancelledAt
      displayFulfillmentStatus
      displayFinancialStatus
      customer { id }
      fulfillments(first: 10) { status }
    }
  }
`;

const ORDER_CANCEL = `
  mutation CustomerCancel($orderId: ID!, $refund: OrderCancelRefundMethodInput, $note: String) {
    orderCancel(
      orderId: $orderId
      reason: CUSTOMER
      restock: true
      notifyCustomer: true
      refundMethod: $refund
      staffNote: $note
    ) {
      job { id done }
      orderCancelUserErrors { field message code }
    }
  }
`;

const JOB = `query CancelJob($id: ID!) { job(id: $id) { id done } }`;

/**
 * Only an unpaid order (cash on delivery: PENDING) has nothing to refund. Anything else, including
 * an authorisation that may be captured at any moment, is refunded to the original payment method;
 * Shopify voids what was never captured.
 */
const needsRefund = (financialStatus: string | null) => financialStatus !== "PENDING";

interface OrderState {
  id: string;
  cancelledAt: string | null;
  displayFulfillmentStatus: string;
  displayFinancialStatus: string | null;
  customer: { id: string } | null;
  fulfillments: Array<{ status: string | null }>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function createOrderCanceller(
  config: OrderCancelConfig,
  fetchImpl: typeof fetch = fetch,
  wait: (ms: number) => Promise<unknown> = sleep,
): OrderCanceller {
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(config.storeDomain))
    throw new Error("Order cancellation needs a real <store>.myshopify.com domain");

  const base = `https://${config.storeDomain}/admin`;
  let cached: { token: string; expiresAt: number } | null = null;
  let inflight: Promise<string> | null = null;
  const recent = new Map<string, number>();

  async function fetchToken(): Promise<string> {
    const res = await fetchImpl(`${base}/oauth/access_token`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: config.clientId,
        client_secret: config.clientSecret,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok)
      throw new ShopifyError(`Admin token request failed with HTTP ${res.status}`, res.status);
    const body = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!body.access_token) throw new ShopifyError("Admin token response had no access token");
    const lifetimeMs = (body.expires_in ?? 3600) * 1000;
    cached = {
      token: body.access_token,
      expiresAt: Date.now() + Math.max(lifetimeMs - EXPIRY_MARGIN_MS, 0),
    };
    return cached.token;
  }

  /** One token request at a time, shared by concurrent callers. */
  function accessToken(): Promise<string> {
    if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.token);
    inflight ??= fetchToken().finally(() => {
      inflight = null;
    });
    return inflight;
  }

  async function admin<T>(
    query: string,
    variables: Record<string, unknown>,
    retried = false,
  ): Promise<T> {
    const res = await fetchImpl(`${base}/api/${config.apiVersion}/graphql.json`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": await accessToken(),
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 401 && !retried) {
      cached = null;
      return admin<T>(query, variables, true);
    }
    if (!res.ok) throw new ShopifyError(`Admin API responded with HTTP ${res.status}`, res.status);
    const body = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
    if (body.errors?.length)
      throw new ShopifyError(`Admin API error: ${body.errors.map((e) => e.message).join("; ")}`);
    if (!body.data) throw new ShopifyError("Admin API returned no data");
    return body.data;
  }

  function recentlyCancelled(orderId: string): boolean {
    const now = Date.now();
    for (const [id, at] of recent) if (now - at > RECENT_MS) recent.delete(id);
    return recent.has(orderId);
  }

  /** Give Shopify's background job a moment; an unfinished job is logged for staff to check. */
  async function awaitJob(job: { id: string; done: boolean } | null, orderId: string) {
    if (!job || job.done) return;
    for (let i = 0; i < JOB_POLLS; i++) {
      await wait(JOB_POLL_MS);
      const { job: current } = await admin<{ job: { done: boolean } | null }>(JOB, {
        id: job.id,
      }).catch(() => ({ job: null }));
      if (current?.done) return;
    }
    console.warn(`[order-cancel] job ${job.id} for ${orderId} not finished yet; check the order`);
  }

  return {
    async cancel({ orderId, customerId, staffNote }) {
      if (!ORDER_GID.test(orderId) || !CUSTOMER_GID.test(customerId))
        return { ok: false, reason: "not-found" };

      const { order } = await admin<{ order: OrderState | null }>(ORDER_STATE, { id: orderId });
      if (!order) return { ok: false, reason: "not-found" };
      if (order.customer?.id !== customerId) return { ok: false, reason: "not-owner" };
      if (order.cancelledAt || recentlyCancelled(orderId))
        return { ok: false, reason: "already-cancelled" };
      if (order.displayFulfillmentStatus !== "UNFULFILLED" || order.fulfillments.some(isLive))
        return { ok: false, reason: "shipped" };

      let data: {
        orderCancel: {
          job: { id: string; done: boolean } | null;
          orderCancelUserErrors: Array<{ message: string; code: string | null }>;
        };
      };
      try {
        data = await admin(ORDER_CANCEL, {
          orderId,
          refund: needsRefund(order.displayFinancialStatus)
            ? { originalPaymentMethodsRefund: true }
            : null,
          note: staffNote.slice(0, 500),
        });
      } catch (error) {
        return {
          ok: false,
          reason: "unconfirmed",
          message: error instanceof Error ? error.message : String(error),
        };
      }
      const errors = data.orderCancel.orderCancelUserErrors;
      if (errors.length > 0)
        return { ok: false, reason: "failed", message: errors.map((e) => e.message).join(" ") };

      recent.set(orderId, Date.now());
      await awaitJob(data.orderCancel.job, orderId);
      return { ok: true };
    },
  };
}
