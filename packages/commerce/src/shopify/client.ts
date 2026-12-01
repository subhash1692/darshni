/**
 * Minimal Shopify Storefront API client (ADR-0009). Server-only: it holds the private token.
 */

export interface ShopifyConfig {
  /** e.g. "darshni.myshopify.com", or "mock.shop" for development. */
  storeDomain: string;
  /** Pinned quarterly version, e.g. "2026-10". */
  apiVersion: string;
  /** Storefront API private token. Not needed for mock.shop. */
  privateToken?: string | undefined;
  /** Default cache lifetime for catalogue reads, in seconds. */
  revalidateSeconds?: number | undefined;
}

export interface RequestOptions {
  /** Cache tags for later revalidation (Next.js data cache). */
  tags?: string[];
  /** Seconds to cache; `false` = never cache (buyer-specific requests). */
  revalidate?: number | false;
  /** Buyer IP for buyer-specific requests (cart, accounts). */
  buyerIp?: string | undefined;
}

export class ShopifyError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ShopifyError";
  }
}

const TIMEOUT_MS = 10_000;

export function endpointFor(config: Pick<ShopifyConfig, "storeDomain" | "apiVersion">): string {
  return config.storeDomain === "mock.shop"
    ? "https://mock.shop/api"
    : `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;
}

type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message: string; extensions?: { code?: string } }>;
};

/** Next.js extends fetch with a `next` option; harmless elsewhere. */
type NextRequestInit = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } };

export type ShopifyRequest = <T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: RequestOptions,
) => Promise<T>;

export function createShopifyClient(
  config: ShopifyConfig,
  fetchImpl: typeof fetch = fetch,
): ShopifyRequest {
  const endpoint = endpointFor(config);

  return async function request<T>(
    query: string,
    variables: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    // mock.shop rejects tokens, and a store token must never be sent anywhere but its own store.
    if (config.privateToken && config.storeDomain !== "mock.shop") {
      headers["Shopify-Storefront-Private-Token"] = config.privateToken;
    }
    if (options.buyerIp) headers["Shopify-Storefront-Buyer-IP"] = options.buyerIp;

    const revalidate = options.revalidate ?? config.revalidateSeconds ?? 300;
    const init: NextRequestInit = {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
      ...(revalidate === false
        ? { cache: "no-store" }
        : { next: { revalidate, tags: ["shopify", ...(options.tags ?? [])] } }),
    };

    for (let attempt = 0; ; attempt++) {
      let res: Response;
      try {
        res = await fetchImpl(endpoint, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch (error) {
        if (attempt === 0) continue;
        throw new ShopifyError(`Shopify request failed: ${(error as Error).message}`);
      }

      const retryable = res.status === 429 || res.status >= 500;
      if (retryable && attempt === 0) {
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }
      if (!res.ok)
        throw new ShopifyError(
          `Shopify Storefront API responded with HTTP ${res.status}`,
          res.status,
        );

      const body = (await res.json()) as GraphQLResponse<T>;
      if (body.errors?.length) {
        const throttled = body.errors.some((e) => e.extensions?.code === "THROTTLED");
        if (throttled && attempt === 0) {
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        throw new ShopifyError(
          `Shopify GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`,
        );
      }
      if (!body.data) throw new ShopifyError("Shopify returned no data");
      return body.data;
    }
  };
}
