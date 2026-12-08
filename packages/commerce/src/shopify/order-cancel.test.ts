import { describe, expect, it, vi } from "vitest";
import { createOrderCanceller, isCancellable } from "./order-cancel.ts";

const config = {
  storeDomain: "darshni-test.myshopify.com",
  apiVersion: "2026-10",
  clientId: "orders-client-id",
  clientSecret: "orders-client-secret",
};
const ORDER = "gid://shopify/Order/1005";
const CUSTOMER = "gid://shopify/Customer/42";
const request = { orderId: ORDER, customerId: CUSTOMER, staffNote: "Reason: Wrong size" };
const noWait = () => Promise.resolve();

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function orderState(overrides: Record<string, unknown> = {}) {
  return {
    data: {
      order: {
        id: ORDER,
        cancelledAt: null,
        displayFulfillmentStatus: "UNFULFILLED",
        displayFinancialStatus: "PENDING",
        customer: { id: CUSTOMER },
        fulfillments: [],
        ...overrides,
      },
    },
  };
}

const cancelled = (done = true) => ({
  data: {
    orderCancel: { job: { id: "gid://shopify/Job/1", done }, orderCancelUserErrors: [] },
  },
});

type Reply = unknown | Response | Error;

/** Fake Shopify: answers the token endpoint itself, GraphQL calls from the queue. */
function fakeShopify(...graphql: Reply[]) {
  const calls: Array<{ url: string; body: string; headers: Record<string, string> }> = [];
  const queue = [...graphql];
  let tokens = 0;
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    calls.push({
      url: u,
      body: String(init?.body ?? ""),
      headers: (init?.headers ?? {}) as Record<string, string>,
    });
    if (u.endsWith("/admin/oauth/access_token"))
      return json({ access_token: `admin-token-${++tokens}`, expires_in: 86399 });
    const next = queue.shift();
    if (next instanceof Error) throw next;
    if (next instanceof Response) return next;
    return json(next);
  });
  const graphqlBodies = () =>
    calls
      .filter((c) => c.url.endsWith("/graphql.json"))
      .map((c) => JSON.parse(c.body) as { query: string; variables: Record<string, unknown> });
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls, graphqlBodies };
}

const mutationOf = (bodies: Array<{ query: string; variables: Record<string, unknown> }>) =>
  bodies.find((b) => b.query.includes("orderCancel("));

describe("isCancellable", () => {
  const base = { cancelledAt: null, fulfillmentStatus: "UNFULFILLED", fulfillments: [] };
  const fulfillment = (status: string) => ({
    id: "f",
    status,
    latestShipmentStatus: null,
    tracking: [],
  });

  it("allows an open, unshipped order", () => expect(isCancellable(base)).toBe(true));

  it("refuses cancelled, shipped or in-progress orders", () => {
    expect(isCancellable({ ...base, cancelledAt: "2026-12-08T04:16:23Z" })).toBe(false);
    for (const status of [
      "FULFILLED",
      "PARTIALLY_FULFILLED",
      "IN_PROGRESS",
      "ON_HOLD",
      "SCHEDULED",
    ])
      expect(isCancellable({ ...base, fulfillmentStatus: status })).toBe(false);
    expect(isCancellable({ ...base, fulfillments: [fulfillment("SUCCESS")] })).toBe(false);
  });

  it("ignores a fulfillment that was itself cancelled", () => {
    expect(isCancellable({ ...base, fulfillments: [fulfillment("CANCELLED")] })).toBe(true);
  });
});

describe("createOrderCanceller", () => {
  it("refuses anything but a real myshopify.com store", () => {
    expect(() => createOrderCanceller({ ...config, storeDomain: "mock.shop" })).toThrow();
    expect(() => createOrderCanceller({ ...config, storeDomain: "evil.example.com" })).toThrow();
  });

  it("cancels an unpaid COD order with restock and a customer email, without a refund", async () => {
    const { fetchImpl, calls, graphqlBodies } = fakeShopify(orderState(), cancelled());
    const result = await createOrderCanceller(config, fetchImpl, noWait).cancel(request);
    expect(result).toEqual({ ok: true });

    expect(calls[0]?.url).toBe("https://darshni-test.myshopify.com/admin/oauth/access_token");
    expect(calls[0]?.body).toContain("grant_type=client_credentials");
    expect(calls[2]?.headers["X-Shopify-Access-Token"]).toBe("admin-token-1");

    const mutation = mutationOf(graphqlBodies());
    expect(mutation?.query).toMatch(/reason: CUSTOMER/);
    expect(mutation?.query).toMatch(/restock: true/);
    expect(mutation?.query).toMatch(/notifyCustomer: true/);
    expect(mutation?.variables).toMatchObject({
      orderId: ORDER,
      refund: null,
      note: request.staffNote,
    });
  });

  it("refunds anything that may have been captured, to the original payment method", async () => {
    for (const status of ["PAID", "PARTIALLY_PAID", "AUTHORIZED", "PARTIALLY_REFUNDED"]) {
      const { fetchImpl, graphqlBodies } = fakeShopify(
        orderState({ displayFinancialStatus: status }),
        cancelled(),
      );
      await createOrderCanceller(config, fetchImpl, noWait).cancel(request);
      expect(mutationOf(graphqlBodies())?.variables.refund).toEqual({
        originalPaymentMethodsRefund: true,
      });
    }
  });

  it("never cancels someone else's order, or a guest order", async () => {
    for (const customer of [{ id: "gid://shopify/Customer/99" }, null]) {
      const { fetchImpl, graphqlBodies } = fakeShopify(orderState({ customer }));
      expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toEqual({
        ok: false,
        reason: "not-owner",
      });
      expect(mutationOf(graphqlBodies())).toBeUndefined();
    }
  });

  it("re-checks on the Admin side: shipped or cancelled orders are left alone", async () => {
    for (const [overrides, reason] of [
      [{ displayFulfillmentStatus: "FULFILLED" }, "shipped"],
      [{ displayFulfillmentStatus: "IN_PROGRESS" }, "shipped"],
      [{ fulfillments: [{ status: "SUCCESS" }] }, "shipped"],
      [{ cancelledAt: "2026-12-08T04:16:23Z" }, "already-cancelled"],
    ] as const) {
      const { fetchImpl, graphqlBodies } = fakeShopify(orderState(overrides));
      expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toEqual({
        ok: false,
        reason,
      });
      expect(mutationOf(graphqlBodies())).toBeUndefined();
    }
  });

  it("treats a repeat while Shopify is still cancelling as already cancelled", async () => {
    const { fetchImpl, graphqlBodies } = fakeShopify(orderState(), cancelled(), orderState());
    const canceller = createOrderCanceller(config, fetchImpl, noWait);
    expect(await canceller.cancel(request)).toEqual({ ok: true });
    expect(await canceller.cancel(request)).toEqual({ ok: false, reason: "already-cancelled" });
    expect(graphqlBodies().filter((b) => b.query.includes("orderCancel("))).toHaveLength(1);
  });

  it("rejects malformed ids without calling Shopify", async () => {
    const { fetchImpl, calls } = fakeShopify();
    const canceller = createOrderCanceller(config, fetchImpl, noWait);
    expect(await canceller.cancel({ ...request, orderId: "gid://shopify/Order/1;drop" })).toEqual({
      ok: false,
      reason: "not-found",
    });
    expect(await canceller.cancel({ ...request, customerId: "" })).toEqual({
      ok: false,
      reason: "not-found",
    });
    expect(calls).toHaveLength(0);
  });

  it("trims the staff note to 500 characters", async () => {
    const { fetchImpl, graphqlBodies } = fakeShopify(orderState(), cancelled());
    await createOrderCanceller(config, fetchImpl, noWait).cancel({
      ...request,
      staffNote: "x".repeat(900),
    });
    expect(String(mutationOf(graphqlBodies())?.variables.note)).toHaveLength(500);
  });

  it("reports Shopify's own refusal", async () => {
    const { fetchImpl } = fakeShopify(orderState(), {
      data: {
        orderCancel: {
          job: null,
          orderCancelUserErrors: [{ message: "Order has pending payments", code: null }],
        },
      },
    });
    expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toEqual({
      ok: false,
      reason: "failed",
      message: "Order has pending payments",
    });
  });

  it("says 'unconfirmed', not 'failed', when the cancel request gets no answer", async () => {
    const { fetchImpl } = fakeShopify(orderState(), new Error("timeout"));
    expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toMatchObject({
      ok: false,
      reason: "unconfirmed",
    });
  });

  it("throws when the order can't be read, so nothing is cancelled blind", async () => {
    const errors = fakeShopify({ errors: [{ message: "Access denied for customer field" }] });
    await expect(
      createOrderCanceller(config, errors.fetchImpl, noWait).cancel(request),
    ).rejects.toThrow(/Access denied/);

    const down = fakeShopify(json({}, 503));
    await expect(
      createOrderCanceller(config, down.fetchImpl, noWait).cancel(request),
    ).rejects.toThrow(/HTTP 503/);
  });

  it("fails cleanly when the token request is refused", async () => {
    const fetchImpl = vi.fn(async () => json({ error: "invalid_client" }, 401));
    await expect(
      createOrderCanceller(config, fetchImpl as unknown as typeof fetch, noWait).cancel(request),
    ).rejects.toThrow(/token request failed with HTTP 401/);
  });

  it("gets a fresh token and retries once after a 401", async () => {
    const { fetchImpl, calls } = fakeShopify(json({}, 401), orderState(), cancelled());
    expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toEqual({
      ok: true,
    });
    expect(calls.filter((c) => c.url.endsWith("/oauth/access_token"))).toHaveLength(2);
    expect(calls.at(-1)?.headers["X-Shopify-Access-Token"]).toBe("admin-token-2");
  });

  it("reuses the access token across cancels", async () => {
    const other = { ...request, orderId: "gid://shopify/Order/1006" };
    const { fetchImpl, calls } = fakeShopify(orderState(), cancelled(), orderState(), cancelled());
    const canceller = createOrderCanceller(config, fetchImpl, noWait);
    await canceller.cancel(request);
    await canceller.cancel(other);
    expect(calls.filter((c) => c.url.endsWith("/oauth/access_token"))).toHaveLength(1);
  });

  it("waits for an unfinished background job and warns if it is still running", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const pending = { data: { job: { id: "gid://shopify/Job/1", done: false } } };
    const { fetchImpl, graphqlBodies } = fakeShopify(
      orderState(),
      cancelled(false),
      pending,
      pending,
      pending,
    );
    expect(await createOrderCanceller(config, fetchImpl, noWait).cancel(request)).toEqual({
      ok: true,
    });
    expect(graphqlBodies().filter((b) => b.query.includes("job(id:"))).toHaveLength(3);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/not finished/));
    warn.mockRestore();
  });

  it("stops waiting as soon as the job is done", async () => {
    const { fetchImpl, graphqlBodies } = fakeShopify(orderState(), cancelled(false), {
      data: { job: { id: "gid://shopify/Job/1", done: true } },
    });
    await createOrderCanceller(config, fetchImpl, noWait).cancel(request);
    expect(graphqlBodies().filter((b) => b.query.includes("job(id:"))).toHaveLength(1);
  });
});
