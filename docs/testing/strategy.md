# Testing Strategy

## Layers

| Layer               | Tool                                                    | What                                                               | When                           |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------ |
| Static              | TypeScript strict, ESLint, Prettier                     | Types, lint, formatting                                            | Every PR                       |
| Unit                | Vitest                                                  | Commerce mapping, money formatting, env validation, token contrast | Every PR                       |
| Component           | Vitest + Testing Library                                | Header, mobile menu, product card, forms                           | Every PR                       |
| E2E smoke           | Playwright (mobile + desktop) + axe                     | Key pages render, navigation works, no a11y violations             | Every PR, against fixture mode |
| Integration         | Vitest against Shopify dev store or Shopify's mock.shop | ShopifyProvider queries and mapping                                | Phase 3, on DEV                |
| Manual / controlled | Shopify test orders                                     | Payment, shipping, refunds, COD                                    | Phase 4, on DEV                |

## Real-store contract test

`pnpm --filter @darshni/commerce test:integration` also runs every Storefront query against the real DARSHNI store when `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` are set (local only, skipped in CI). mock.shop is more permissive than a real headless token, so run this after changing any query.

## Principles

- Fixture data is the default test data; tests never need live credentials.
- Tests are written alongside features, not after.
- No test may hit the production Shopify store.
- Performance: Lighthouse CI on preview deployments from Phase 2 (mobile, throttled) with LCP ≤ 2.5s, CLS ≤ 0.1 budgets.

## Scenario backlog (from brief, picked up as features land)

Phase 2 (done): broken images (fallback component), mobile navigation, keyboard navigation, responsive layouts, filters without JavaScript. Still open: slow-network and Lighthouse budgets, once Vercel previews exist.
Phase 3: availability changes, invalid variants, price change after add-to-cart, expired cart, invalid discount, API failures, unauthorized access, last-item contention.
Phase 4: payment failure, checkout abandonment, duplicate and out-of-order webhooks.
