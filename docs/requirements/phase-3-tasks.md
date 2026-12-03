# Phase 3 — Commerce integration (ID-3)

Delivered in four reviewable steps. Each step passes all checks before the next starts.

## 3a. Live catalogue (Shopify provider) — done

1. ✅ ADR-0009 Shopify provider: client, caching, buyer IP, mapping rules
2. ✅ Storefront API client: versioned endpoint, private token (server only), timeout, one retry on throttling or 5xx, typed errors
3. ✅ Mappers from Shopify to domain types: products, variants, options, images, metafield attributes, collections, menus, filters (JSON `input`), sort keys, pagination (`first`/`after`, `last`/`before`)
4. ✅ Provider: every `CommerceProvider` method, `all` collection fallback, product lookup by handle via aliases, recommendations
5. ✅ Environment: `COMMERCE_PROVIDER=shopify`, store domain, API version, token; `mock.shop` supported for development
6. ✅ Currency is no longer fixed to INR (mock.shop uses CAD)
7. ✅ Search sort options limited to what Shopify supports (relevance, price)
8. ✅ Unit tests for mappers; integration tests against mock.shop (separate CI job)
9. ✅ Shopify setup guide: menus, metafields, filters, `all` collection

## 3b. Cart and checkout — done

10. ✅ Cart via Storefront Cart API: create, add, update, remove, discount codes, cart cookie
11. ✅ Cart drawer and cart page; warnings for price, stock and availability changes
12. ✅ Fresh `checkoutUrl` on checkout; redirect to Shopify hosted checkout
13. ✅ Buyer IP forwarded on cart requests

## 3c. Customer accounts — done (live sign-in and schema check passed on the DARSHNI store, 2026-12-01)

14. ✅ Customer Account API OAuth (PKCE) sign-in and sign-out
15. ✅ Profile, addresses, order history, order details, tracking links
16. ✅ No customer data cached publicly; account pages noindex

## 3d. Freshness and resilience

17. ✅ Shopify webhooks (signature verified, idempotent) trigger cache revalidation
18. ⏸ Homepage content from a Shopify metaobject — deferred (decision 2026-12-01): homepage content stays in code until real photography and copy exist; revisit then.
19. ✅ Graceful degradation when Shopify is unavailable

## Acceptance (Phase 3)

- All checks pass; integration tests pass against mock.shop and the DARSHNI dev setup.
- ✅ A test order completes end-to-end on Shopify's hosted checkout — order #1001 (test, paid, ₹5,379) placed from darshni-dev.vercel.app with Bogus Gateway on 2026-12-01.
- No credentials reach the browser bundle.
