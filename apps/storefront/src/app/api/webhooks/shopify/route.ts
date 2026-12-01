import { revalidateTag } from "next/cache";
import { env } from "@/lib/env";
import { tagsForTopic, verifyShopifyHmac } from "@/lib/shopify-webhook";

const MAX_BODY_BYTES = 1_000_000;

/**
 * Shopify webhooks → cache revalidation (ADR-0012). Verifies the HMAC on the raw body,
 * checks the shop, and marks tagged catalogue data stale. Revalidation is idempotent, so
 * duplicate or out-of-order deliveries are harmless. Responds fast (Shopify allows 5 s).
 */
export async function POST(request: Request) {
  const secret = env.shopifyWebhookSecret;
  if (!secret) return new Response("Webhooks not configured", { status: 404 });

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return new Response("Payload too large", { status: 413 });
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return new Response("Payload too large", { status: 413 });

  if (!verifyShopifyHmac(raw, request.headers.get("x-shopify-hmac-sha256"), secret)) {
    return new Response("Invalid signature", { status: 401 });
  }
  const shop = request.headers.get("x-shopify-shop-domain");
  if (env.shopify && shop && shop !== env.shopify.storeDomain) {
    return new Response("Unknown shop", { status: 401 });
  }

  const topic = request.headers.get("x-shopify-topic");
  const tags = tagsForTopic(topic);
  for (const tag of tags) revalidateTag(tag, "max");
  // Log identifiers only — never the payload (it may contain store data).
  console.info(
    `[webhook] ${topic ?? "unknown"} ${request.headers.get("x-shopify-webhook-id") ?? ""} → ${tags.join(",") || "ignored"}`,
  );
  return Response.json({ ok: true, revalidated: tags });
}
