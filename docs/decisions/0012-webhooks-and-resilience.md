# ADR-0012: Webhook revalidation and graceful degradation

Status: Accepted

## Context

Catalogue data is cached for 5 minutes (ADR-0009). Merchants expect changes to appear quickly, and the storefront must survive Shopify slowdowns. Verified on 2026-12-01 (shopify.dev and the Next.js 16 docs bundled with the app):

- Webhooks carry `X-Shopify-Hmac-SHA256`: base64 HMAC-SHA256 of the raw body. Respond 2xx within 5 s; Shopify retries 8 times over 4 hours. Deliveries can repeat; `X-Shopify-Webhook-Id` identifies a delivery.
- Next.js 16 `revalidateTag(tag, profile)`; the single-argument form is deprecated. `"max"` = stale-while-revalidate.

## Decision

- `POST /api/webhooks/shopify` verifies the HMAC (constant-time) against `SHOPIFY_WEBHOOK_SECRET`, checks `X-Shopify-Shop-Domain`, caps the body at 1 MB, and maps topics to cache tags:
  products/create|update|delete and inventory_levels/update → `products`; collections/create|update|delete → `collections`. Other topics are acknowledged and ignored.
- `revalidateTag(tag, "max")`: the next visitor triggers a background refresh. Prices and stock are re-validated by Shopify in the bag and at checkout, so a briefly stale catalogue view can't cause a wrong charge.
- Idempotency: revalidation is naturally idempotent, so duplicate or out-of-order deliveries need no store of webhook ids (keeps ADR-0005: no database).
- Logs contain topic and webhook id only, never payloads.
- **Degradation**: non-essential data (menus, homepage rails and collections, recommendations, sitemap, build-time product list) falls back on failure and logs `[degraded]`. Essential data (the product on its page, a collection listing) surfaces the error page rather than showing something unverified. Cart actions return a "try again" notice and keep the shopper's bag unchanged; checkout redirects back to the bag with a notice.

## Consequences

- Verified by an outage simulation (invalid token): the build succeeds; home, bag, account and sitemap still render; product and collection pages show the error page.
- Menus have no webhook topic; menu edits appear within the 5-minute cache window.
- Webhooks need a public URL, so they are set up per environment once deployed (Vercel DEV/production).
