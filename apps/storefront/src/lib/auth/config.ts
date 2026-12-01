import "server-only";
import { env } from "@/lib/env";

export interface AuthConfig {
  storeDomain: string;
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  /** Our callback, registered in the Headless channel. */
  redirectUri: string;
  /** Sent as Origin on token requests; must be a registered JavaScript origin. */
  origin: string;
}

/** Null when customer accounts aren't configured (e.g. fixture mode). */
export function authConfig(): AuthConfig | null {
  const a = env.accounts;
  // Real customer accounts only alongside the real Shopify catalogue (never with sample data).
  if (
    !a ||
    env.commerceProvider !== "shopify" ||
    !env.shopify ||
    env.shopify.storeDomain === "mock.shop"
  )
    return null;
  return {
    storeDomain: env.shopify.storeDomain,
    clientId: a.clientId,
    clientSecret: a.clientSecret,
    sessionSecret: a.sessionSecret,
    redirectUri: `${env.siteUrl}/account/authorize`,
    origin: env.siteUrl,
  };
}

export interface Discovery {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
  issuer: string;
  graphql_api: string;
}

/** OpenID + Customer Account API discovery for the store (cached for a day). */
export async function discover(storeDomain: string): Promise<Discovery> {
  const get = async (path: string) => {
    const res = await fetch(`https://${storeDomain}/.well-known/${path}`, {
      next: { revalidate: 86_400 },
    });
    if (!res.ok) throw new Error(`Discovery failed for ${path}: HTTP ${res.status}`);
    return res.json() as Promise<Record<string, string>>;
  };
  const [oidc, api] = await Promise.all([get("openid-configuration"), get("customer-account-api")]);
  const required = [
    "authorization_endpoint",
    "token_endpoint",
    "end_session_endpoint",
    "issuer",
  ] as const;
  for (const key of required) if (!oidc[key]) throw new Error(`Discovery is missing ${key}`);
  if (!api.graphql_api) throw new Error("Discovery is missing graphql_api");
  return {
    authorization_endpoint: oidc.authorization_endpoint!,
    token_endpoint: oidc.token_endpoint!,
    end_session_endpoint: oidc.end_session_endpoint!,
    issuer: oidc.issuer!,
    graphql_api: api.graphql_api,
  };
}
