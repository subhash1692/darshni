# DARSHNI — E-commerce Platform

## 1. Project overview

DARSHNI is an Indian women's fashion and lifestyle brand focused initially on:

- Designer suits
- Salwar kameez
- Anarkali suits
- Party wear
- Lehengas
- Festive wear
- Wedding collections
- Indo-western clothing

**Brand name:** DARSHNI

**Proposed tagline:** Beautifully Indian.

**Target market:** India initially, with international expansion in the future.

The objective is to build a premium, visually exceptional, mobile-first e-commerce platform capable of competing with established Indian fashion brands.

This is a production-oriented commercial application, not a demonstration project.

## 2. Business objectives

- Establish DARSHNI as a recognisable national fashion brand.
- Provide a luxurious shopping experience regardless of product price.
- Maximise conversion rates and minimise checkout abandonment.
- Support customers arriving from Instagram, Google, Facebook and WhatsApp.
- Build a scalable foundation for Android and iOS applications.
- Minimise custom development of commodity commerce functionality.
- Maintain high standards of security, accessibility, performance and reliability.

## 3. Architecture decision

Use headless Shopify.

Build a completely customised customer-facing storefront while using Shopify as the underlying commerce engine.

Shopify will remain the authoritative system for:

- Products and variants
- Collections
- Pricing
- Inventory
- Customers
- Shopping carts
- Checkout
- Discounts
- Payments
- Orders
- Refunds
- Fulfilment
- Commerce administration

Do not independently recreate these capabilities unless there is a documented business requirement that Shopify cannot satisfy.

Do not introduce a separate database initially. Introduce one only when an approved custom feature requires persistent application data.

## 4. Technology stack

### Website

- Next.js with App Router
- React
- TypeScript in strict mode
- Tailwind CSS
- shadcn/ui primitives where appropriate
- Motion for purposeful animations
- React Hook Form
- Zod
- Lucide icons

### Commerce

- Shopify Headless sales channel
- Shopify Storefront GraphQL API
- Shopify Customer Account API
- Shopify hosted checkout
- Shopify GraphQL Admin API only where necessary

### Mobile application — future phase

- React Native
- Expo
- Expo Router
- Shopify Checkout Kit
- Shared commerce API client and TypeScript models

### Infrastructure and engineering

- GitHub
- Vercel
- pnpm
- Turborepo
- GitHub Actions
- ESLint
- Prettier
- Vitest
- Playwright
- Sentry or equivalent error monitoring

Use current stable, mutually compatible versions. Pin dependencies and Shopify API versions.

## 5. Repository structure

Use a monorepo with the following proposed structure:

    darshni/
    ├── apps/
    │   ├── storefront/
    │   └── mobile/          # Future phase
    ├── packages/
    │   ├── commerce/
    │   ├── types/
    │   ├── validation/
    │   ├── design-tokens/
    │   ├── shared-utils/
    │   └── config/
    ├── docs/
    │   ├── architecture/
    │   ├── requirements/
    │   ├── decisions/
    │   └── testing/
    ├── .github/
    │   └── workflows/
    ├── .env.example
    ├── AGENTS.md
    ├── README.md
    ├── pnpm-workspace.yaml
    └── turbo.json

Implement only the packages required by the current development phase.

## 6. Design philosophy

The website must feel like a premium fashion label rather than a generic Shopify template.

Take inspiration from:

- Zara — minimalism and editorial presentation
- House of Masaba — brand personality
- Aachho — ethnic wear presentation
- Libas — product discovery
- KALKI Fashion — occasion and bridal shopping
- Sabyasachi — luxury visual identity

Do not directly copy their branding, layouts, photographs or proprietary assets.

### Proposed brand colours

- Primary burgundy: #501C32
- Antique gold: #C6A36B
- Ivory: #FAF5EB
- Deep emerald: #183C32
- Charcoal: #24211F

### Typography

- Elegant serif typography for editorial headlines.
- Clean sans-serif typography for navigation, pricing and functional UI.
- Consider Cormorant Garamond and DM Sans as initial candidates.

### UI principles

- Mobile-first responsive design.
- Large, high-quality product photography.
- Generous whitespace.
- Editorial collection layouts.
- Subtle animations.
- Consistent design tokens.
- Accessible text contrast.
- No unnecessary gradients or visual clutter.
- No generic dashboard-style cards on the customer-facing website.
- Avoid animations that negatively affect performance or accessibility.
- Use explicitly labelled placeholder content until real photography and products are available.

## 7. Homepage requirements

Design the homepage with the following sections:

1. Promotional announcement bar.
2. Responsive navigation and mega menu.
3. Premium editorial hero campaign.
4. Shop by category.
5. New arrivals.
6. Trending products.
7. Shop by occasion.
8. Signature collections.
9. Bestsellers.
10. Fashion editorial content.
11. Shoppable video content when available.
12. Verified customer testimonials.
13. Brand story.
14. Instagram integration.
15. Newsletter subscription.
16. Comprehensive footer.

All collections and product listings must be configurable rather than hardcoded into the application.

## 8. Product catalogue

Support the following product attributes through Shopify variants, metafields and metaobjects as appropriate:

- Product title and description
- SKU
- Selling price and compare-at price
- Size
- Colour
- Fabric
- Pattern
- Embroidery
- Occasion
- Neckline
- Sleeve type
- Fit
- Garment length
- Number of pieces
- Wash and care instructions
- Country of origin
- Manufacturer information
- Inventory availability
- Images and videos
- Size chart
- Return eligibility
- HSN information
- Tax classification

Support stitched, unstitched and semi-stitched products where applicable.

Do not maintain a duplicate authoritative product catalogue outside Shopify.

## 9. Product listing page

Provide:

- Category navigation
- Responsive product grid
- Search
- Sorting
- Price filters
- Size filters
- Colour filters
- Fabric filters
- Occasion filters
- Availability filters
- Product image previews
- Wishlist functionality
- Sale and new-arrival indicators
- Pagination or accessible load-more functionality
- Empty and error states

Product filtering must be integrated with supported Shopify catalogue functionality.

## 10. Product detail page

Every product page should support:

- High-resolution image gallery
- Image zoom
- Product videos
- Variant selection
- Dynamic price and availability
- Size guide
- Quantity selection
- Add to bag
- Buy now
- Wishlist
- Product specifications
- Fabric and care information
- Delivery information
- Return and exchange policy
- Related products
- Recently viewed products
- WhatsApp assistance
- Mobile sticky purchase controls

Never fabricate inventory availability, ratings, delivery dates or customer reviews.

## 11. Shopping cart and checkout

Implement shopping cart functionality through Shopify's Storefront Cart API.

Support:

- Adding products
- Removing products
- Updating quantities
- Selecting valid variants
- Applying discount codes
- Viewing cart totals
- Persisting cart sessions
- Handling unavailable products
- Handling price and inventory changes
- Guest checkout

Request a fresh checkout URL when the customer proceeds to checkout.

Redirect the customer to Shopify's hosted checkout.

Do not build an independent payment collection or checkout engine.

Never trust client-side prices or order totals.

## 12. Customer accounts

Use Shopify Customer Account API and supported authentication flows.

Provide:

- Customer sign-in
- Customer profile
- Saved addresses
- Order history
- Order details
- Shipment tracking
- Wishlist
- Logout

Use secure session handling and appropriate OAuth/OIDC flows.

Do not create a separate password database.

Where functionality is not natively supported, document the proposed extension before implementation.

## 13. India-specific business requirements

The platform must be designed to support:

- INR currency
- Indian address formats and PIN codes
- UPI payments
- Debit and credit cards
- Net banking
- Cash on delivery
- GST-compliant invoicing
- HSN codes
- Shipping charges
- Shipping serviceability
- Order tracking
- COD verification
- Returns and exchanges
- Refund processing
- WhatsApp communication

Evaluate Razorpay and Shiprocket integrations through the Shopify ecosystem.

Validate their compatibility with the selected Shopify plan and headless architecture before production implementation.

GST invoices must be generated using a verified compliant integration.

## 14. Search engine optimisation

Implement SEO from the beginning:

- Server-rendered product and collection pages
- Dynamic metadata
- Canonical URLs
- XML sitemap
- Robots.txt
- Open Graph metadata
- Product structured data
- Breadcrumb structured data
- Organisation structured data
- Redirect management
- SEO-friendly product URLs
- Proper heading hierarchy
- Descriptive image alt text

Prevent duplicate indexing between the headless storefront and any Shopify theme storefront.

Do not index private customer pages, cart pages or internal search results.

## 15. Performance and accessibility

Target good Core Web Vitals at the 75th percentile on mobile:

- LCP: 2.5 seconds or less
- INP: 200 milliseconds or less
- CLS: 0.1 or less

Use:

- Server components where appropriate
- Responsive image optimisation
- Lazy loading
- CDN caching
- Explicit cache invalidation
- Font optimisation
- Minimal client-side JavaScript
- Responsive image dimensions
- Skeleton loading states

Never publicly cache customer-specific information.

Target WCAG 2.2 AA accessibility.

Test on low-bandwidth mobile connections and affordable Android devices.

## 16. Security and reliability

Mandatory requirements:

- No secrets committed to GitHub.
- No Admin API credentials exposed to the browser.
- Server-only handling of private credentials.
- Secure cookies and session management.
- Input validation.
- Protection against XSS and CSRF where applicable.
- Rate limiting for sensitive custom endpoints.
- Content Security Policy and appropriate security headers.
- Webhook signature verification.
- Idempotent custom webhook processing.
- Sensitive data redaction in application logs.
- Dependency vulnerability scanning.
- Privacy-aware analytics and consent management.
- Graceful handling of third-party service failures.

Shopify must remain the source of truth for payment and order status.

Never treat a browser redirect or client-side callback as definitive proof of successful payment.

## 17. Analytics and marketing

Plan integrations for:

- Google Analytics 4
- Google Search Console
- Google Merchant Center
- Meta Pixel
- Meta Conversions API
- Instagram Shopping
- WhatsApp Business
- Email marketing
- Abandoned checkout recovery

Track relevant events:

- Product viewed
- Collection viewed
- Search performed
- Product added to wishlist
- Product added to cart
- Checkout initiated
- Purchase completed
- Refund completed

Use authoritative order events for purchase reporting, and prevent duplicate conversion events.

## 18. Testing requirements

Implement unit, integration and end-to-end tests.

Cover scenarios including:

- Product availability changes
- Last-item inventory contention
- Invalid product variants
- Price changes after adding to cart
- Expired cart sessions
- Invalid discounts
- Payment failures
- Checkout abandonment
- Duplicate webhook delivery
- Out-of-order webhook delivery
- Unauthorized customer access
- Mobile navigation
- Broken product images
- Shopify API failures
- Slow network conditions
- Keyboard navigation
- Responsive layouts

Use Shopify test environments and controlled test orders for payment, shipping and refund validation.

## 19. Development environments

Maintain separate configurations for:

- Local development
- Development
- Staging
- Production

Use Shopify development or test stores where appropriate.

Preview deployments must not accidentally create production orders.

CI/CD must include:

- Linting
- Formatting checks
- Type checking
- Unit tests
- Build validation
- End-to-end smoke tests
- Dependency scanning

Production deployments must support rollback.

## 20. Implementation roadmap

### Phase 1 — Foundation

- Initialise monorepo.
- Configure Next.js and TypeScript.
- Configure development tooling.
- Establish brand design tokens.
- Create responsive application shell.
- Create Shopify commerce client abstraction.
- Configure environment variables.
- Establish fixture-based development mode.
- Configure automated testing and CI.
- Document architectural decisions.

### Phase 2 — Storefront

- Homepage
- Navigation
- Product catalogue
- Collections
- Product detail pages
- Search and filtering
- Responsive mobile experience
- SEO foundations

### Phase 3 — Commerce integration

- Connect live Shopify catalogue.
- Product variants and pricing.
- Shopping cart.
- Hosted checkout.
- Customer authentication.
- Order history.
- Error handling and cache invalidation.

### Phase 4 — Business readiness

- Payment configuration
- Shipping integration
- GST invoicing
- Returns and exchanges
- Legal policies
- Analytics
- Marketing integrations
- Security testing
- Performance optimisation
- Production readiness testing

### Phase 5 — Mobile experience

- Progressive Web App capabilities
- Android application
- iOS application
- Shopify Checkout Kit
- Push notifications
- Deep linking
- Shared authentication where supported

Native applications should not block the initial website launch.

### Phase 6 — Advanced features

- AI-powered fashion stylist
- Virtual try-on
- Personalised recommendations
- Shoppable reels
- Complete-the-look recommendations
- Loyalty programme
- Multilingual shopping
- International commerce

Do not implement these features during initial development.

## 21. Instructions to the coding agent

Act as a principal software architect, senior frontend engineer, e-commerce specialist and UI/UX engineer.

Follow these rules:

1. Inspect the existing repository before modifying files.
2. Create architecture documentation before implementing major functionality.
3. Follow established engineering best practices.
4. Prefer simple, maintainable architecture over unnecessary abstractions.
5. Verify Shopify API capabilities against official documentation.
6. Do not use deprecated Shopify Checkout APIs.
7. Never invent API fields or assume integrations are supported.
8. Clearly document assumptions and technical limitations.
9. Keep reusable commerce logic separate from presentation components.
10. Do not introduce dependencies without justification.
11. Write tests alongside functionality.
12. Do not proceed to the next phase until the current phase passes its acceptance criteria.
13. Do not hardcode credentials or production business data.
14. Do not recreate functionality already provided reliably by Shopify.
15. Maintain a README, architecture decision records and implementation progress documentation.
16. Do not deploy to production or incur paid service charges without approval.

## 22. Initial assignment

Begin with Phase 1 only.

First, produce:

- Proposed architecture
- Repository structure
- Dependency selection
- Architecture decision records
- Environment variable specification
- Implementation task breakdown
- Testing strategy

Then initialise the project and implement the foundation.

Create a polished, mobile-first homepage using clearly identified sample product data and a replaceable commerce provider.

The application must run locally without requiring live Shopify credentials.

Use a real Shopify development store or Shopify's official mock Storefront API when integration testing becomes necessary.

Ensure that the foundation builds successfully, passes linting and type checking, and includes initial automated tests.

At completion, report:

- Files created or modified
- Architectural decisions
- Implemented functionality
- Test results
- Known limitations
- Required Shopify configuration
- Recommended next implementation tasks
