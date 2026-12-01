# Agent instructions — DARSHNI

Read [docs/requirements/project-brief.md](docs/requirements/project-brief.md) and [docs/architecture/overview.md](docs/architecture/overview.md) first.

## Rules

- Shopify is the system of record for commerce. Don't rebuild what Shopify provides; no custom checkout or payments.
- UI reads data only through `CommerceProvider` (`packages/commerce`). Shopify field names appear only inside the Shopify provider.
- Never fabricate inventory, ratings, reviews, delivery dates or testimonials. Sample data must be visibly labelled (`isSample`).
- Private credentials are server-only. Never prefix secrets with `NEXT_PUBLIC_`. No secrets in the repo.
- Use semantic design tokens (`bg-surface`, `text-brand`), never raw hex in components. Edit `packages/design-tokens/src/tokens.ts`, then run `pnpm --filter @darshni/design-tokens build:css`.
- New dependencies need a line of justification in `docs/architecture/dependencies.md`.
- Significant decisions get an ADR in `docs/decisions/`.
- Write tests alongside features. `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` must pass.
- Verify Shopify API capabilities against official docs; never invent fields.

## Git

- Never commit; stage and propose a message. Branch prefixes: `features/`, `releases/`, `hotfix/`, `bugfix/` with `ID-<n>_<Summary>`.
- Flow: feature branch → `DEV` → `main`. Environment values live in Vercel settings, never in source.
