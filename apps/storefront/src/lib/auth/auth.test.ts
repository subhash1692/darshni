// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { pkceChallenge, randomString, seal, unseal } from "./crypto";
import {
  authorizeUrl,
  exchangeCode,
  logoutUrl,
  refreshTokens,
  safeReturnPath,
  validateIdToken,
  type TokenSet,
} from "./oauth";

const SECRET = "x".repeat(40);
const discovery = {
  authorization_endpoint: "https://shopify.com/authentication/1/oauth/authorize",
  token_endpoint: "https://shopify.com/authentication/1/oauth/token",
  end_session_endpoint: "https://shopify.com/authentication/1/logout",
  issuer: "https://shopify.com/authentication/1",
};
const config = {
  clientId: "client-123",
  clientSecret: "secret-456",
  redirectUri: "https://darshni.example/account/authorize",
  origin: "https://darshni.example",
};

const jwt = (claims: Record<string, unknown>) =>
  `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;
const nowSec = () => Math.floor(Date.now() / 1000);
const goodClaims = {
  iss: discovery.issuer,
  aud: config.clientId,
  exp: nowSec() + 600,
  nonce: "n1",
};

describe("sealed cookies", () => {
  it("round-trips and rejects tampering or the wrong secret", () => {
    const sealed = seal({ a: 1 }, SECRET);
    expect(unseal(sealed, SECRET)).toEqual({ a: 1 });
    expect(unseal(sealed, "y".repeat(40))).toBeNull();
    const [iv, tag, data] = sealed.split(".");
    expect(unseal(`${iv}.${tag}.${data}A`, SECRET)).toBeNull();
    expect(unseal("garbage", SECRET)).toBeNull();
    expect(unseal(undefined, SECRET)).toBeNull();
  });
});

describe("PKCE and authorize URL", () => {
  it("matches the RFC 7636 example challenge", () => {
    expect(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    );
    expect(randomString()).not.toBe(randomString());
  });

  it("includes state, nonce, scopes and an S256 challenge", () => {
    const url = new URL(
      authorizeUrl(discovery, config, { state: "s1", nonce: "n1", verifier: "v".repeat(43) }),
    );
    expect(url.origin + url.pathname).toBe(discovery.authorization_endpoint);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "client-123",
      response_type: "code",
      redirect_uri: config.redirectUri,
      scope: "openid email customer-account-api:full",
      state: "s1",
      nonce: "n1",
      code_challenge_method: "S256",
    });
  });
});

describe("id token validation", () => {
  it("accepts matching issuer, audience, nonce and expiry", () => {
    expect(() =>
      validateIdToken(jwt(goodClaims), {
        issuer: discovery.issuer,
        clientId: "client-123",
        nonce: "n1",
      }),
    ).not.toThrow();
  });

  it.each([
    ["issuer", { ...goodClaims, iss: "https://evil.example" }, /issuer/],
    ["audience", { ...goodClaims, aud: "someone-else" }, /audience/],
    ["nonce", { ...goodClaims, nonce: "n2" }, /nonce/],
    ["expiry", { ...goodClaims, exp: nowSec() - 3600 }, /expired/],
  ])("rejects a bad %s", (_, claims, error) => {
    expect(() =>
      validateIdToken(jwt(claims), {
        issuer: discovery.issuer,
        clientId: "client-123",
        nonce: "n1",
      }),
    ).toThrow(error);
  });
});

describe("token endpoint", () => {
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

  it("exchanges a code with Basic auth, Origin, User-Agent and the PKCE verifier", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      ok({
        access_token: "shcat_1",
        refresh_token: "shcrt_1",
        id_token: jwt(goodClaims),
        expires_in: 3600,
      }),
    );
    const tokens = await exchangeCode(
      discovery,
      config,
      { code: "c1", verifier: "v1", nonce: "n1" },
      fetchMock,
    );
    expect(tokens).toMatchObject({ accessToken: "shcat_1", refreshToken: "shcrt_1" });
    const [, init] = fetchMock.mock.calls[0] as [
      string,
      RequestInit & { headers: Record<string, string> },
    ];
    expect(init.headers.Authorization).toBe(
      `Basic ${Buffer.from("client-123:secret-456").toString("base64")}`,
    );
    expect(init.headers.Origin).toBe("https://darshni.example");
    expect(init.headers["User-Agent"]).toBeTruthy();
    expect(Object.fromEntries(new URLSearchParams(String(init.body)))).toMatchObject({
      grant_type: "authorization_code",
      code: "c1",
      code_verifier: "v1",
      redirect_uri: config.redirectUri,
    });
  });

  it("fails on a nonce mismatch or an error response", async () => {
    const badNonce = vi
      .fn()
      .mockResolvedValue(ok({ access_token: "a", id_token: jwt({ ...goodClaims, nonce: "x" }) }));
    await expect(
      exchangeCode(discovery, config, { code: "c", verifier: "v", nonce: "n1" }, badNonce),
    ).rejects.toThrow(/nonce/);
    const denied = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 }));
    await expect(
      exchangeCode(discovery, config, { code: "c", verifier: "v", nonce: "n1" }, denied),
    ).rejects.toThrow(/invalid_grant/);
  });

  it("refreshes and keeps the old refresh/id tokens when not rotated", async () => {
    const current: TokenSet = {
      accessToken: "old",
      refreshToken: "r1",
      idToken: "id1",
      expiresAt: 0,
    };
    const fetchMock = vi.fn().mockResolvedValue(ok({ access_token: "new", expires_in: 60 }));
    const next = await refreshTokens(discovery, config, current, fetchMock);
    expect(next).toMatchObject({ accessToken: "new", refreshToken: "r1", idToken: "id1" });
    expect(next.expiresAt).toBeGreaterThan(Date.now());
  });
});

describe("redirect safety", () => {
  it("allows only same-site relative paths", () => {
    expect(safeReturnPath("/account/orders/1")).toBe("/account/orders/1");
    for (const bad of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "",
      null,
      undefined,
    ]) {
      expect(safeReturnPath(bad)).toBe("/account");
    }
  });

  it("builds the Shopify logout URL with id_token_hint", () => {
    const url = new URL(logoutUrl(discovery, "id1", "https://darshni.example/"));
    expect(url.searchParams.get("id_token_hint")).toBe("id1");
    expect(url.searchParams.get("post_logout_redirect_uri")).toBe("https://darshni.example/");
  });
});
