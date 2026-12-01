import { describe, expect, it, vi } from "vitest";
import { createCustomerAccountClient } from "./customer-account.ts";

const ok = (data: unknown) => new Response(JSON.stringify({ data }), { status: 200 });

describe("Customer Account API client", () => {
  it("sends the raw token (no Bearer) and maps the customer", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      ok({
        customer: {
          id: "gid://shopify/Customer/1",
          displayName: "Asha Rao",
          firstName: "Asha",
          lastName: "Rao",
          emailAddress: { emailAddress: "asha@example.com" },
          phoneNumber: null,
          defaultAddress: { id: "gid://shopify/CustomerAddress/9" },
          addresses: {
            nodes: [
              {
                id: "gid://shopify/CustomerAddress/9",
                formatted: null,
                firstName: "Asha",
                lastName: "Rao",
                company: null,
                address1: "1 MG Road",
                address2: null,
                city: "Pune",
                zoneCode: "MH",
                zip: "411001",
                territoryCode: "IN",
                phoneNumber: null,
              },
            ],
          },
          orders: {
            nodes: [
              {
                id: "gid://shopify/Order/5",
                name: "#1001",
                processedAt: "2026-11-01T00:00:00Z",
                cancelledAt: null,
                financialStatus: "PAID",
                fulfillmentStatus: "FULFILLED",
                totalPrice: { amount: "6490.0", currencyCode: "INR" },
              },
            ],
          },
        },
      }),
    );
    const api = createCustomerAccountClient(
      "https://shopify.com/1/account/customer/api/2026-10/graphql",
      "shcat_token",
      fetchMock,
    );
    const customer = await api.getCustomer();
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit & { headers: Record<string, string> };
    expect(init.headers.Authorization).toBe("shcat_token");
    expect(init.cache).toBe("no-store");
    expect(customer).toMatchObject({
      email: "asha@example.com",
      phone: null,
      defaultAddressId: "gid://shopify/CustomerAddress/9",
    });
    expect(customer.addresses[0]?.formatted).toEqual([]);
    expect(customer.recentOrders[0]?.total).toEqual({ amount: "6490.0", currencyCode: "INR" });
  });

  it("surfaces 401 so the app can refresh the session", async () => {
    const api = createCustomerAccountClient(
      "https://x",
      "t",
      vi.fn().mockResolvedValue(new Response("", { status: 401 })),
    );
    await expect(api.getCustomer()).rejects.toMatchObject({ status: 401 });
  });

  it("returns address user errors without throwing", async () => {
    const api = createCustomerAccountClient(
      "https://x",
      "t",
      vi.fn().mockResolvedValue(
        ok({
          customerAddressCreate: {
            customerAddress: null,
            userErrors: [{ field: ["address", "zip"], message: "Zip is invalid", code: "INVALID" }],
          },
        }),
      ),
    );
    const result = await api.createAddress(
      {
        firstName: "A",
        lastName: "R",
        address1: "1",
        city: "Pune",
        zoneCode: "MH",
        zip: "000000",
        territoryCode: "IN",
      },
      false,
    );
    expect(result).toEqual({ ok: false, errors: [{ field: "zip", message: "Zip is invalid" }] });
  });
});
