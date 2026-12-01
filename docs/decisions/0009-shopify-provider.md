# ADR-0009: Shopify Storefront provider

Status: Accepted

## Context

Phase 3 connects the storefront to Shopify. Facts verified against shopify.dev and by running the queries against the live API (version `2026-10`) and mock.shop on 2026-12-01:

- Endpoint `https://{shop}.myshopify.com/api/{version}/graphql.json`, POST only.
- Server-side private token header `Shopify-Storefront-Private-Token`. Requests made for a buyer should send `Shopify-Storefront-Buyer-IP`; requests not tied to a buyer (builds, cached catalogue reads) need not.
- Collection products accept `filters` (`available`, `price`, `variantOption`, `productMetafield`, …), OR within a group and AND across groups. Returned filter values carry `input` as a JSON string. Filters other than availability and price must be enabled in the Search & Discovery app.
- Collection sort keys: `COLLECTION_DEFAULT`, `BEST_SELLING`, `CREATED`, `PRICE`, `TITLE`, … Search sort keys: only `RELEVANCE` and `PRICE`. Search returns `totalCount` (max 1,000) and `productFilters`.
- There is no real `all` collection; `/collections/all` is a theme convention.
- `productRecommendations(productHandle:)` exists. No batch lookup by handle, but GraphQL aliases work.

## Decision

- A small fetch-based client in `packages/commerce/src/shopify/` (no GraphQL client library). 10 s timeout, one retry on HTTP 429/5xx or a `THROTTLED` error. Errors never include the token.
- Catalogue reads are cached through Next's data cache (`next.revalidate`, default 300 s, tagged for later webhook revalidation in 3d). Buyer-specific calls (cart, accounts) are never cached and send the buyer IP.
- Mapping rules: `compareAtPrice` of 0 is treated as no sale price; empty SKU → null; missing alt text → product title; metafields in namespace `custom` become attributes (`fabric`, `occasion`, `embroidery`, `pieces`, `stitching`, `care`, `origin`); filter inputs of types we don't model (tag, vendor, product type, category) are dropped.
- `all`: use a real collection with handle `all` if the store has one (recommended, so filters work); otherwise fall back to the root `products` query without filters.
- Menus: `main` → Shopify menu `main-menu`, `footer` → `footer`. Shopify URLs on the store's own domain become relative paths.
- `mock.shop` is accepted as a store domain for development (no token).
- The homepage stays on the sample configuration until 3d (metaobject), and is labelled as sample.

## Consequences

- No UI changes needed to switch providers; verified by running the same pages on both.
- Store setup steps are documented in `docs/architecture/shopify-setup.md`.
- Catalogue changes can take up to 5 minutes to appear until webhook revalidation (3d).
