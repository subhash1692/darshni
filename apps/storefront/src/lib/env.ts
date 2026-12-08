import "server-only";
import { z } from "zod";

/**
 * Environment validation. Fails fast with a readable message.
 * Server-only: this module holds the Shopify token, so it must never reach the browser.
 */

const schema = z
  .object({
    COMMERCE_PROVIDER: z.enum(["fixture", "shopify"]).default("fixture"),
    NEXT_PUBLIC_SITE_URL: z.url().optional(),
    NEXT_PUBLIC_ALLOW_INDEXING: z.enum(["true", "false"]).default("false"),
    VERCEL_ENV: z.enum(["development", "preview", "production"]).optional(),
    /** International format, digits only (e.g. 919876543210). Optional: hides WhatsApp help when unset. */
    WHATSAPP_NUMBER: z
      .string()
      .regex(/^[1-9]\d{9,14}$/, "must be digits only, with country code, e.g. 919876543210")
      .optional(),
    /** e.g. darshni.myshopify.com, or mock.shop for development. */
    SHOPIFY_STORE_DOMAIN: z
      .string()
      .regex(
        /^(mock\.shop|[a-z0-9][a-z0-9-]*\.myshopify\.com)$/,
        "must be <store>.myshopify.com or mock.shop",
      )
      .optional(),
    SHOPIFY_STOREFRONT_API_VERSION: z
      .string()
      .regex(/^\d{4}-(01|04|07|10)$/, "must be a quarterly version like 2026-10")
      .default("2026-10"),
    SHOPIFY_STOREFRONT_PRIVATE_TOKEN: z.string().min(20).optional(),
    SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: z.string().min(10).optional(),
    SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET: z.string().min(10).optional(),
    /** Encrypts session cookies. At least 32 characters; different per environment. */
    SESSION_SECRET: z.string().min(32, "must be at least 32 characters").optional(),
    /** Google Analytics 4 measurement id. Optional: no banner or tracking when unset (ADR-0014). */
    GA4_MEASUREMENT_ID: z
      .string()
      .regex(/^G-[A-Z0-9]{4,15}$/, "must look like G-XXXXXXXXXX")
      .optional(),
    /** Meta Pixel (dataset) id, digits only. Optional. */
    META_PIXEL_ID: z
      .string()
      .regex(/^\d{10,20}$/, "must be the numeric pixel id")
      .optional(),
    /** Admin app limited to orders scopes, for customer self-cancellation (ADR-0015). */
    SHOPIFY_ORDERS_CLIENT_ID: z.string().min(10).optional(),
    SHOPIFY_ORDERS_CLIENT_SECRET: z.string().min(10).optional(),
    /** Signs Shopify webhooks (shown in Settings → Notifications → Webhooks). */
    SHOPIFY_WEBHOOK_SECRET: z.string().min(16).optional(),
  })
  .superRefine((env, ctx) => {
    const accountKeys = [
      "SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID",
      "SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET",
      "SESSION_SECRET",
    ] as const;
    const someAccount =
      env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID || env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET;
    if (someAccount) {
      for (const key of accountKeys) {
        if (!env[key])
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "is required for customer accounts",
          });
      }
    }
    if (env.SHOPIFY_ORDERS_CLIENT_ID || env.SHOPIFY_ORDERS_CLIENT_SECRET) {
      for (const key of ["SHOPIFY_ORDERS_CLIENT_ID", "SHOPIFY_ORDERS_CLIENT_SECRET"] as const) {
        if (!env[key])
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "is required for order cancellation",
          });
      }
      if (!env.SHOPIFY_STORE_DOMAIN || env.SHOPIFY_STORE_DOMAIN === "mock.shop")
        ctx.addIssue({
          code: "custom",
          path: ["SHOPIFY_STORE_DOMAIN"],
          message: "must be a real store for order cancellation",
        });
    }
    if (env.COMMERCE_PROVIDER === "shopify") {
      if (!env.SHOPIFY_STORE_DOMAIN) {
        ctx.addIssue({
          code: "custom",
          path: ["SHOPIFY_STORE_DOMAIN"],
          message: "is required when COMMERCE_PROVIDER=shopify",
        });
      } else if (
        env.SHOPIFY_STORE_DOMAIN !== "mock.shop" &&
        !env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["SHOPIFY_STOREFRONT_PRIVATE_TOKEN"],
          message: "is required for a real Shopify store",
        });
      }
    }
    if (env.VERCEL_ENV && !env.NEXT_PUBLIC_SITE_URL) {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_SITE_URL"],
        message: "is required on Vercel deployments",
      });
    }
  });

export interface AppEnv {
  commerceProvider: "fixture" | "shopify";
  siteUrl: string;
  /** Only production may be indexed — enforced even if the flag is mis-set elsewhere. */
  allowIndexing: boolean;
  whatsappNumber: string | null;
  shopify: { storeDomain: string; apiVersion: string; privateToken: string | undefined } | null;
  /** Customer accounts (ADR-0011); null when not configured. */
  accounts: { clientId: string; clientSecret: string; sessionSecret: string } | null;
  /** Customer self-cancellation (ADR-0015); null when not configured. */
  orderCancel: { clientId: string; clientSecret: string } | null;
  shopifyWebhookSecret: string | null;
  /** Public tracker ids; loaded in the browser only after cookie consent. */
  analytics: { ga4Id: string | null; metaPixelId: string | null };
}

export function parseEnv(raw: Record<string, string | undefined>): AppEnv {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid environment configuration:\n${details.join("\n")}`);
  }
  const env = result.data;
  const isProductionDeploy = env.VERCEL_ENV === undefined || env.VERCEL_ENV === "production";
  return {
    commerceProvider: env.COMMERCE_PROVIDER,
    siteUrl: (env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
    allowIndexing: env.NEXT_PUBLIC_ALLOW_INDEXING === "true" && isProductionDeploy,
    whatsappNumber: env.WHATSAPP_NUMBER ?? null,
    shopify: env.SHOPIFY_STORE_DOMAIN
      ? {
          storeDomain: env.SHOPIFY_STORE_DOMAIN,
          apiVersion: env.SHOPIFY_STOREFRONT_API_VERSION,
          privateToken: env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN,
        }
      : null,
    accounts:
      env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID &&
      env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET &&
      env.SESSION_SECRET
        ? {
            clientId: env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID,
            clientSecret: env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET,
            sessionSecret: env.SESSION_SECRET,
          }
        : null,
    orderCancel:
      env.SHOPIFY_ORDERS_CLIENT_ID && env.SHOPIFY_ORDERS_CLIENT_SECRET
        ? { clientId: env.SHOPIFY_ORDERS_CLIENT_ID, clientSecret: env.SHOPIFY_ORDERS_CLIENT_SECRET }
        : null,
    shopifyWebhookSecret: env.SHOPIFY_WEBHOOK_SECRET ?? null,
    analytics: { ga4Id: env.GA4_MEASUREMENT_ID ?? null, metaPixelId: env.META_PIXEL_ID ?? null },
  };
}

export const env: AppEnv = parseEnv({
  COMMERCE_PROVIDER: process.env.COMMERCE_PROVIDER,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_ALLOW_INDEXING: process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  VERCEL_ENV: process.env.VERCEL_ENV,
  WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || undefined,
  SHOPIFY_STORE_DOMAIN: process.env.SHOPIFY_STORE_DOMAIN || undefined,
  SHOPIFY_STOREFRONT_API_VERSION: process.env.SHOPIFY_STOREFRONT_API_VERSION || undefined,
  SHOPIFY_STOREFRONT_PRIVATE_TOKEN: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || undefined,
  SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID || undefined,
  SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET:
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET || undefined,
  SESSION_SECRET: process.env.SESSION_SECRET || undefined,
  SHOPIFY_ORDERS_CLIENT_ID: process.env.SHOPIFY_ORDERS_CLIENT_ID || undefined,
  SHOPIFY_ORDERS_CLIENT_SECRET: process.env.SHOPIFY_ORDERS_CLIENT_SECRET || undefined,
  SHOPIFY_WEBHOOK_SECRET: process.env.SHOPIFY_WEBHOOK_SECRET || undefined,
  GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID || undefined,
  META_PIXEL_ID: process.env.META_PIXEL_ID || undefined,
});
