import { NextResponse, type NextRequest } from "next/server";
import { authConfig, discover } from "@/lib/auth/config";
import { randomString } from "@/lib/auth/crypto";
import { authorizeUrl, safeReturnPath } from "@/lib/auth/oauth";
import { writeFlow } from "@/lib/auth/session";

/** Starts sign-in: stores state/nonce/PKCE verifier (sealed) and redirects to Shopify. */
export async function GET(request: NextRequest) {
  const config = authConfig();
  if (!config) return NextResponse.redirect(new URL("/account", request.url));
  const discovery = await discover(config.storeDomain);
  const flow = {
    state: randomString(),
    nonce: randomString(),
    verifier: randomString(48),
    returnTo: safeReturnPath(request.nextUrl.searchParams.get("returnTo")),
  };
  await writeFlow(config, flow);
  return NextResponse.redirect(authorizeUrl(discovery, config, flow));
}
