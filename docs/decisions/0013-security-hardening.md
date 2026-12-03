# ADR-0013: Content Security Policy split and rich-text sanitisation

Status: Accepted

## Context

The brief asks for a Content Security Policy and protection against XSS. Phase 4 adds rendering of Shopify policy and page HTML. Next.js 16's CSP guide (bundled docs, read 2026-12-01): nonce-based CSP requires every page to be rendered per request — no static generation, no CDN caching, higher cost; applications without that need set a CSP with `'unsafe-inline'` scripts in `next.config`.

## Decision

- **Catalogue pages** (home, collections, products, content): cacheable CSP from `next.config.ts` (`script-src 'self' 'unsafe-inline'`), keeping ISR and CDN caching for the performance targets. These pages show public catalogue data only.
- **Bag and account pages** (`/cart*`, `/account*`): strict CSP set per request by `src/proxy.ts` — `script-src 'self' 'nonce-…' 'strict-dynamic'`, no `'unsafe-inline'` for scripts. These pages are already dynamic and handle personal data, so the nonce costs nothing. Exactly one CSP header per route.
- `style-src` keeps `'unsafe-inline'` everywhere: `next/image` sets style attributes, which nonces cannot authorise. Script is the XSS vector that matters.
- **Rich text** from Shopify (policies, pages) passes through `sanitize-html` with an allow-list of formatting tags; scripts, iframes, event handlers and non-http(s)/mailto/tel links are removed; external links get `rel="noopener noreferrer"`.
- Redirects use the configured site origin, never the request `Host`; the checkout redirect only follows `https` or same-site paths.
- `upgrade-insecure-requests` added to both policies.

## Consequences

- Verified by e2e: the bag works under the strict policy with zero CSP violations; footer/content pages render sanitised HTML.
- **Update 2026-12-03 (launch):** Vercel Firewall rate-limit rules, fixed 60 s window per IP, response 429: sign-in routes (`/account/login|authorize|refresh`) 60, `/api/cart` and `/api/products` 600, all POSTs except `/api/webhooks` 300. Limits are generous because Indian mobile networks share IP addresses; the JA4 device key is Enterprise-only. Verified: request 61 to `/account/login` got 429 while other pages kept working. Rules live in Vercel (Firewall), not in this repo.
- **Rate limiting** of custom endpoints (`/api/products`, cart actions, sign-in routes) is not implemented in the app: serverless instances don't share memory, and adding a store (e.g. Redis) is a new paid service. Shopify throttles per buyer IP; at launch, add Vercel Firewall rate-limit rules for these paths (availability per plan to be verified then).
- If a strict CSP is later required site-wide, it means giving up static pages and CDN caching; revisit with measured performance data.
