# ADR-0003: Commerce provider abstraction with fixture mode

Status: Accepted

## Context

The app must run locally and in CI without Shopify credentials, and later switch to live Shopify without rewriting UI.

## Decision

`packages/commerce` exposes:

- Domain types we own (`Product`, `Variant`, `Collection`, `Money`, `Image`, …), shaped close to Shopify Storefront concepts but not tied to its GraphQL schema.
- A `CommerceProvider` interface (e.g. `getProduct`, `getCollection`, `getHomepage`, `getMenu`).
- `FixtureProvider`: static, clearly labelled sample data.
- `ShopifyProvider`: added in Phase 3, mapping Storefront API responses to domain types.

`COMMERCE_PROVIDER` selects the implementation on the server.

## Consequences

- UI and tests are decoupled from Shopify; fixtures double as test data.
- A mapping layer is needed in Phase 3 — small, and the only place Shopify field names appear.
- Fixture data must never be mistaken for real inventory, prices or reviews: every fixture item is marked `isSample: true` and rendered with a visible "Sample" label.
- Keep the interface minimal — only methods a screen actually needs.
