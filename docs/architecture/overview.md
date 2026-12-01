# DARSHNI — Architecture Overview

Status: Draft for review (Phase 1, ID-1)

## 1. Shape

```
Browser / (future) Mobile app
        │
        ▼
Next.js storefront (Vercel)          ← our code: UI, SEO, routing, caching
  ├─ Server Components / Route Handlers
  └─ packages/commerce  (provider interface)
          ├─ FixtureProvider   ← local + tests, no credentials
          └─ ShopifyProvider   ← Storefront GraphQL API (Phase 3)
        │
        ▼
Shopify (system of record)           ← products, pricing, inventory, cart,
  ├─ Storefront API                     checkout, customers, orders, payments
  ├─ Customer Account API (Phase 3)
  └─ Hosted checkout (redirect)
```

No custom database. No custom checkout or payments. Shopify stays authoritative for everything commerce.

## 2. Key principles

1. **Provider abstraction.** UI talks only to a typed `CommerceProvider` interface in `packages/commerce`. A single env var (`COMMERCE_PROVIDER`) selects `fixture` or `shopify`. UI code never imports Shopify types directly.
2. **Server-first.** Catalogue data is fetched in React Server Components. Client JavaScript only where interaction requires it (menus, gallery, cart drawer).
3. **Credentials server-only.** Any Shopify token is read only in server code. Nothing private uses a `NEXT_PUBLIC_` prefix.
4. **Content is data.** Homepage sections (hero, categories, collections) come from the provider (later: Shopify collections and metaobjects), not hardcoded in components.
5. **Fixture data is labelled.** Every sample product and image is visibly marked as sample content.

## 3. Repository structure (Phase 1 only)

```
darshni/
├── apps/
│   └── storefront/            Next.js App Router app
├── packages/
│   ├── commerce/              Provider interface, fixture provider, domain types
│   ├── design-tokens/         Brand colours, type scale, spacing (consumed by Tailwind)
│   └── config/                Shared tsconfig and ESLint presets
├── docs/
│   ├── architecture/          This file, env vars, dependencies
│   ├── decisions/             ADRs
│   ├── requirements/          Project brief, Phase 1 task list
│   └── testing/               Testing strategy
├── .github/workflows/         CI + branch naming policy
├── .env.example
├── AGENTS.md              Rules for AI coding agents (CLAUDE.md imports it)
├── README.md
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

Deferred until needed: `apps/mobile`, `packages/types` (types live in `commerce` until a second consumer exists), `packages/validation`, `packages/shared-utils`.

## 4. Environments and promotion

| Environment | Branch      | Vercel                         | Shopify                      | Purpose                  |
| ----------- | ----------- | ------------------------------ | ---------------------------- | ------------------------ |
| Local       | any         | `pnpm dev`                     | none (fixtures) or dev store | Development              |
| Preview     | PR branches | Preview deployment             | Dev store only               | PR review                |
| DEV         | `DEV`       | Preview (branch-pinned domain) | Dev store                    | Integration, test orders |
| PROD        | `main`      | Production                     | Live store                   | Customers                |

Flow: `features/ID-n_*` → PR → `DEV` → PR → `main`. Environment values live in Vercel's per-environment settings, never in source. Preview and DEV can never hold production Shopify credentials, so they cannot create real orders.

SVT/staging can be added later as a branch between DEV and main if risk grows.

## 5. Out of scope for Phase 1

Live Shopify calls, cart, checkout, accounts, analytics, payments, shipping, mobile apps.
