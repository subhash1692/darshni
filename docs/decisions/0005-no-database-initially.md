# ADR-0005: No application database initially

Status: Accepted

## Context

Shopify holds catalogue, customers, carts and orders. Wishlist and recently-viewed could tempt us into a database.

## Decision

No database in Phases 1–3. Recently viewed uses browser storage. Wishlist starts in browser storage; a signed-in synced wishlist uses Shopify customer metafields if supported, otherwise a new ADR.

## Consequences

- Less infrastructure, cost and data-protection surface.
- Any future database requires an approved feature and an ADR.
