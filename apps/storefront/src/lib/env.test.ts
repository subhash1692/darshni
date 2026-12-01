import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("defaults to fixture mode and localhost with indexing off", () => {
    expect(parseEnv({})).toEqual({
      commerceProvider: "fixture",
      siteUrl: "http://localhost:3000",
      allowIndexing: false,
    });
  });

  it("rejects unknown providers", () => {
    expect(() => parseEnv({ COMMERCE_PROVIDER: "magento" })).toThrow(/COMMERCE_PROVIDER/);
  });

  it("requires a site URL on Vercel", () => {
    expect(() => parseEnv({ VERCEL_ENV: "preview" })).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("never allows indexing on preview deployments", () => {
    const env = parseEnv({
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_SITE_URL: "https://dev.example.com/",
      NEXT_PUBLIC_ALLOW_INDEXING: "true",
    });
    expect(env.allowIndexing).toBe(false);
    expect(env.siteUrl).toBe("https://dev.example.com");
  });

  it("allows indexing on production only when the flag is set", () => {
    const base = { VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://darshni.example" };
    expect(parseEnv({ ...base, NEXT_PUBLIC_ALLOW_INDEXING: "true" }).allowIndexing).toBe(true);
    expect(parseEnv(base).allowIndexing).toBe(false);
  });
});
