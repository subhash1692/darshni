# ADR-0002: Monorepo with pnpm + Turborepo

Status: Accepted

## Context

A web storefront now and a React Native app later should share commerce types and client logic.

## Decision

Single repo using pnpm workspaces and Turborepo. Start with `apps/storefront` and only the packages Phase 1 needs (`commerce`, `design-tokens`, `config`).

## Consequences

- Shared code is versioned together; one CI pipeline.
- Packages are consumed as TypeScript source (no separate build step) until a build is actually required.
- Diverges from Konnexa's per-app npm setup; CI workflows are adapted accordingly.
