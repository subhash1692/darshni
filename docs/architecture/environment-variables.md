# Environment Variable Specification

Rules:

- Real values are never committed. `.env.example` holds names and safe placeholders only.
- Values are set per environment in Vercel (Development / Preview / Production) — never branch-controlled.
- Anything private is **server-only**: no `NEXT_PUBLIC_` prefix, read only in server code.
- The app validates env at startup and fails fast with a clear message.

## Phase 1

| Name                         | Scope  | Required                                              | Local                   | DEV / Preview                   | PROD              | Notes                                                                                                        |
| ---------------------------- | ------ | ----------------------------------------------------- | ----------------------- | ------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `COMMERCE_PROVIDER`          | server | yes                                                   | `fixture`               | `fixture` → `shopify` (Phase 3) | `shopify`         | Selects data provider.                                                                                       |
| `NEXT_PUBLIC_SITE_URL`       | public | on Vercel (local defaults to `http://localhost:3000`) | `http://localhost:3000` | DEV domain                      | Production domain | Canonical URLs, sitemap, Open Graph.                                                                         |
| `NEXT_PUBLIC_ALLOW_INDEXING` | public | no (default `false`)                                  | `false`                 | `false`                         | `true`            | Only production may be indexed. Ignored (forced off) when `VERCEL_ENV` is not `production`.                  |
| `WHATSAPP_NUMBER`            | server | no                                                    | unset                   | business number                 | business number   | WhatsApp help link on product pages. Digits only with country code (e.g. `919876543210`). Hidden when unset. |

## Reserved for Phase 3 (documented now, not used yet)

| Name                                 | Scope          | Notes                                                                                        |
| ------------------------------------ | -------------- | -------------------------------------------------------------------------------------------- |
| `SHOPIFY_STORE_DOMAIN`               | server         | e.g. `darshni-dev.myshopify.com`. Dev store for Local/DEV/Preview; live store for PROD only. |
| `SHOPIFY_STOREFRONT_API_VERSION`     | server         | Pinned quarterly version (e.g. `YYYY-MM`). Verify against Shopify docs when set.             |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN`   | server, secret | Storefront API private access token, used from server only.                                  |
| `SHOPIFY_REVALIDATION_SECRET`        | server, secret | Verifies Shopify webhooks that trigger cache revalidation.                                   |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | server         | Customer Account API (OAuth). Exact set to be confirmed against Shopify docs.                |

Admin API credentials are not planned. If ever required, server-only and documented in an ADR first.

## Safety guard (Phase 3)

When the Shopify provider is added: when `VERCEL_ENV !== "production"`, the app refuses to start if `SHOPIFY_STORE_DOMAIN` matches the production store domain. This stops previews from creating real orders.
