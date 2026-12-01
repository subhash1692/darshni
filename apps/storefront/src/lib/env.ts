import { z } from "zod";

/**
 * Environment validation. Fails fast with a readable message.
 * Server-only values are read in lib/commerce.ts (guarded by "server-only").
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
  })
  .superRefine((env, ctx) => {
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
  };
}

export const env: AppEnv = parseEnv({
  COMMERCE_PROVIDER: process.env.COMMERCE_PROVIDER,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_ALLOW_INDEXING: process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  VERCEL_ENV: process.env.VERCEL_ENV,
  WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || undefined,
});
