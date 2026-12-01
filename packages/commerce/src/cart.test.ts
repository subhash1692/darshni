import { describe, expect, it } from "vitest";
import { cartIsPurchasable } from "./cart.ts";
import { fixtureCart as cart } from "./fixtures/cart.ts";
import { sampleProducts } from "./fixtures/products.ts";

const variant = (handle: string, size: string) => {
  const v = sampleProducts
    .find((p) => p.handle === handle)
    ?.variants.find((x) => x.title.startsWith(size));
  if (!v) throw new Error(`${handle} ${size}`);
  return v;
};

describe("fixture cart", () => {
  it("adds, merges and prices lines from catalogue data", async () => {
    const v = variant("burgundy-velvet-straight-suit", "M");
    const created = await cart.create([{ variantId: v.id, quantity: 1 }]);
    const id = created.cart?.id ?? "";
    const added = await cart.addLines(id, [{ variantId: v.id, quantity: 2 }]);
    expect(added.cart?.lines).toHaveLength(1);
    expect(added.cart?.totalQuantity).toBe(3);
    expect(added.cart?.cost.subtotal.amount).toBe("26970.0");
    expect(added.cart && cartIsPurchasable(added.cart)).toBe(true);
  });

  it("clamps to stock with a warning and rejects sold-out sizes", async () => {
    const created = await cart.create([
      { variantId: variant("burgundy-velvet-straight-suit", "L").id, quantity: 9 },
    ]);
    expect(created.cart?.totalQuantity).toBe(5);
    expect(created.notices[0]?.code).toBe("MERCHANDISE_NOT_ENOUGH_STOCK");

    const soldOut = await cart.create([
      { variantId: variant("charcoal-georgette-palazzo-suit", "XS").id, quantity: 1 },
    ]);
    expect(soldOut.cart?.lines).toHaveLength(0);
    expect(soldOut.notices[0]).toMatchObject({ kind: "error", code: "MERCHANDISE_OUT_OF_STOCK" });
  });

  it("updates, removes and applies discount codes", async () => {
    const created = await cart.create([
      { variantId: variant("sage-mul-cotton-kurta-set", "S").id, quantity: 1 },
    ]);
    const id = created.cart?.id ?? "";
    const lineId = created.cart?.lines[0]?.id ?? "";

    const discounted = await cart.updateDiscountCodes(id, ["sample10", "BOGUS"]);
    expect(discounted.cart?.discountCodes).toEqual([
      { code: "SAMPLE10", applicable: true },
      { code: "BOGUS", applicable: false },
    ]);
    expect(discounted.cart?.cost.total.amount).toBe("2691.0");
    expect(discounted.notices.map((n) => n.code)).toEqual(["DISCOUNT_NOT_FOUND"]);

    expect((await cart.updateLines(id, [{ id: lineId, quantity: 0 }])).cart?.lines).toHaveLength(0);
  });

  it("reports an expired cart", async () => {
    expect(await cart.get("nope")).toBeNull();
    const result = await cart.addLines("nope", []);
    expect(result.cart).toBeNull();
    expect(result.notices[0]?.kind).toBe("error");
  });

  it("is not purchasable when empty", async () => {
    const created = await cart.create([]);
    expect(created.cart && cartIsPurchasable(created.cart)).toBe(false);
  });
});
