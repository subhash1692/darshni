# Architecture Decision Records

| ADR                                           | Title                                           | Status   |
| --------------------------------------------- | ----------------------------------------------- | -------- |
| [0001](0001-headless-shopify.md)              | Headless Shopify as commerce engine             | Accepted |
| [0002](0002-monorepo-pnpm-turborepo.md)       | Monorepo with pnpm + Turborepo                  | Accepted |
| [0003](0003-commerce-provider-abstraction.md) | Commerce provider abstraction with fixture mode | Accepted |
| [0004](0004-environments-and-promotion.md)    | Environments: Local → DEV → main                | Accepted |
| [0005](0005-no-database-initially.md)         | No application database initially               | Accepted |
| [0006](0006-design-tokens.md)                 | Design tokens as a package consumed by Tailwind | Accepted |
| [0007](0007-catalogue-filtering.md)           | Catalogue filtering, sorting and pagination     | Accepted |
| [0008](0008-wishlist-recently-viewed.md)      | Browser-stored wishlist and recently viewed     | Accepted |
| [0009](0009-shopify-provider.md)              | Shopify Storefront provider                     | Accepted |
| [0010](0010-cart-and-checkout.md)             | Cart and checkout                               | Accepted |
| [0011](0011-customer-accounts.md)             | Customer accounts                               | Accepted |
| [0012](0012-webhooks-and-resilience.md)       | Webhook revalidation and graceful degradation   | Accepted |
| [0013](0013-security-hardening.md)            | CSP split and rich-text sanitisation            | Accepted |
| [0014](0014-analytics-and-consent.md)         | Analytics, pixels and cookie consent            | Accepted |
| [0015](0015-customer-order-cancellation.md)   | Customer self-cancellation of unshipped orders  | Accepted |

Format: Context → Decision → Consequences. New ADRs are numbered sequentially and never rewritten; superseded ones are marked as such.
