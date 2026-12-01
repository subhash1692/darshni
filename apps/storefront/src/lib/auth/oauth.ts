import "server-only";
import type { AuthConfig, Discovery } from "./config";
import { pkceChallenge } from "./crypto";

export const SCOPES = "openid email customer-account-api:full";

export interface TokenSet {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  /** Epoch milliseconds. */
  expiresAt: number;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

export function authorizeUrl(
  d: Pick<Discovery, "authorization_endpoint">,
  c: Pick<AuthConfig, "clientId" | "redirectUri">,
  p: { state: string; nonce: string; verifier: string },
): string {
  const url = new URL(d.authorization_endpoint);
  url.search = new URLSearchParams({
    client_id: c.clientId,
    response_type: "code",
    redirect_uri: c.redirectUri,
    scope: SCOPES,
    state: p.state,
    nonce: p.nonce,
    code_challenge: pkceChallenge(p.verifier),
    code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

async function tokenRequest(
  d: Pick<Discovery, "token_endpoint">,
  c: Pick<AuthConfig, "clientId" | "clientSecret" | "origin">,
  body: Record<string, string>,
  fetchImpl: typeof fetch,
): Promise<TokenResponse> {
  const res = await fetchImpl(d.token_endpoint, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${c.clientId}:${c.clientSecret}`).toString("base64")}`,
      // Shopify requires a registered Origin and a User-Agent on token requests.
      Origin: c.origin,
      "User-Agent": "darshni-storefront",
    },
    body: new URLSearchParams({ client_id: c.clientId, ...body }).toString(),
  });
  const json = (await res.json().catch(() => ({}))) as TokenResponse;
  if (!res.ok || json.error) {
    throw new Error(
      `Token request failed (HTTP ${res.status}): ${json.error ?? "unknown"} ${json.error_description ?? ""}`.trim(),
    );
  }
  return json;
}

function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const part = jwt.split(".")[1];
  if (!part) throw new Error("Malformed id_token");
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as Record<string, unknown>;
}

/**
 * The id_token comes straight from the token endpoint over TLS, so (OIDC Core 3.1.3.7)
 * we check issuer, audience, expiry and nonce rather than the signature.
 */
export function validateIdToken(
  idToken: string,
  expected: { issuer: string; clientId: string; nonce?: string | undefined },
  now = Date.now(),
) {
  const claims = decodeJwtPayload(idToken);
  if (claims.iss !== expected.issuer) throw new Error("id_token issuer mismatch");
  const aud = claims.aud;
  if (!(aud === expected.clientId || (Array.isArray(aud) && aud.includes(expected.clientId)))) {
    throw new Error("id_token audience mismatch");
  }
  if (typeof claims.exp !== "number" || claims.exp * 1000 < now - 60_000)
    throw new Error("id_token expired");
  if (expected.nonce !== undefined && claims.nonce !== expected.nonce)
    throw new Error("id_token nonce mismatch");
  return claims;
}

function toTokenSet(t: TokenResponse, previous?: TokenSet): TokenSet {
  if (!t.access_token) throw new Error("Token response had no access_token");
  return {
    accessToken: t.access_token,
    refreshToken: t.refresh_token ?? previous?.refreshToken ?? "",
    idToken: t.id_token ?? previous?.idToken ?? "",
    expiresAt: Date.now() + (t.expires_in ?? 3600) * 1000,
  };
}

export async function exchangeCode(
  d: Pick<Discovery, "token_endpoint" | "issuer">,
  c: Pick<AuthConfig, "clientId" | "clientSecret" | "origin" | "redirectUri">,
  p: { code: string; verifier: string; nonce: string },
  fetchImpl: typeof fetch = fetch,
): Promise<TokenSet> {
  const t = await tokenRequest(
    d,
    c,
    {
      grant_type: "authorization_code",
      code: p.code,
      redirect_uri: c.redirectUri,
      code_verifier: p.verifier,
    },
    fetchImpl,
  );
  if (!t.id_token) throw new Error("Token response had no id_token");
  validateIdToken(t.id_token, { issuer: d.issuer, clientId: c.clientId, nonce: p.nonce });
  return toTokenSet(t);
}

export async function refreshTokens(
  d: Pick<Discovery, "token_endpoint">,
  c: Pick<AuthConfig, "clientId" | "clientSecret" | "origin">,
  current: TokenSet,
  fetchImpl: typeof fetch = fetch,
): Promise<TokenSet> {
  const t = await tokenRequest(
    d,
    c,
    { grant_type: "refresh_token", refresh_token: current.refreshToken },
    fetchImpl,
  );
  return toTokenSet(t, current);
}

export function logoutUrl(
  d: Pick<Discovery, "end_session_endpoint">,
  idToken: string,
  postLogoutRedirectUri: string,
): string {
  const url = new URL(d.end_session_endpoint);
  url.search = new URLSearchParams({
    id_token_hint: idToken,
    post_logout_redirect_uri: postLogoutRedirectUri,
  }).toString();
  return url.toString();
}

/** Only same-site relative paths are allowed as post-login destinations (no open redirects). */
export function safeReturnPath(value: string | null | undefined, fallback = "/account"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return fallback;
  return value;
}
