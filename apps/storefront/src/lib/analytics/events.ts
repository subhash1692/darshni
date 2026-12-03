"use client";

import { consent } from "./consent";

/**
 * Storefront analytics events (ADR-0014). Browse events up to "add to bag" are sent from
 * here; checkout and purchase happen on Shopify's checkout and are reported by the
 * Google & YouTube (and later Facebook & Instagram) apps, so they are never sent twice.
 *
 * Only ids, titles and prices are sent — never customer details.
 */
export interface AnalyticsItem {
  /** Shopify numeric product id (or the fixture id). */
  id: string;
  name: string;
  variant?: string | undefined;
  price: number;
  quantity?: number | undefined;
}

export type AnalyticsEvent =
  | { name: "view_item"; currency: string; item: AnalyticsItem }
  | { name: "view_item_list"; listId: string; listName: string; items: AnalyticsItem[] }
  | { name: "search"; term: string; resultCount: number }
  | { name: "add_to_wishlist"; item: Pick<AnalyticsItem, "id" | "name"> }
  | { name: "add_to_cart"; currency: string; item: AnalyticsItem };

/** "gid://shopify/Product/123" → "123"; other ids are kept as they are. */
export function numericId(gid: string): string {
  return gid.split("/").pop() ?? gid;
}

type Params = Record<string, unknown>;

const gaItem = (
  item: Partial<AnalyticsItem> & Pick<AnalyticsItem, "id" | "name">,
  index?: number,
) => ({
  item_id: item.id,
  item_name: item.name,
  item_brand: "DARSHNI",
  ...(item.variant ? { item_variant: item.variant } : {}),
  ...(item.price !== undefined ? { price: item.price } : {}),
  ...(item.quantity !== undefined ? { quantity: item.quantity } : {}),
  ...(index !== undefined ? { index } : {}),
});

/**
 * GA4 recommended e-commerce events. Lists are capped to keep payloads small. Searches are
 * left to GA4's enhanced measurement (view_search_results), so they aren't counted twice.
 */
export function toGa4(event: AnalyticsEvent): [string, Params] | null {
  switch (event.name) {
    case "view_item":
      return [
        "view_item",
        { currency: event.currency, value: event.item.price, items: [gaItem(event.item)] },
      ];
    case "view_item_list":
      return [
        "view_item_list",
        {
          item_list_id: event.listId,
          item_list_name: event.listName,
          items: event.items.slice(0, 24).map((item, i) => gaItem(item, i)),
        },
      ];
    case "search":
      return null;
    case "add_to_wishlist":
      return ["add_to_wishlist", { items: [gaItem(event.item)] }];
    case "add_to_cart": {
      const qty = event.item.quantity ?? 1;
      return [
        "add_to_cart",
        { currency: event.currency, value: event.item.price * qty, items: [gaItem(event.item)] },
      ];
    }
  }
}

/** Meta Pixel standard events; null where Meta has no matching standard event. */
export function toMeta(event: AnalyticsEvent): [string, Params] | null {
  switch (event.name) {
    case "view_item":
      return [
        "ViewContent",
        {
          content_ids: [event.item.id],
          content_name: event.item.name,
          content_type: "product",
          currency: event.currency,
          value: event.item.price,
        },
      ];
    case "search":
      return ["Search", { search_string: event.term }];
    case "add_to_wishlist":
      return [
        "AddToWishlist",
        { content_ids: [event.item.id], content_name: event.item.name, content_type: "product" },
      ];
    case "add_to_cart": {
      const qty = event.item.quantity ?? 1;
      return [
        "AddToCart",
        {
          content_ids: [event.item.id],
          content_name: event.item.name,
          content_type: "product",
          contents: [{ id: event.item.id, quantity: qty }],
          currency: event.currency,
          value: event.item.price * qty,
        },
      ];
    }
    case "view_item_list":
      return null;
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[] };
  }
}

let ready = false;
const pending: AnalyticsEvent[] = [];

function send(event: AnalyticsEvent) {
  const ga = toGa4(event);
  if (ga && window.gtag) window.gtag("event", ...ga);
  const meta = toMeta(event);
  if (meta && window.fbq) window.fbq("track", ...meta);
}

/**
 * Sends an event — only after consent. Events raised before the trackers are set up (a page
 * renders its events in the same moment the visitor accepts) wait until trackersReady().
 */
export function track(event: AnalyticsEvent) {
  if (typeof window === "undefined" || !consent.granted()) return;
  if (ready) send(event);
  else if (pending.length < 20) pending.push(event);
}

/** Called once the trackers are configured; flushes waiting events in order. */
export function trackersReady() {
  ready = true;
  pending.splice(0).forEach((event) => {
    if (consent.granted()) send(event);
  });
}

/** Test helper: back to the initial, not-ready state. */
export function resetTrackingForTests() {
  ready = false;
  pending.length = 0;
}
