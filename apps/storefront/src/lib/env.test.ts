import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("defaults to fixture mode and localhost with indexing off", () => {
    expect(parseEnv({})).toEqual({
      commerceProvider: "fixture",
      siteUrl: "http://localhost:3000",
      allowIndexing: false,
      whatsappNumber: null,
      shopify: null,
      accounts: null,
      orderCancel: null,
      shopifyWebhookSecret: null,
      analytics: { ga4Id: null, metaPixelId: null },
    });
  });

  it("requires a store and token for the Shopify provider", () => {
    expect(() => parseEnv({ COMMERCE_PROVIDER: "shopify" })).toThrow(/SHOPIFY_STORE_DOMAIN/);
    expect(() =>
      parseEnv({ COMMERCE_PROVIDER: "shopify", SHOPIFY_STORE_DOMAIN: "darshni.myshopify.com" }),
    ).toThrow(/SHOPIFY_STOREFRONT_PRIVATE_TOKEN/);
    expect(() => parseEnv({ SHOPIFY_STORE_DOMAIN: "evil.example.com" })).toThrow(
      /SHOPIFY_STORE_DOMAIN/,
    );
  });

  it("requires every customer-account setting once one is given", () => {
    expect(() => parseEnv({ SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: "client-id-123" })).toThrow(
      /SESSION_SECRET/,
    );
    expect(() =>
      parseEnv({
        SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: "client-id-123",
        SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET: "secret-123456",
        SESSION_SECRET: "too-short",
      }),
    ).toThrow(/at least 32/);
  });

  it("accepts mock.shop without a token and defaults the API version", () => {
    const env = parseEnv({ COMMERCE_PROVIDER: "shopify", SHOPIFY_STORE_DOMAIN: "mock.shop" });
    expect(env.shopify).toEqual({
      storeDomain: "mock.shop",
      apiVersion: "2026-10",
      privateToken: undefined,
    });
  });

  it("validates the WhatsApp number format", () => {
    expect(parseEnv({ WHATSAPP_NUMBER: "919876543210" }).whatsappNumber).toBe("919876543210");
    expect(() => parseEnv({ WHATSAPP_NUMBER: "+91 98765 43210" })).toThrow(/WHATSAPP_NUMBER/);
  });

  it("rejects unknown providers", () => {
    expect(() => parseEnv({ COMMERCE_PROVIDER: "magento" })).toThrow(/COMMERCE_PROVIDER/);
  });

  it("requires a site URL on Vercel", () => {
    expect(() => parseEnv({ VERCEL_ENV: "preview" })).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("never allows indexing on preview deployments", () => {
    const env = parseEnv({
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_SITE_URL: "https://dev.example.com/",
      NEXT_PUBLIC_ALLOW_INDEXING: "true",
    });
    expect(env.allowIndexing).toBe(false);
    expect(env.siteUrl).toBe("https://dev.example.com");
  });

  it("allows indexing on production only when the flag is set", () => {
    const base = { VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://darshni.example" };
    expect(parseEnv({ ...base, NEXT_PUBLIC_ALLOW_INDEXING: "true" }).allowIndexing).toBe(true);
    expect(parseEnv(base).allowIndexing).toBe(false);
  });

  it("validates optional analytics ids", () => {
    expect(parseEnv({}).analytics).toEqual({ ga4Id: null, metaPixelId: null });
    expect(
      parseEnv({ GA4_MEASUREMENT_ID: "G-6GT4RZE8MJ", META_PIXEL_ID: "1234567890123" }).analytics,
    ).toEqual({ ga4Id: "G-6GT4RZE8MJ", metaPixelId: "1234567890123" });
    expect(() => parseEnv({ GA4_MEASUREMENT_ID: "UA-1234-1" })).toThrow(/GA4_MEASUREMENT_ID/);
    expect(() => parseEnv({ META_PIXEL_ID: "abc" })).toThrow(/META_PIXEL_ID/);
  });

  it("enables order cancellation only with both keys and a real store", () => {
    expect(() => parseEnv({ SHOPIFY_ORDERS_CLIENT_ID: "orders-client-1" })).toThrow(
      /SHOPIFY_ORDERS_CLIENT_SECRET/,
    );
    expect(() =>
      parseEnv({
        SHOPIFY_ORDERS_CLIENT_ID: "orders-client-1",
        SHOPIFY_ORDERS_CLIENT_SECRET: "orders-secret-1",
        SHOPIFY_STORE_DOMAIN: "mock.shop",
      }),
    ).toThrow(/real store/);
    expect(
      parseEnv({
        SHOPIFY_ORDERS_CLIENT_ID: "orders-client-1",
        SHOPIFY_ORDERS_CLIENT_SECRET: "orders-secret-1",
        SHOPIFY_STORE_DOMAIN: "darshni.myshopify.com",
      }).orderCancel,
    ).toEqual({ clientId: "orders-client-1", clientSecret: "orders-secret-1" });
  });
});
