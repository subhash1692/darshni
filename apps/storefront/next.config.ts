import type { NextConfig } from "next";
import { trackerCsp } from "./src/lib/analytics/csp";

const isDev = process.env.NODE_ENV !== "production";

/** The no-JavaScript checkout redirect is a form submission, so CSP form-action must allow Shopify. */
const shopifyCheckoutHosts = ["https://*.myshopify.com", "https://shop.app"].join(" ");

/**
 * Baseline CSP. 'unsafe-inline' for scripts is required by Next.js without nonces;
 * nonce-based CSP is planned for Phase 4 (security hardening).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${trackerCsp.script.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://cdn.shopify.com ${trackerCsp.img.join(" ")}`,
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""} ${trackerCsp.connect.join(" ")}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  `form-action 'self' ${shopifyCheckoutHosts}`,
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

/**
 * When the public URL isn't the server's own host (Codespaces port forwarding, tunnels),
 * Next.js must be told that exact host so Server Actions keep their CSRF origin check.
 * Only the single configured host is added — never a wildcard.
 */
const publicHost = (() => {
  try {
    const host = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "").host;
    return host && !host.startsWith("localhost") ? host : null;
  } catch {
    return null;
  }
})();

const cspHeader = { key: "Content-Security-Policy", value: csp };

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(publicHost
    ? {
        allowedDevOrigins: [publicHost],
        experimental: { serverActions: { allowedOrigins: [publicHost] } },
      }
    : {}),
  transpilePackages: ["@darshni/commerce", "@darshni/design-tokens"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Bag and account pages get a stricter, nonce-based CSP from src/proxy.ts (ADR-0013).
      { source: "/((?!cart|account).*)", headers: [cspHeader] },
    ];
  },
};

export default nextConfig;
