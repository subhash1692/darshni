# ADR-0001: Headless Shopify as commerce engine

Status: Accepted

## Context

DARSHNI needs a premium, fully custom storefront but should not build commodity commerce (catalogue admin, cart, checkout, payments, orders, refunds).

## Decision

Use Shopify as the system of record via its Headless sales channel. Build the customer-facing site in Next.js. Use the Storefront API for catalogue and cart, the Customer Account API for accounts, and redirect to Shopify-hosted checkout.

## Consequences

- Fast path to secure, compliant checkout and Indian payment methods via Shopify apps (Razorpay, Shiprocket — compatibility to be validated in Phase 4).
- We own UI, SEO and performance; Shopify owns commerce correctness.
- The default Shopify theme storefront must be hidden/password-protected or canonicalised to avoid duplicate indexing.
- Depends on Shopify plan features; to be confirmed before Phase 3.
