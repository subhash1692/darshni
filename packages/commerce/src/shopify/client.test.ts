import { describe, expect, it, vi } from "vitest";
import { createShopifyClient, endpointFor, ShopifyError } from "./client.ts";

const config = {
  storeDomain: "darshni.myshopify.com",
  apiVersion: "2026-10",
  privateToken: "secret-token",
};
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe("endpointFor", () => {
  it("builds versioned store URLs and supports mock.shop", () => {
    expect(endpointFor(config)).toBe("https://darshni.myshopify.com/api/2026-10/graphql.json");
    expect(endpointFor({ storeDomain: "mock.shop", apiVersion: "2026-10" })).toBe(
      "https://mock.shop/api",
    );
  });
});

describe("createShopifyClient", () => {
  it("sends the private token, buyer IP and cache options", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ data: { shop: { name: "DARSHNI" } } }));
    const request = createShopifyClient(config, fetchMock);
    const data = await request<{ shop: { name: string } }>(
      "{ shop { name } }",
      {},
      { buyerIp: "1.2.3.4", tags: ["x"] },
    );
    expect(data.shop.name).toBe("DARSHNI");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit & {
      next?: unknown;
      headers: Record<string, string>;
    };
    expect(init.headers["Shopify-Storefront-Private-Token"]).toBe("secret-token");
    expect(init.headers["Shopify-Storefront-Buyer-IP"]).toBe("1.2.3.4");
    expect(init.next).toEqual({ revalidate: 300, tags: ["shopify", "x"] });
  });

  it("never sends a token to mock.shop", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ data: {} }));
    await createShopifyClient({ ...config, storeDomain: "mock.shop" }, fetchMock)("{ x }");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit & { headers: Record<string, string> };
    expect(init.headers["Shopify-Storefront-Private-Token"]).toBeUndefined();
  });

  it("never caches buyer-specific requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ data: {} }));
    await createShopifyClient(config, fetchMock)("{ x }", {}, { revalidate: false });
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit & { next?: unknown };
    expect(init.cache).toBe("no-store");
    expect(init.next).toBeUndefined();
  });

  it("retries once on 5xx and throttling, then succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(ok({ data: { ok: true } }));
    expect(await createShopifyClient(config, fetchMock)("{ ok }")).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("throws typed errors without leaking the token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(ok({ errors: [{ message: "Field 'nope' doesn't exist" }] }));
    const error = await createShopifyClient(config, fetchMock)("{ nope }").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ShopifyError);
    expect(String((error as Error).message)).toContain("nope");
    expect(String((error as Error).message)).not.toContain("secret-token");

    const unauthorized = vi.fn().mockResolvedValue(new Response("", { status: 401 }));
    await expect(createShopifyClient(config, unauthorized)("{ x }")).rejects.toMatchObject({
      status: 401,
    });
  });
});
