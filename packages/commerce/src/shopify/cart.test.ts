import { describe, expect, it } from "vitest";
import { mapPayload } from "./cart.ts";

describe("mapPayload", () => {
  it("turns a real-store userError into an error notice", () => {
    // Captured from the DARSHNI store (2026-10) for an unknown variant.
    const result = mapPayload({
      cart: null,
      userErrors: [
        {
          code: "INVALID",
          field: null,
          message: "The merchandise with id gid://shopify/ProductVariant/1 does not exist.",
        },
      ],
      warnings: [],
    });
    expect(result.cart).toBeNull();
    expect(result.notices).toEqual([
      {
        kind: "error",
        code: "INVALID",
        message: "The merchandise with id gid://shopify/ProductVariant/1 does not exist.",
      },
    ]);
  });

  it("keeps stock warnings linked to their line", () => {
    const result = mapPayload({
      cart: null,
      userErrors: [],
      warnings: [
        {
          code: "MERCHANDISE_NOT_ENOUGH_STOCK",
          message: "Only 2 left",
          target: "gid://shopify/CartLine/9",
        },
      ],
    });
    expect(result.notices[0]).toMatchObject({
      kind: "warning",
      lineId: "gid://shopify/CartLine/9",
    });
  });
});
