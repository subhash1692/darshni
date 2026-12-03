import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_KEY } from "./consent";
import {
  numericId,
  resetTrackingForTests,
  toGa4,
  toMeta,
  track,
  trackersReady,
  type AnalyticsEvent,
} from "./events";

const suit = { id: "8123", name: "Ladies Suit", variant: "M", price: 5000, quantity: 2 };
const addToCart: AnalyticsEvent = { name: "add_to_cart", currency: "INR", item: suit };

describe("numericId", () => {
  it("takes the number from a Shopify gid and keeps other ids", () => {
    expect(numericId("gid://shopify/Product/8123")).toBe("8123");
    expect(numericId("fixture-1")).toBe("fixture-1");
  });
});

describe("toGa4", () => {
  it("maps add to bag to GA4 add_to_cart with value = price × quantity", () => {
    expect(toGa4(addToCart)).toEqual([
      "add_to_cart",
      {
        currency: "INR",
        value: 10000,
        items: [
          {
            item_id: "8123",
            item_name: "Ladies Suit",
            item_brand: "DARSHNI",
            item_variant: "M",
            price: 5000,
            quantity: 2,
          },
        ],
      },
    ]);
  });

  it("indexes and caps list items", () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ id: `${i}`, name: `P${i}`, price: 1 }));
    const [name, params] = toGa4({
      name: "view_item_list",
      listId: "all",
      listName: "All",
      items,
    })!;
    expect(name).toBe("view_item_list");
    const sent = params.items as { index: number }[];
    expect(sent).toHaveLength(24);
    expect(sent[3]?.index).toBe(3);
  });
});

describe("toMeta", () => {
  it("maps to Meta standard events and skips list views", () => {
    expect(toMeta(addToCart)?.[0]).toBe("AddToCart");
    expect(toMeta(addToCart)?.[1]).toMatchObject({ value: 10000, currency: "INR" });
    expect(toMeta({ name: "search", term: "silk", resultCount: 3 })).toEqual([
      "Search",
      { search_string: "silk" },
    ]);
    expect(toMeta({ name: "view_item_list", listId: "a", listName: "A", items: [] })).toBeNull();
  });
});

describe("track", () => {
  beforeEach(() => {
    resetTrackingForTests();
    window.localStorage.clear();
    window.gtag = vi.fn<(...args: unknown[]) => void>();
    window.fbq = vi.fn<(...args: unknown[]) => void>();
  });
  afterEach(() => {
    delete window.gtag;
    delete window.fbq;
  });

  it("sends nothing without consent", () => {
    track(addToCart);
    window.localStorage.setItem(CONSENT_KEY, "denied");
    track(addToCart);
    expect(window.gtag).not.toHaveBeenCalled();
    expect(window.fbq).not.toHaveBeenCalled();
  });

  it("leaves searches to GA4 enhanced measurement", () => {
    expect(toGa4({ name: "search", term: "silk", resultCount: 3 })).toBeNull();
  });

  it("holds events until the trackers are ready, then sends them in order", () => {
    window.localStorage.setItem(CONSENT_KEY, "granted");
    track(addToCart);
    expect(window.gtag).not.toHaveBeenCalled();
    trackersReady();
    expect(window.gtag).toHaveBeenCalledWith("event", "add_to_cart", expect.any(Object));
  });

  it("sends to both trackers after consent", () => {
    window.localStorage.setItem(CONSENT_KEY, "granted");
    trackersReady();
    track(addToCart);
    expect(window.gtag).toHaveBeenCalledWith("event", "add_to_cart", expect.any(Object));
    expect(window.fbq).toHaveBeenCalledWith("track", "AddToCart", expect.any(Object));
  });
});
