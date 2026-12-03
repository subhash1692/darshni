# Phase 4 — Business readiness (ID-4)

Goal: everything needed to take real orders in India, then launch on production.
Owner key: **[you]** needs the business owner (identity, KYC, money, accounts); **[me]** is code or configuration I do.

## Facts checked (2026-12-01)

- Razorpay has an official Shopify payment app ("Cards, UPI, NB, Wallets by Razorpay"): UPI, cards, wallets, netbanking. Installed from Settings → Payments; "only Razorpay account owners can connect". Fee on razorpay.com/pricing: 2 % per successful payment + 18 % GST on the fee; no setup fee. Not documented for headless storefronts — payment happens on Shopify's hosted checkout, so it should work; **verify with a live test**.
- Shiprocket has a Shopify app (order sync, labels, tracking, COD). Its public pincode-serviceability API could not be confirmed from the docs — **verify before building a PIN-code check**.
- GST invoicing on Shopify and headless analytics/pixels: **not yet confirmed** from official pages — verify in 4c and 4e.

## 4a. Payments

1. **[you]** Razorpay account + KYC (PAN, bank account, business details), website review.
2. **[you]** Install the Razorpay app in Shopify → Settings → Payments.
3. **[me]** Live ₹1 test order through Razorpay from the DEV site; then refund it.
4. **[you/me]** Cash on Delivery as a manual payment method (decide: on/off, any COD fee, order value limits).
5. **[you]** Deactivate Bogus Gateway; cancel test order #1001.

## 4b. Shipping

6. **[you]** Shipping rates and names (English), free-shipping threshold if any.
7. **[you]** Shiprocket account; install its Shopify app.
8. **[me]** Verify Shiprocket's serviceability API; if usable, add a PIN-code delivery check on product pages (no invented delivery dates).

## 4c. GST invoicing

9. **[you]** GSTIN, legal business name and registered address.
10. **[me]** Research and recommend a GST-invoice app; **[you]** install; **[me]** HSN codes on products, verify a sample invoice.
    - Done 2026-12-03: store/business details match the GST certificate; prices include GST; GST on shipping on; country of origin India on all Ladies Suit sizes.
    - Confirmed from the 56th GST Council release (Sept 2025): apparel of chapters 61/62 at sale value ≤ ₹2,500 per piece is 5%; the > ₹2,500 entry is in the rate-change table (reported 18%; rate column not extractable) — **CA to confirm**, plus whether a multi-piece set is one "piece". All DARSHNI suits are ready-to-wear (stitched), so fabric chapters 50–55 don't apply.
    - Done 2026-12-03: checkout GST. Settings → Taxes and duties → India: 5% federal rate, and every state row "0% IGST, **added to** 5% federal tax" ("instead of" made GST zero). Verified at checkout for 8 states: ₹238.10 included in ₹5,000. Shopify titles the tax line "CGST" even for inter-state orders; the invoice app shows the correct IGST or CGST+SGST split.
    - Done 2026-12-03: GST invoice app **WebPlanex: GST Invoice India** (Startup plan, 100 orders/month; Built for Shopify, GSTR-1/HSN reports, e-invoice if ever required). Configured: store and GST details from the GST certificate, Ladies Suit 5% / HSN 620422, invoice prefix `DE/26-27/`, credit notes `CN/26-27/`, terms line, shop domain darshnistore.com, GST included in product and shipping prices, GST by store address. Sample invoice for test order #1002 verified (IGST 5% ₹238.10, place of supply Maharashtra). Settings live in the app, not in this repo. Price-based slab option left off until the CA confirms the > ₹2,500 rate; change checkout and app together.
    - HSN: Shopify needs 6+ digits. Salwar-kameez-type ensembles are 6204.2x by fabric (620422 cotton, 620423 synthetic, 620429 other). Ladies Suit is cotton → HSN 620422 set on all sizes (2026-12-03). Each new product needs a fabric to get its code.

## 4d. Policies and content pages

11. **[me]** Draft shipping, returns & exchanges, privacy and terms pages from your decisions (marked as drafts for your review; not legal advice).
12. ✅ **[me]** Storefront routes `/policies/*` and `/pages/*` rendering Shopify policies/pages (fixes the dead footer and "Contact" links).
13. **[you]** Approve the text; **[me]** publish in Shopify.

## 4e. Analytics and consent

14. ✅ **[me]** Verify current Shopify guidance for headless analytics and checkout pixels (ADR-0014).
15. **[you]** GA4 and Meta accounts (IDs only). ✅ GA4 property "DARSHNI" created and linked through the Google & YouTube app (checkout hits verified). Meta: postponed until a DARSHNI Facebook Page and Business portfolio exist; then set `META_PIXEL_ID`.
16. ✅ **[me]** Consent banner (no tracking before consent), storefront events (product viewed, collection viewed, search, wishlist, add to bag); checkout and purchase come from Shopify's apps on the checkout, so they aren't counted twice (ADR-0014). **To do:** COD test order to confirm `purchase` in GA4 Realtime.

## 4f. Security and performance

17. ✅ **[me]** Nonce-based CSP on bag/account, sanitised rich text, redirect hardening (ADR-0013). Rate limiting: Vercel Firewall rules added at launch (2026-12-03), see ADR-0013. Original item: (remove `'unsafe-inline'` scripts), rate limiting on cart and auth routes, security review of the whole app, dependency audit in CI (exists).
18. **[me]** Lighthouse on mobile (LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms) with real product images; fix regressions.
    - 2026-12-03, Lighthouse 12 mobile (simulated), home / collection / product: Performance 82–92, Accessibility 100, Best Practices 100 (DEV only loses points to the Vercel preview toolbar), CLS 0, TBT 110–290 ms. SEO 69 only because DEV is deliberately noindex.
    - Fixed: the consent banner was the LCP element on the home page (it renders after hydration) — shortened; product hero image and first collection row now `loading="eager"` + `fetchPriority="high"`; redundant alt text on product cards; fallback meta description for collections.
    - Simulated LCP is still 2.9–3.8 s although observed LCP equals FCP (~0.3 s unthrottled): it is dominated by ~185 KiB (compressed) of framework JavaScript on a throttled CPU. Judge the LCP target on field data (Core Web Vitals from real visitors) after launch.
    - Launch item: Vercel functions run in `iad1` (US East) while visitors are in India; cached pages are served from the Mumbai edge, but uncached and dynamic pages (bag, account, filtered collections) go to the US. Switch the function region to `bom1` (Mumbai).

## 4g. Production launch

19. **[you]** Domain name; approve Vercel Pro (≈ US$20/month — required for commercial use).
20. **[me]** Production env in Vercel, domain + DNS instructions, Shopify login URLs and webhooks for production, enable `main` deploys, indexing on.
21. **[you/me]** Remove the Shopify store password and redirect the theme storefront to the new site (no duplicate indexing).
22. **[me]** Production smoke test (real ₹1 order, refunded), rollback check, PR `DEV → main`.

## Acceptance

- A real order paid by UPI and by card, and a COD order, complete and appear correctly in Shopify; refunds work.
- GST invoice generated for a test order.
- Policies published and linked; no dead links.
- All checks pass; no axe violations; Lighthouse budgets met on mobile.
- Production live on the custom domain, indexable, with webhooks and accounts working.
