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

## Shopify (Phase 3)

| Name                                 | Scope              | Required                   | Notes                                                                                                                                                                                                                                                                                                   |
| ------------------------------------ | ------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SHOPIFY_STORE_DOMAIN`               | server             | when provider is `shopify` | `<store>.myshopify.com`, or `mock.shop` for a public demo catalogue. Validated format.                                                                                                                                                                                                                  |
| `SHOPIFY_STOREFRONT_API_VERSION`     | server             | no (default `2026-10`)     | Pinned quarterly version. Review each quarter; Shopify supports a version for 12 months.                                                                                                                                                                                                                |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN`   | server, **secret** | for a real store           | Headless → Storefront API → private access token. Never sent to mock.shop or any other host. Verified absent from the build output.                                                                                                                                                                     |
| `SHOPIFY_REVALIDATION_SECRET`        | server, secret     | Phase 3d                   | Verifies webhooks that trigger cache revalidation.                                                                                                                                                                                                                                                      |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | server             | Phase 3c                   | Customer Account API (OAuth). Exact set confirmed against Shopify docs in 3c.                                                                                                                                                                                                                           |
| `SHOPIFY_ORDERS_CLIENT_ID`           | server             | no                         | Customer order cancellation (ADR-0015). Currently the `darshni-ops` app's credentials (owner's choice); a dedicated app with only `read_orders`, `write_orders`, `read_customers` is the recommended hardening. Uses `SHOPIFY_STOREFRONT_API_VERSION` for the Admin API too. Feature hidden when unset. |
| `SHOPIFY_ORDERS_CLIENT_SECRET`       | server, **secret** | with the client id         | Client-credentials grant for that app. Never in source; per environment in Vercel.                                                                                                                                                                                                                      |

Admin API access from the storefront is used only for customer order cancellation (ADR-0015). Any other Admin use needs its own ADR first.

## Safety guard (Phase 3)

When the Shopify provider is added: when `VERCEL_ENV !== "production"`, the app refuses to start if `SHOPIFY_STORE_DOMAIN` matches the production store domain. This stops previews from creating real orders.
