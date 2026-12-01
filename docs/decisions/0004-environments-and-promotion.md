# ADR-0004: Environments — Local → DEV → main

Status: Accepted

## Context

Brief suggests Local / Development / Staging / Production. Team is currently one developer with no live traffic. Konnexa uses DEV → SVT → main.

## Decision

- Branches: `features|releases|hotfix|bugfix/ID-<n>_<Summary>` → PR into `DEV` → PR into `main`.
- `DEV` = Vercel Preview pinned to a stable domain, Shopify **development store**.
- `main` = Vercel Production, live Shopify store.
- Every PR gets an ephemeral Vercel preview (dev store only).
- Branch naming enforced in CI (pattern reused from Konnexa).
- Env-specific values live only in Vercel per-environment settings.

## Consequences

- Lower overhead now; Vercel previews cover most staging needs.
- Payment, shipping and refund validation runs on DEV with the dev store before launch.
- If risk grows (team, traffic, integrations), add `SVT` between DEV and main — Konnexa's sync workflow is the template.
