# ADR-0014: Analytics, pixels and cookie consent

Status: Accepted

## Context

The brief asks for GA4 and Meta tracking of storefront and purchase events, with no tracking before consent. Checkout is Shopify-hosted on the myshopify domain; the storefront is on its own domain. Checked 2026-12-03:

- Shopify Help: pixels (app pixels and custom pixels under Settings → Customer events) "automatically load on the Storefront, Checkout, Thank you page, and Order status page"; the docs don't say whether this includes orders started from a headless storefront.
- Verified in the browser: after the **Google & YouTube** app was connected to the GA4 property, the Shopify checkout for a cart created on darshnistore.com sends `page_view` hits to that GA4 property.
- `sendShopifyAnalytics` (hydrogen-react) only documents page view and add to cart. Shopify's headless consent guide is Hydrogen-specific and needs a checkout subdomain on our domain.
- India's DPDP Act 2023 expects free, specific, informed consent that can be withdrawn as easily as it is given.

## Decision

- **Split by domain.** The storefront sends browse events: `view_item_list`, `view_item`, `add_to_wishlist`, `add_to_cart` (GA4), and `ViewContent`, `Search`, `AddToWishlist`, `AddToCart`, `PageView` (Meta). Checkout and purchase events come only from Shopify's apps on the checkout (Google & YouTube now; Facebook & Instagram later). So a purchase is never counted twice.
- Searches go to GA4 through enhanced measurement (`view_search_results`), not our own event.
- **Consent first.** Our own banner, shown only when a tracker id is configured. No tracker script, cookie or request before "Accept". "Accept" and "Decline" are equally prominent. The choice is stored in localStorage (`darshni.consent.v1`, versioned). The footer's "Cookie preferences" asks again; withdrawing reloads the page so running trackers stop.
- **Ids are configuration.** `GA4_MEASUREMENT_ID` and `META_PIXEL_ID` are optional Vercel settings, validated in `env.ts`, never in source. They are public ids, not secrets.
- **No inline scripts.** The gtag and fbq stubs are in our bundle; only the vendors' external files are added after consent. This works under both CSPs (ADR-0013); tracker hosts are allowlisted in `src/lib/analytics/csp.ts`.
- Events carry product ids, titles, sizes and prices only, never customer details. `item_id` / `content_ids` use the Shopify numeric product id.

## Consequences

- No new dependencies.
- Shopify's checkout pixels follow Shopify's own consent settings (Settings → Customer privacy), not our banner. Review those for India before launch.
- GA4 sessions don't join up across domains: the checkout's hits have their own client id, so purchases appear in the same property but aren't attributed to the storefront session. Revisit with GA4 cross-domain settings, or a checkout subdomain, if attribution matters.
- Catalogue feeds for Google Merchant Center and Meta may use different item ids (variant-level). Check id matching when product feeds are set up.
- To verify after each change: test order with Cash on Delivery, then check GA4 Realtime for `purchase`.
