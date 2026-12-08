import "server-only";
import { createOrderCanceller, type OrderCanceller } from "@darshni/commerce/server";
import { env } from "./env";

let canceller: OrderCanceller | null | undefined;

/**
 * The Admin-side canceller (ADR-0015), or null when order cancellation isn't configured.
 * Kept for the life of the server instance so its access token is reused.
 */
export function orderCanceller(): OrderCanceller | null {
  if (canceller !== undefined) return canceller;
  canceller =
    env.orderCancel && env.shopify && env.shopify.storeDomain !== "mock.shop"
      ? createOrderCanceller({
          storeDomain: env.shopify.storeDomain,
          apiVersion: env.shopify.apiVersion,
          clientId: env.orderCancel.clientId,
          clientSecret: env.orderCancel.clientSecret,
        })
      : null;
  return canceller;
}

/** Reasons a customer can pick; the label is kept on the order as a staff note. */
export const CANCEL_REASONS = {
  "ordered-by-mistake": "Ordered by mistake",
  "wrong-size": "Wrong size or colour",
  "found-elsewhere": "Found a better price elsewhere",
  "delivery-time": "Delivery takes too long",
  other: "Other reason",
} as const;

export type CancelReason = keyof typeof CANCEL_REASONS;
