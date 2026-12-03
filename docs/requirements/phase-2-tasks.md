# Phase 2 — Storefront (ID-2)

Status: complete.

Scope: catalogue browsing on fixture data, designed so that switching to the Shopify provider (Phase 3) needs no UI changes. Cart and checkout are Phase 3: purchase buttons are shown but disabled.

## A. Docs

1. ✅ This task list
2. ✅ ADR-0007 catalogue filtering, sorting and pagination
3. ✅ ADR-0008 browser-stored wishlist and recently viewed

## B. Commerce layer

4. ✅ Domain: product options, SKU, `createdAt`; filter, sort, page and connection types
5. ✅ Provider: `getCollectionPage`, `searchProducts`, `getProductRecommendations`, `getProductsByHandles`, `getCollections`
6. ✅ Fixture provider: faceted filtering (OR within a group, AND across groups), sort, cursor pagination, search, recommendations
7. ✅ Fixtures: colour option, care and origin attributes, 16 products, an `all` collection
8. ✅ Unit tests for all of the above

## C. Collection and search

9. ✅ `/collections/[handle]`: header, breadcrumbs, sort, filters (availability, price, size, colour, fabric, occasion), active filter chips, previous/next pagination, empty state
10. ✅ Filters work without JavaScript (GET form); with JavaScript they apply on change without a full reload
11. ✅ `/search`: query form, the same filters and sort, result count, noindex
12. ✅ Error boundary, broken-image fallback, wishlist skeleton. Route-level loading skeletons were dropped: they stream the page, which breaks 404 status codes and the no-JavaScript fallback.

## D. Product detail page

13. ✅ `/products/[handle]`: gallery with zoom, variant (size) selection, dynamic price and availability, quantity, size guide
14. ✅ Add to bag / Buy now shown disabled until Phase 3
15. ✅ Specifications, fabric and care, delivery and returns sections (policy text placeholders, no invented dates)
16. ✅ Related products, recently viewed, WhatsApp help (only if a number is configured)
17. ✅ Mobile sticky purchase bar

## E. Wishlist

18. ✅ Wishlist button on cards and the product page; `/wishlist` page; `/api/products` lookup endpoint

## F. SEO

19. ✅ Per-page metadata, canonical URLs (filtered and sorted pages point to the clean URL and are `noindex, follow`)
20. ✅ Product and BreadcrumbList structured data
21. ✅ Sitemap with collections and products

## G. Tests

22. ✅ Component tests: filters, variant picker, wishlist
23. ✅ E2E: filter and sort flow, pagination, product page interactions, wishlist, recently viewed, search, 404, axe on every new page, no horizontal overflow, keyboard use

## Acceptance criteria

- All checks pass: format, lint, typecheck, unit, build, e2e, audit.
- Every new page has no axe violations on mobile and desktop.
- Filters, sort and pagination work with JavaScript disabled.
- No inventory, delivery dates, ratings or reviews are invented.
- No UI component imports Shopify types or calls Shopify directly.
