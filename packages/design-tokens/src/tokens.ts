/**
 * DARSHNI design tokens — single source of truth.
 * tokens.css is generated from this file: `pnpm --filter @darshni/design-tokens build:css`.
 */

export const palette = {
  burgundy: "#720B25", // wine, from the logo (docs/brand)
  gold: "#C6A36B",
  ivory: "#FAF5EB",
  emerald: "#183C32",
  charcoal: "#24211F",
  stone: "#5E5852",
  sand: "#EFE6D6",
  white: "#FFFFFF",
} as const;

/** Semantic roles used by components. Prefer these over raw palette names. */
export const colors = {
  ...palette,
  surface: palette.ivory,
  "surface-alt": palette.sand,
  ink: palette.charcoal,
  "ink-muted": palette.stone,
  brand: palette.burgundy,
  "brand-contrast": palette.ivory,
  accent: palette.gold,
  line: "#E3D8C5",
} as const;

export type ColorName = keyof typeof colors;

/** Font family stacks. The CSS variables are set by next/font in the storefront. */
export const fonts = {
  display: 'var(--font-display), "Cormorant Garamond", Georgia, serif',
  sans: 'var(--font-body), "DM Sans", system-ui, sans-serif',
} as const;

export const radius = {
  none: "0",
  sm: "2px",
  md: "4px",
  full: "9999px",
} as const;

export const motion = {
  fast: "150ms",
  base: "250ms",
  slow: "400ms",
  ease: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

/**
 * Colour pairs allowed for text. Every pair is verified against WCAG 2.2 AA in tests.
 * `normal` = body text (≥ 4.5:1). `large` = ≥ 24px or ≥ 18.66px bold (≥ 3:1).
 */
export const textPairs: ReadonlyArray<{
  fg: ColorName;
  bg: ColorName;
  size: "normal" | "large";
}> = [
  { fg: "ink", bg: "surface", size: "normal" },
  { fg: "ink-muted", bg: "surface", size: "normal" },
  { fg: "ink", bg: "surface-alt", size: "normal" },
  { fg: "ink-muted", bg: "surface-alt", size: "normal" },
  { fg: "brand", bg: "surface", size: "normal" },
  { fg: "brand-contrast", bg: "brand", size: "normal" },
  { fg: "ivory", bg: "emerald", size: "normal" },
  { fg: "ivory", bg: "charcoal", size: "normal" },
  { fg: "gold", bg: "burgundy", size: "large" },
  { fg: "gold", bg: "charcoal", size: "normal" },
  { fg: "gold", bg: "emerald", size: "large" },
];
