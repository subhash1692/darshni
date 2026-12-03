# Dependency Selection (Phase 1)

Versions are pinned exactly in each `package.json`; `pnpm-lock.yaml` locks the tree. pnpm's default supply-chain policy (minimum release age) is kept on.

## Runtime (apps/storefront)

| Package                  | Version      | Why                                                                                                                            |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `next`                   | 16.4.6       | App Router, Server Components, image optimisation, metadata API. Mandated.                                                     |
| `react`, `react-dom`     | 19.3.1       | Required by Next.js.                                                                                                           |
| `zod`                    | 4.6.7        | Environment validation (fail fast). Forms later.                                                                               |
| `lucide-react`           | 1.84.0       | Icons, tree-shaken per icon. Mandated.                                                                                         |
| `clsx`, `tailwind-merge` | 2.1.1, 3.7.1 | Safe class composition (shadcn/ui pattern). 3.7.2 skipped: released < 1 day ago, blocked by pnpm's release-age policy.         |
| `sanitize-html`          | 2.18.2       | Cleans Shopify policy/page HTML before rendering (no script, event handlers or unsafe links). Server-only. Phase 4 (ADR-0013). |
| `server-only`            | 0.0.1        | Build error if server code (credentials) is imported into the browser bundle.                                                  |

## Fonts

`next/font/google` — Cormorant Garamond (headlines) and DM Sans (UI). Downloaded at build time and self-hosted; no runtime Google request.

## Dev / tooling

| Package                                    | Version        | Why                                                                                                                                                                  |
| ------------------------------------------ | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `turbo`                                    | 2.11.13        | Monorepo task runner. Mandated.                                                                                                                                      |
| `typescript`                               | 6.0.3          | Strict mode. **Not 7.x**: `typescript-eslint` supports `<6.1`.                                                                                                       |
| `eslint`                                   | 9.39.5         | **Not 10.x**: `eslint-config-next` 16 plugins (react, jsx-a11y, import) support up to 9. 9.x is marked deprecated upstream — upgrade when Next's config supports 10. |
| `eslint-config-next`, `typescript-eslint`  | 16.4.6, 8.74.0 | Next.js, a11y and TS lint rules.                                                                                                                                     |
| `prettier`, `prettier-plugin-tailwindcss`  | 3.10.1, 0.8.1  | Formatting; class ordering.                                                                                                                                          |
| `tailwindcss`, `@tailwindcss/postcss`      | 4.3.5          | Styling. v4 is CSS-first: tokens are emitted as `@theme` CSS.                                                                                                        |
| `vitest`, `jsdom`, `@testing-library/*`    | 5.1.2, 31.0.1  | Unit and component tests.                                                                                                                                            |
| `@playwright/test`, `@axe-core/playwright` | 1.65.1, 4.14.1 | E2E smoke tests and automated a11y checks.                                                                                                                           |

## Deferred (in the brief, not yet needed)

- `motion` — no animation yet needs JS; CSS transitions suffice. Add when a purposeful animation requires it.
- `react-hook-form` — the only form (newsletter) is UI-only. Add with cart/account forms.
- shadcn/ui (Radix primitives) — add per component when a complex primitive is needed (e.g. dialog with nested focus, select).
- Sentry — Phase 4 (account required; no paid service without approval).

## Explicitly not added

- Hydrogen / `@shopify/hydrogen-react` — not on Hydrogen; typed `fetch` is enough. Revisit in Phase 3 if it saves real effort.
- GraphQL clients (Apollo, urql), state libraries — unnecessary.
