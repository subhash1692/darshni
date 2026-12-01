# ADR-0010: Cart and checkout

Status: Accepted

## Context

Phase 3b adds the bag and checkout. Verified by schema introspection on Storefront API 2026-10 (2026-12-01): `cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove` and `cartDiscountCodesUpdate` return `cart`, `userErrors { code field message }` and `warnings { code message target }`. Warning codes include `MERCHANDISE_NOT_ENOUGH_STOCK`, `MERCHANDISE_OUT_OF_STOCK` and several `DISCOUNT_*` codes. Lines expose `cost.amountPerQuantity`, `compareAtAmountPerQuantity`, `totalAmount`, and the variant's `availableForSale` and `quantityAvailable`. Shopify docs: request `checkoutUrl` when the buyer is ready to check out; send `Shopify-Storefront-Buyer-IP` on buyer requests.

## Decision

- **Shopify is the source of truth.** The browser never sends prices. Add-to-bag sends the product handle and selected options; the server resolves the variant from fresh product data.
- **Cart id in an httpOnly, SameSite=Lax cookie** (`Secure` in production, 30 days). If Shopify no longer returns the cart, the cookie is cleared.
- **Mutations are Next.js Server Actions** (built-in Origin check against CSRF), validated with zod. Buyer IP from `x-forwarded-for` is forwarded; cart requests are never cached.
- **Progressive enhancement**: the product form and the cart page are real forms bound to server actions, so they work without JavaScript. With JavaScript, a client cart context updates the header count and the cart drawer without a reload.
- **Pages stay static**: the header count loads from `GET /api/cart` (`Cache-Control: private, no-store`) after hydration instead of reading the cookie in the layout.
- **Checkout**: on "Checkout", the server re-reads the cart, refuses if any line is unavailable, and redirects to the fresh `checkoutUrl` (Shopify hosted checkout). Never a cached URL.
- **Changes are surfaced**: Shopify warnings and errors are shown in the bag; unavailable lines are flagged and block checkout until removed. Totals are labelled as estimated when Shopify says so.
- **Fixture provider** gets an in-memory cart (per server process) so local development and e2e tests run without Shopify. Its checkout goes to a page explaining that sample products can't be bought.
- CSP `form-action` allows the Shopify store domain so the no-JavaScript checkout redirect isn't blocked.

## Consequences

- Payment, totals, taxes and order creation stay entirely in Shopify checkout.
- Order confirmation is Shopify's; a browser returning from checkout is not treated as proof of payment (Phase 4 uses webhooks for analytics).
- Rate limiting of cart actions relies on Shopify's buyer-IP protections for now; revisit if abuse appears.

## Amendment (2026-12-01)

The live store's headless token lacks `unauthenticated_read_product_inventory`, so querying `quantityAvailable` failed with `ACCESS_DENIED` (mock.shop allowed it). The cart no longer queries it; stock limits reach shoppers through Shopify's `MERCHANDISE_NOT_ENOUGH_STOCK` / `MERCHANDISE_OUT_OF_STOCK` warnings. A local-only integration test now runs every query against the real store with its own scopes (`store.integration.test.ts`).
