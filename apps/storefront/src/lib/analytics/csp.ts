/**
 * Hosts the trackers need (ADR-0014). Shared by the catalogue CSP (next.config.ts) and the
 * nonce CSP on bag/account pages (src/proxy.ts). Plain module: imported by next.config.ts.
 * The scripts themselves only load after cookie consent.
 */
export const trackerCsp = {
  script: ["https://www.googletagmanager.com", "https://connect.facebook.net"],
  connect: [
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://www.googletagmanager.com",
    "https://www.facebook.com",
    "https://connect.facebook.net",
  ],
  img: [
    "https://*.google-analytics.com",
    "https://www.googletagmanager.com",
    "https://www.facebook.com",
  ],
} as const;
