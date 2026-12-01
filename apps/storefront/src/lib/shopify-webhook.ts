import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Shopify webhook verification (ADR-0012). The X-Shopify-Hmac-SHA256 header is the base64
 * HMAC-SHA256 of the raw request body. Compared in constant time.
 */
export function verifyShopifyHmac(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  let received: Buffer;
  try {
    received = Buffer.from(header, "base64");
  } catch {
    return false;
  }
  return received.length === expected.length && timingSafeEqual(received, expected);
}

/** Which cached data each topic invalidates. Matches the tags set by the Shopify client. */
const TOPIC_TAGS: Record<string, string[]> = {
  "products/create": ["products"],
  "products/update": ["products"],
  "products/delete": ["products"],
  "inventory_levels/update": ["products"],
  "collections/create": ["collections"],
  "collections/update": ["collections"],
  "collections/delete": ["collections"],
};

export function tagsForTopic(topic: string | null): string[] {
  return topic ? (TOPIC_TAGS[topic] ?? []) : [];
}
