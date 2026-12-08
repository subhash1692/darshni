import { ShopifyError } from "@darshni/commerce/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getOrder: vi.fn(),
  getCustomer: vi.fn(),
  cancel: vi.fn(),
  canceller: true,
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
  revalidatePath: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("./auth/account", () => ({
  requireAccount: vi.fn(async () => ({ getOrder: mocks.getOrder, getCustomer: mocks.getCustomer })),
  orderGid: (n: string) => `gid://shopify/Order/${n}`,
  handleAccountError: (_e: unknown, path: string) =>
    mocks.redirect(`/account/refresh?next=${path}`),
}));
vi.mock("./order-cancel", () => ({
  CANCEL_REASONS: { "wrong-size": "Wrong size or colour", other: "Other reason" },
  orderCanceller: () => (mocks.canceller ? { cancel: mocks.cancel } : null),
}));

const { cancelOrder } = await import("./order-actions");

const form = (values: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
};
const valid = form({ id: "1005", reason: "wrong-size" });
const openOrder = {
  id: "gid://shopify/Order/1005",
  cancelledAt: null,
  fulfillmentStatus: "UNFULFILLED",
  fulfillments: [],
};

describe("cancelOrder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.canceller = true;
    mocks.getOrder.mockResolvedValue(openOrder);
    mocks.getCustomer.mockResolvedValue({ id: "gid://shopify/Customer/42" });
    mocks.cancel.mockResolvedValue({ ok: true });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("rejects bad input before touching Shopify", async () => {
    for (const values of [
      { id: "1005" },
      { id: "abc", reason: "wrong-size" },
      { id: "1005", reason: "free-text" },
    ]) {
      expect(await cancelOrder(null, form(values))).toEqual({
        error: "Please choose a reason for cancelling.",
      });
    }
    expect(mocks.getOrder).not.toHaveBeenCalled();
  });

  it("explains when online cancellation is switched off", async () => {
    mocks.canceller = false;
    expect((await cancelOrder(null, valid)).error).toMatch(/isn't available/);
  });

  it("cancels the customer's own order with their id and reason, then shows the notice", async () => {
    await expect(cancelOrder(null, valid)).rejects.toThrow(
      "REDIRECT /account/orders/1005?cancelled=1",
    );
    expect(mocks.cancel).toHaveBeenCalledWith({
      orderId: "gid://shopify/Order/1005",
      customerId: "gid://shopify/Customer/42",
      staffNote: "Cancelled by the customer on the website. Reason: Wrong size or colour",
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/account/orders/1005");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/account");
  });

  it("refuses orders the session can't see, already cancelled or shipped", async () => {
    mocks.getOrder.mockResolvedValueOnce(null);
    expect((await cancelOrder(null, valid)).error).toMatch(/couldn't find/);
    mocks.getOrder.mockResolvedValueOnce({ ...openOrder, cancelledAt: "2026-12-08T00:00:00Z" });
    expect((await cancelOrder(null, valid)).error).toMatch(/already cancelled/);
    mocks.getOrder.mockResolvedValueOnce({ ...openOrder, fulfillmentStatus: "FULFILLED" });
    expect((await cancelOrder(null, valid)).error).toMatch(/handed to our courier/);
    expect(mocks.cancel).not.toHaveBeenCalled();
  });

  it("maps each Admin-side outcome to a clear message", async () => {
    const cases: Array<[unknown, RegExp]> = [
      [{ ok: false, reason: "already-cancelled" }, /already cancelled/],
      [{ ok: false, reason: "shipped" }, /handed to our courier/],
      [{ ok: false, reason: "not-owner" }, /couldn't find/],
      [{ ok: false, reason: "failed", message: "x" }, /contact us and we'll help/],
      [{ ok: false, reason: "unconfirmed", message: "timeout" }, /couldn't confirm/],
    ];
    for (const [outcome, message] of cases) {
      mocks.cancel.mockResolvedValueOnce(outcome);
      expect((await cancelOrder(null, valid)).error).toMatch(message);
    }
  });

  it("shows a friendly error, not an error page, when Shopify is down", async () => {
    mocks.getOrder.mockRejectedValueOnce(new ShopifyError("HTTP 503", 503));
    expect((await cancelOrder(null, valid)).error).toMatch(/was not cancelled/);
    mocks.cancel.mockRejectedValueOnce(new Error("token request failed"));
    expect((await cancelOrder(null, valid)).error).toMatch(/was not cancelled/);
  });

  it("sends an expired session through refresh", async () => {
    mocks.getOrder.mockRejectedValueOnce(new ShopifyError("HTTP 401", 401));
    await expect(cancelOrder(null, valid)).rejects.toThrow("REDIRECT /account/refresh");
  });
});
