import { colors, fonts, motion, radius } from "./tokens.ts";

/** Renders tokens as Tailwind v4 `@theme` CSS. */
export function renderTokensCss(): string {
  const lines = [
    "/* GENERATED from src/tokens.ts — do not edit by hand. Run: pnpm --filter @darshni/design-tokens build:css */",
    "",
    "@theme {",
    "  --color-*: initial;",
    ...Object.entries(colors).map(([k, v]) => `  --color-${k}: ${v};`),
    ...Object.entries(radius).map(([k, v]) => `  --radius-${k}: ${v};`),
    ...Object.entries(motion)
      .filter(([k]) => k !== "ease")
      .map(([k, v]) => `  --duration-${k}: ${v};`),
    `  --ease-brand: ${motion.ease};`,
    "}",
    "",
    "@theme inline {",
    ...Object.entries(fonts).map(([k, v]) => `  --font-${k === "display" ? "serif" : k}: ${v};`),
    "}",
    "",
  ];
  return lines.join("\n");
}
