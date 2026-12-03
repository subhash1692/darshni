// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sanitizeRichText } from "./sanitize";

describe("sanitizeRichText", () => {
  it("keeps formatting, lists, tables and safe links", () => {
    const html = sanitizeRichText(
      '<h2>Returns</h2><p>Within <strong>7 days</strong>.</p><ul><li>Tags on</li></ul><table><tr><td>S</td></tr></table><a href="mailto:hi@example.com">Mail</a>',
    );
    expect(html).toContain("<h2>Returns</h2>");
    expect(html).toContain("<strong>7 days</strong>");
    expect(html).toContain("<li>Tags on</li>");
    expect(html).toContain("<td>S</td>");
    expect(html).toContain('href="mailto:hi@example.com"');
  });

  it("removes script, iframes, styles and event handlers", () => {
    const html = sanitizeRichText(
      '<p onclick="steal()">Hi</p><script>alert(1)</script><iframe src="https://evil.example"></iframe><img src=x onerror="alert(1)"><style>body{}</style>',
    );
    expect(html).toBe("<p>Hi</p>");
  });

  it("drops javascript: and data: links but keeps the text", () => {
    expect(sanitizeRichText('<a href="javascript:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeRichText('<a href="data:text/html,hi">y</a>')).toBe("<a>y</a>");
  });

  it("opens external links safely and demotes h1 to h2", () => {
    const html = sanitizeRichText('<h1>Title</h1><a href="https://shopify.com">S</a>');
    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
