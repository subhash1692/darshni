# DARSHNI

_Beautifully Indian._ — premium, mobile-first storefront for Indian women's fashion.

Headless Shopify: a custom Next.js storefront on top of Shopify as the commerce engine.

> **Status:** Phase 2 (Storefront) — homepage, collections with filters, search, product pages and wishlist. Runs entirely on clearly labelled **sample data** — no Shopify credentials needed.

## Quick start

Requirements: Node 24 (`.nvmrc`), pnpm via Corepack.

```bash
corepack enable
pnpm install
cp .env.example apps/storefront/.env.local
pnpm dev                     # http://localhost:3000
```

## Commands

| Command                             | What                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                          | Run the storefront locally                                                                                         |
| `pnpm build`                        | Production build                                                                                                   |
| `pnpm lint`                         | ESLint (warnings fail)                                                                                             |
| `pnpm typecheck`                    | TypeScript strict                                                                                                  |
| `pnpm test`                         | Vitest unit + component tests                                                                                      |
| `pnpm e2e`                          | Playwright smoke + accessibility (first run: `pnpm --filter @darshni/storefront exec playwright install chromium`) |
| `pnpm format` / `pnpm format:check` | Prettier                                                                                                           |

## Layout

```
apps/storefront        Next.js App Router storefront
packages/commerce      Commerce domain types, provider interface, sample-data provider
packages/design-tokens Brand tokens (TS source → generated Tailwind CSS)
packages/config        Shared tsconfig and ESLint
docs/                  Architecture, ADRs, requirements, testing
```

## Branches and promotion

`features|releases|hotfix|bugfix/ID-<n>_<Summary>` → PR into `DEV` → PR into `main`.
`DEV` deploys to the development environment (Shopify dev store); `main` is production.
See [ADR-0004](docs/decisions/0004-environments-and-promotion.md).

## Docs

- [Architecture overview](docs/architecture/overview.md)
- [Decisions (ADRs)](docs/decisions/README.md)
- [Environment variables](docs/architecture/environment-variables.md)
- [Phase 1 tasks](docs/requirements/phase-1-tasks.md) · [Phase 2 tasks](docs/requirements/phase-2-tasks.md) · [Project brief](docs/requirements/project-brief.md)
- [Testing strategy](docs/testing/strategy.md)
