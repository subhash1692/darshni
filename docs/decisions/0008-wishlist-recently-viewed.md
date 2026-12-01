# ADR-0008: Browser-stored wishlist and recently viewed

Status: Accepted

## Context

Wishlist and recently viewed must work for guests. ADR-0005 rules out a database. Customer accounts arrive in Phase 3.

## Decision

- Store product handles (not prices or stock) in `localStorage`: wishlist up to 50, recently viewed up to 12.
- Product data for those handles is fetched fresh from a read-only route handler, `GET /api/products?handles=…` (max 24 handles, validated). It returns public catalogue data only, so a short public cache is safe.
- Prices and availability always come from the provider, never from storage.

## Consequences

- No personal data on our servers; nothing to secure or delete.
- Wishlist is per browser. Syncing to a signed-in customer (Shopify customer metafield) is a Phase 3 decision.
- Handles of removed products are dropped silently when the lookup no longer returns them.
