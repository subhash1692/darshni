import "server-only";
import {
  createCustomerAccountClient,
  ShopifyError,
  type CustomerAccountApi,
} from "@darshni/commerce/server";
import { redirect } from "next/navigation";
import { authConfig, discover } from "./config";
import { isExpired } from "./session";
import { readSession } from "./session";

export type AccountState =
  | { status: "unavailable" }
  | { status: "signed-out" }
  | { status: "signed-in"; api: CustomerAccountApi };

/**
 * Resolves the customer session for an account page. Expired sessions go through
 * /account/refresh (pages can't set cookies) and come back to `path`.
 */
export async function accountState(path: string): Promise<AccountState> {
  const config = authConfig();
  if (!config) return { status: "unavailable" };
  const session = await readSession(config);
  if (!session) return { status: "signed-out" };
  if (isExpired(session)) redirect(`/account/refresh?next=${encodeURIComponent(path)}`);
  const discovery = await discover(config.storeDomain);
  return {
    status: "signed-in",
    api: createCustomerAccountClient(discovery.graphql_api, session.accessToken),
  };
}

/** For pages that need a signed-in customer: otherwise go to sign-in (or the account landing). */
export async function requireAccount(path: string): Promise<CustomerAccountApi> {
  const state = await accountState(path);
  if (state.status === "unavailable") redirect("/account");
  if (state.status === "signed-out")
    redirect(`/account/login?returnTo=${encodeURIComponent(path)}`);
  return state.api;
}

/** A revoked or expired token surfaces as HTTP 401: refresh and retry the page. */
export function handleAccountError(error: unknown, path: string): never {
  if (error instanceof ShopifyError && error.status === 401)
    redirect(`/account/refresh?next=${encodeURIComponent(path)}`);
  throw error;
}

/** Shopify order ids are gids; URLs use only the numeric part. */
export const orderPath = (gid: string) => `/account/orders/${gid.split("/").pop()}`;
export const orderGid = (numeric: string) => `gid://shopify/Order/${numeric}`;
