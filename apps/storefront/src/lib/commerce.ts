import "server-only";
import { getCommerceProvider } from "@darshni/commerce/server";
import { env } from "./env";

/** Server-side commerce access. Components never pick a provider themselves. */
export const commerce = getCommerceProvider(env.commerceProvider);
