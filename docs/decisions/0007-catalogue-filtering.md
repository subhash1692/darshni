# ADR-0007: Catalogue filtering, sorting and pagination

Status: Accepted

## Context

Collection and search pages need filters, sorting and pagination. Phase 3 switches to the Shopify Storefront API, whose catalogue filtering comes from the Search & Discovery app: `collection.products(filters, sortKey, reverse, first, after)` and `search(query, productFilters, sortKey)` return products, available `filters` with counts, and cursor-based `pageInfo`. There is no offset pagination and no total count for collection products.

## Decision

- The domain model mirrors that shape: `FilterInput` (`available`, `price`, `variantOption`, `attribute`), returned `Filter` groups (`LIST`, `PRICE_RANGE`, `BOOLEAN`) with value counts, `SortKey`, and `PageInfo` with opaque cursors. `totalCount` is nullable (search only).
- `attribute` maps to Shopify product metafields in Phase 3 (fabric, occasion). Size and colour are variant options.
- Values in the same group are OR'd; different groups are AND'd.
- Filter state lives in the URL (`opt.Size=M`, `attr.fabric=Velvet`, `available=true`, `min`, `max`, `sort`, `after`/`before`), so pages are shareable and server-rendered.
- Filters are a plain GET form (works without JavaScript); `next/form` adds client navigation and the form submits on change.
- Pagination is Previous / Next links using cursors. Page size 12.
- Filtered or sorted URLs are `noindex, follow` with a canonical pointing to the clean collection URL.

## Consequences

- UI is identical for fixture and Shopify providers.
- Filters must be configured in the Shopify Search & Discovery app before Phase 3 (Size, Colour, Availability, Price, and metafield filters for fabric and occasion).
- No "page 3 of 7" display, because cursors don't support it.
