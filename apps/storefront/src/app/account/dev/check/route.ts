import { CUSTOMER_ACCOUNT_DOCUMENTS as docs } from "@darshni/commerce/server";
import { authConfig, discover } from "@/lib/auth/config";
import { readSession } from "@/lib/auth/session";

/**
 * Development only: validates our Customer Account API documents against the live schema
 * using the signed-in session. Reports only GraphQL errors, never customer data. Mutations
 * use a non-existent address id, so nothing is changed.
 */
export async function GET() {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const config = authConfig();
  const session = config ? await readSession(config) : null;
  if (!config || !session) return Response.json({ error: "Sign in first" }, { status: 401 });
  const { graphql_api } = await discover(config.storeDomain);
  const fakeAddress = "gid://shopify/CustomerAddress/1";
  const checks: Array<[string, string, Record<string, unknown>]> = [
    ["customer", docs.CUSTOMER_QUERY, {}],
    ["order", docs.ORDER_QUERY, { id: "gid://shopify/Order/1" }],
    ["addressUpdate", docs.UPDATE, { id: fakeAddress, address: { city: "Check" }, default: false }],
    ["addressDelete", docs.DELETE, { id: fakeAddress }],
  ];
  const results: Record<string, string[] | "ok"> = {};
  for (const [name, query, variables] of checks) {
    const res = await fetch(graphql_api, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: session.accessToken,
        "User-Agent": "darshni-storefront",
      },
      body: JSON.stringify({ query, variables }),
    });
    const body = (await res.json().catch(() => ({}))) as { errors?: Array<{ message: string }> };
    results[name] = body.errors?.length
      ? body.errors.map((e) => e.message)
      : res.ok
        ? "ok"
        : [`HTTP ${res.status}`];
  }
  console.log("[account schema check]", JSON.stringify(results));
  return Response.json(results);
}
