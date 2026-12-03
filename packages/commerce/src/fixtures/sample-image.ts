import type { Image } from "../types.ts";

/** Tones drawn from the brand palette, so placeholders look intentional, not broken. */
const tones = {
  burgundy: { bg: "#501C32", fg: "#C6A36B" },
  emerald: { bg: "#183C32", fg: "#C6A36B" },
  ivory: { bg: "#EFE6D6", fg: "#501C32" },
  charcoal: { bg: "#24211F", fg: "#C6A36B" },
  rose: { bg: "#E9D3CF", fg: "#501C32" },
  sage: { bg: "#D9DDCC", fg: "#183C32" },
} as const;

export type SampleTone = keyof typeof tones;

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * A self-contained SVG placeholder (data URI) clearly marked "Sample image".
 * Replaced by real photography from Shopify in Phase 3.
 */
export function sampleImage(
  label: string,
  tone: SampleTone,
  shape: "portrait" | "landscape" | "square" = "portrait",
  labelAt: "top" | "bottom" = "bottom",
): Image {
  const [w, h] =
    shape === "portrait" ? [800, 1000] : shape === "landscape" ? [1600, 900] : [800, 800];
  const { bg, fg } = tones[tone];
  // Shrink long labels so they always fit inside the frame (~0.75em per uppercase glyph + tracking).
  const labelSize = Math.round(Math.min(Math.min(w, h) / 30, (w - 120) / (label.length * 0.95)));
  const [y1, y2] = labelAt === "bottom" ? [h - 72, h - 46] : [96, 122];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<rect width="100%" height="100%" fill="${bg}"/>` +
    `<rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="${fg}" stroke-opacity="0.5"/>` +
    `<g fill="${fg}" font-family="Georgia, serif" text-anchor="middle" opacity="0.85">` +
    `<text x="50%" y="${y1}" font-size="${labelSize}" letter-spacing="4">${escapeXml(label.toUpperCase())}</text>` +
    `<text x="50%" y="${y2}" font-size="${Math.round(Math.min(w, h) / 50)}" letter-spacing="6">SAMPLE IMAGE</text>` +
    `</g></svg>`;
  return {
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    altText: `Sample placeholder image: ${label}`,
    width: w,
    height: h,
  };
}
