# ADR-0006: Design tokens as a package consumed by Tailwind

Status: Accepted

## Context

Brand colours and typography must stay consistent across web now and mobile later.

## Decision

`packages/design-tokens/src/tokens.ts` is the single source (colour, fonts, radius, motion). A script generates `tokens.css` as Tailwind v4 `@theme` CSS, imported by the storefront; a test fails if the CSS is out of date. Tailwind's default palette is disabled, so only brand colours exist. Components use semantic names (`bg-surface`, `text-brand`) rather than raw hex.

Initial palette: burgundy `#501C32`, antique gold `#C6A36B`, ivory `#FAF5EB`, emerald `#183C32`, charcoal `#24211F`. Text/background pairs are checked against WCAG 2.2 AA contrast in a unit test.

## Consequences

- One place to change brand values; React Native can reuse the same tokens later.
- Gold on ivory fails AA for text — gold is reserved for accents and for text on dark backgrounds; the test enforces this.
- Added neutrals: `stone` #5E5852 (muted text), `sand` #EFE6D6 (alternate surface), `line` #E3D8C5 (borders).
