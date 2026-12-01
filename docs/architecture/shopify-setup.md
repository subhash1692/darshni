# Shopify store setup

What the DARSHNI store needs so the headless storefront works fully. Store: `vunu00-8q.myshopify.com` (Advanced plan).

## Done

- [x] Store renamed to DARSHNI
- [x] Headless sales channel installed; storefront "DARSHNI Storefront" created
- [x] Storefront API private token stored locally in `apps/storefront/.env.local` (git-ignored)
- [x] Connection verified on API version 2026-10 (shop name, INR, India)

## Customer accounts (Phase 3c)

- [ ] Settings → Customer accounts: customer accounts enabled (new customer accounts).
- [ ] Headless → DARSHNI Storefront → Customer Account API → Manage:
  - Client type: **Confidential**
  - Callback URL: `<site>/account/authorize` (HTTPS only; one per environment)
  - JavaScript origin: `<site>`
  - Logout URL: `<site>/`
  - Copy the client ID and secret into the environment (never into git).
- Development uses the Codespace's HTTPS forwarded URL as `<site>`; Vercel DEV and production get their own entries.

## Catalogue

- [ ] **Products** with variants for size (option name `Size`) and colour (option name `Colour`), real photos and alt text.
- [ ] **Metafield definitions** (Settings → Metafields and metaobjects → Products), namespace `custom`, type _single line text_ (or list of single line text), with **Storefront access** enabled:
      `fabric`, `occasion`, `embroidery`, `pieces`, `stitching`, `care`, `origin`.
- [ ] **Collection `all`**: an automated collection with handle `all` (condition: price greater than 0). Without it, `/collections/all` still lists products but can't be filtered.
- [ ] **Collections used by the homepage** (handles): `new-arrivals`, `trending`, `bestsellers`, `the-wedding-edit`, `festive-heritage`, `after-dark`, `lehengas`, `anarkali-suits`, `salwar-kameez`, `party-wear`, `indo-western`, `unstitched`, `everyday`. Missing ones are simply hidden.

## Filters

- [ ] Install **Search & Discovery** (free, by Shopify).
- [ ] Search & Discovery → Filters: enable Availability, Price, Size, Colour, and the product metafields Fabric and Occasion.

## Navigation

- [ ] Content → Menus: edit **Main menu** (`main-menu`) and **Footer menu** (`footer`). Nested items (up to three levels) appear in the desktop mega menu. Links to products, collections and pages map to the storefront's own URLs.

## Webhooks (after deployment — needs a public URL)

- [ ] Settings → Notifications → Webhooks → Create webhook, format JSON, URL `<site>/api/webhooks/shopify`, for each topic:
      Product creation, Product update, Product deletion, Inventory level update, Collection creation, Collection update, Collection deletion.
- [ ] Copy the signing key shown on that page into `SHOPIFY_WEBHOOK_SECRET` for that environment.

## Before launch

- [ ] Password-protect or redirect the Online Store theme so only the headless storefront is indexed.
- [ ] Policies (shipping, refund, privacy, terms) published in Settings → Policies.
