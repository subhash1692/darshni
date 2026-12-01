import { NextResponse, type NextRequest } from "next/server";
import { authConfig, discover } from "@/lib/auth/config";
import { logoutUrl } from "@/lib/auth/oauth";
import { clearSession, readSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

/** Sign out (POST only, same-origin): clears our session and ends the Shopify session. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(env.siteUrl).origin) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const config = authConfig();
  const session = config ? await readSession(config) : null;
  await clearSession();
  if (!config || !session?.idToken) return NextResponse.redirect(new URL("/", env.siteUrl), 303);
  const discovery = await discover(config.storeDomain);
  return NextResponse.redirect(logoutUrl(discovery, session.idToken, `${env.siteUrl}/`), 303);
}
