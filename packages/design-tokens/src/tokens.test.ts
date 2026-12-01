import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast.ts";
import { renderTokensCss } from "./css.ts";
import { colors, textPairs } from "./tokens.ts";

describe("contrastRatio", () => {
  it("matches known WCAG values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBe(1);
  });

  it("rejects invalid colours", () => {
    expect(() => contrastRatio("red", "#FFFFFF")).toThrow();
  });
});

describe("brand text pairs meet WCAG 2.2 AA", () => {
  it.each(textPairs)("$fg on $bg ($size)", ({ fg, bg, size }) => {
    const min = size === "normal" ? 4.5 : 3;
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
  });

  it("gold on ivory is not used for body text", () => {
    expect(textPairs.some((p) => p.fg === "gold" && p.bg === "surface")).toBe(false);
  });
});

describe("tokens.css", () => {
  it("is in sync with tokens.ts (run build:css if this fails)", () => {
    const file = readFileSync(fileURLToPath(new URL("./tokens.css", import.meta.url)), "utf8");
    expect(file).toBe(renderTokensCss());
  });
});
