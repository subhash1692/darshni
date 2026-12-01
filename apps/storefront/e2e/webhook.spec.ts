import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

const SECRET = "e2e-webhook-secret-not-real";
const body = JSON.stringify({ id: 123, title: "Updated product" });
const sign = (b: string) => createHmac("sha256", SECRET).update(b, "utf8").digest("base64");

test.describe("Shopify webhook endpoint", () => {
  test.skip(({ isMobile }) => isMobile, "API test; one project is enough");

  test("rejects unsigned and wrongly signed requests", async ({ request }) => {
    const unsigned = await request.post("/api/webhooks/shopify", {
      data: body,
      headers: { "x-shopify-topic": "products/update" },
    });
    expect(unsigned.status()).toBe(401);
    const wrong = await request.post("/api/webhooks/shopify", {
      data: body,
      headers: { "x-shopify-topic": "products/update", "x-shopify-hmac-sha256": sign(`${body}x`) },
    });
    expect(wrong.status()).toBe(401);
  });

  test("revalidates the catalogue for a signed product update", async ({ request }) => {
    const res = await request.post("/api/webhooks/shopify", {
      data: body,
      headers: {
        "content-type": "application/json",
        "x-shopify-topic": "products/update",
        "x-shopify-hmac-sha256": sign(body),
        "x-shopify-webhook-id": "e2e-1",
      },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ok: true, revalidated: ["products"] });
  });

  test("acknowledges but ignores topics it doesn't use", async ({ request }) => {
    const res = await request.post("/api/webhooks/shopify", {
      data: body,
      headers: { "x-shopify-topic": "orders/create", "x-shopify-hmac-sha256": sign(body) },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).revalidated).toEqual([]);
  });
});
