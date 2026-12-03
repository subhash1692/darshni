import { NextResponse, type NextRequest } from "next/server";
import { authConfig, discover } from "@/lib/auth/config";
import { refreshTokens, safeReturnPath } from "@/lib/auth/oauth";
import { clearSession, readSession, writeSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

/** Refreshes an expired session, then returns to a validated relative path. */
export async function GET(request: NextRequest) {
  const next = safeReturnPath(request.nextUrl.searchParams.get("next"));
  const config = authConfig();
  if (!config) return NextResponse.redirect(new URL("/account", env.siteUrl));
  const session = await readSession(config);
  if (!session?.refreshToken) {
    await clearSession();
    return NextResponse.redirect(
      new URL(`/account/login?returnTo=${encodeURIComponent(next)}`, env.siteUrl),
    );
  }
  try {
    const discovery = await discover(config.storeDomain);
    await writeSession(config, await refreshTokens(discovery, config, session));
    return NextResponse.redirect(new URL(next, env.siteUrl));
  } catch (error) {
    console.error("Customer session refresh failed:", (error as Error).message);
    await clearSession();
    return NextResponse.redirect(
      new URL(`/account/login?returnTo=${encodeURIComponent(next)}`, env.siteUrl),
    );
  }
}
