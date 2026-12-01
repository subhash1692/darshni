import "server-only";
import { cookies } from "next/headers";
import type { AuthConfig } from "./config";
import { seal, unseal } from "./crypto";
import type { TokenSet } from "./oauth";

const SESSION = "darshni_session";
const FLOW = "darshni_oauth";
const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export interface OAuthFlow {
  state: string;
  nonce: string;
  verifier: string;
  returnTo: string;
}

export async function readSession(c: AuthConfig): Promise<TokenSet | null> {
  return unseal<TokenSet>((await cookies()).get(SESSION)?.value, c.sessionSecret);
}

/** Route Handlers and Server Actions only. */
export async function writeSession(c: AuthConfig, tokens: TokenSet) {
  (await cookies()).set(SESSION, seal(tokens, c.sessionSecret), {
    ...base,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION);
}

export async function writeFlow(c: AuthConfig, flow: OAuthFlow) {
  (await cookies()).set(FLOW, seal(flow, c.sessionSecret), { ...base, maxAge: 600 });
}

export async function takeFlow(c: AuthConfig): Promise<OAuthFlow | null> {
  const jar = await cookies();
  const flow = unseal<OAuthFlow>(jar.get(FLOW)?.value, c.sessionSecret);
  jar.delete(FLOW);
  return flow;
}

/** Treat tokens as expired a minute early to avoid racing the expiry. */
export const isExpired = (t: TokenSet, now = Date.now()) => t.expiresAt - 60_000 <= now;
