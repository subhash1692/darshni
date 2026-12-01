import { describe, expect, it, vi } from "vitest";
import { optional } from "./resilience";

describe("optional", () => {
  it("returns the value when the work succeeds", async () => {
    expect(await optional(Promise.resolve([1]), [], "x")).toEqual([1]);
  });

  it("logs and returns the fallback when the work fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await optional(Promise.reject(new Error("Shopify down")), [], "menu")).toEqual([]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining("menu: Shopify down"));
    log.mockRestore();
  });
});
