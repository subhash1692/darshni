import { NextResponse, type NextRequest } from "next/server";
import { authConfig, discover } from "@/lib/auth/config";
import { exchangeCode } from "@/lib/auth/oauth";
import { takeFlow, writeSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

/** OAuth callback: checks state, exchanges the code (PKCE), validates the id_token, stores the session. */
export async function GET(request: NextRequest) {
  const config = authConfig();
  const home = (path: string) => NextResponse.redirect(new URL(path, env.siteUrl));
  if (!config) return home("/account");

  const params = request.nextUrl.searchParams;
  const flow = await takeFlow(config);
  if (params.get("error")) return home("/account?error=denied");
  const code = params.get("code");
  if (!flow || !code || params.get("state") !== flow.state) return home("/account?error=state");

  try {
    const discovery = await discover(config.storeDomain);
    const tokens = await exchangeCode(discovery, config, {
      code,
      verifier: flow.verifier,
      nonce: flow.nonce,
    });
    await writeSession(config, tokens);
    return home(flow.returnTo);
  } catch (error) {
    console.error("Customer sign-in failed:", (error as Error).message);
    return home("/account?error=signin");
  }
}
