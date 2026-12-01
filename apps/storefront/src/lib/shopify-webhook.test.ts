// @vitest-environment node
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { tagsForTopic, verifyShopifyHmac } from "./shopify-webhook";

const secret = "webhook-secret";
const body = JSON.stringify({ id: 1, title: "Silk Suit" });
const sign = (b: string, s = secret) => createHmac("sha256", s).update(b, "utf8").digest("base64");

describe("verifyShopifyHmac", () => {
  it("accepts a correct signature", () => {
    expect(verifyShopifyHmac(body, sign(body), secret)).toBe(true);
  });

  it("rejects a missing, wrong or tampered signature", () => {
    expect(verifyShopifyHmac(body, null, secret)).toBe(false);
    expect(verifyShopifyHmac(body, sign(body, "other-secret"), secret)).toBe(false);
    expect(verifyShopifyHmac(`${body} `, sign(body), secret)).toBe(false);
    expect(verifyShopifyHmac(body, "not-base64!!", secret)).toBe(false);
  });
});

describe("tagsForTopic", () => {
  it("maps catalogue topics to cache tags and ignores others", () => {
    expect(tagsForTopic("products/update")).toEqual(["products"]);
    expect(tagsForTopic("inventory_levels/update")).toEqual(["products"]);
    expect(tagsForTopic("collections/delete")).toEqual(["collections"]);
    expect(tagsForTopic("orders/create")).toEqual([]);
    expect(tagsForTopic(null)).toEqual([]);
  });
});
