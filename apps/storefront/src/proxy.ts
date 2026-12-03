import { NextResponse, type NextRequest } from "next/server";
import { trackerCsp } from "@/lib/analytics/csp";

/**
 * Strict, nonce-based Content Security Policy for the bag and account pages (ADR-0013).
 * These pages are rendered per request anyway, so a fresh nonce costs nothing; catalogue
 * pages keep the cacheable policy from next.config.ts.
 *
 * Scripts: only those carrying this request's nonce ('strict-dynamic' lets them load
 * Next's chunks). Styles keep 'unsafe-inline' because next/image sets style attributes,
 * which nonces cannot authorise.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https://cdn.shopify.com ${trackerCsp.img.join(" ")}`,
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""} ${trackerCsp.connect.join(" ")}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' https://*.myshopify.com https://shop.app https://shopify.com",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  // Next.js reads the nonce from the request's CSP header and applies it to its scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/(cart|account)(.*)",
      // Skip link prefetches: they don't render HTML.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
