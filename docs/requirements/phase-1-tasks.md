# Phase 1 — Implementation Task Breakdown (ID-1)

Each task is small and reviewable. ✅ = done.

## A. Docs (this step)

1. ✅ Architecture overview
2. ✅ Dependency selection
3. ✅ ADRs 0001–0006
4. ✅ Environment variable spec
5. ✅ Testing strategy
6. ✅ This task list

## B. Monorepo setup

7. ✅ Root `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.nvmrc`, `.gitignore`, `.env.example`
8. ✅ `packages/config`: shared tsconfig (strict), ESLint, Prettier
9. ✅ README, AGENTS.md / CLAUDE.md

## C. Design tokens

10. ✅ `packages/design-tokens` + contrast unit test
11. ✅ Tailwind wired to tokens; fonts via `next/font`

## D. Commerce layer

12. ✅ Domain types + `CommerceProvider` interface
13. ✅ `FixtureProvider` with labelled sample catalogue (categories, occasions, collections, ~12 products)
14. ✅ Provider selection + env validation (fail fast)
15. ✅ Unit tests for provider and money formatting (INR)

## E. Storefront shell

16. ✅ Next.js app, root layout, metadata defaults, `robots.txt` (noindex unless production)
17. ✅ Announcement bar, header with mobile drawer + desktop mega menu, footer
18. ✅ Skip link, focus styles, reduced-motion support

## F. Homepage

19. ✅ Hero, shop by category, new arrivals, trending, shop by occasion, signature collections, bestsellers, editorial, testimonials placeholder (clearly marked, no fake reviews), brand story, Instagram placeholder, newsletter (UI only, no submission backend)
20. ✅ Product card component with "Sample" badge

## G. Quality and CI

21. ✅ Vitest component tests (header, product card)
22. ✅ Playwright smoke: homepage loads, mobile menu opens, no axe violations
23. ✅ GitHub Actions: `ci.yml` (lint, format check, typecheck, test, build, e2e, `pnpm audit`), `branch-naming.yml`
24. ✅ Dependabot config

## Acceptance criteria

- `pnpm install && pnpm dev` runs with no Shopify credentials.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` all pass.
- Homepage is responsive at 360px, 768px and 1280px; no axe violations.
- All sample content is visibly labelled.
- No secrets in repo.
