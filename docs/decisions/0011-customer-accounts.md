# ADR-0011: Customer accounts

Status: Accepted

## Context

Phase 3c adds sign-in, profile, addresses and order history using Shopify's Customer Account API. Verified on 2026-12-01 against shopify.dev and the store's discovery documents:

- OAuth 2.0 / OpenID Connect. Endpoints from `https://{store}/.well-known/openid-configuration`; the GraphQL endpoint from `/.well-known/customer-account-api` (version 2026-10).
- Scopes `openid email customer-account-api:full`; PKCE with S256 is supported (required for public clients).
- Confidential clients authenticate to the token endpoint with HTTP Basic (`client_id:client_secret`). Token requests need an `Origin` listed in the client's JavaScript origins and a `User-Agent`.
- Callback URLs must be HTTPS; `localhost` and `http` are rejected. Shopify suggests a tunnel for development.
- API requests send the access token in `Authorization` with no `Bearer` prefix. Tokens expire (`expires_in`); refresh with `grant_type=refresh_token`.
- Logout: redirect to `end_session_endpoint` with `id_token_hint` (and `post_logout_redirect_uri`).

## Decision

- **Confidential client** (we have a server): the client secret and refresh token never reach the browser. PKCE and `state` + `nonce` are used anyway.
- **No database** (ADR-0005): the session (access token, refresh token, expiry, id token) is sealed with AES-256-GCM using `SESSION_SECRET` and stored in an httpOnly, Secure, SameSite=Lax cookie. The short-lived OAuth state (state, nonce, verifier, return path) is sealed the same way.
- **ID token**: received directly from the token endpoint over TLS, so per OpenID Connect Core §3.1.3.7 we validate `iss`, `aud`, `exp` and `nonce` rather than the signature. No JWT library needed.
- **Refresh**: account pages can't set cookies, so an expired session redirects through `/account/refresh`, which refreshes and returns to a validated relative path.
- **Routes**: `/account/login`, `/account/authorize` (callback), `/account/refresh`, `/account/logout` (POST, Origin checked). Pages under `/account` are dynamic, `noindex`, and never publicly cached.
- **Development**: login is tested through the Codespace's HTTPS forwarded URL; Vercel DEV gets its own callback URL.
- Accounts are enabled only when the Shopify provider and all account settings are configured; otherwise `/account` explains that sign-in isn't available.

## Consequences

- Each environment needs its callback, JavaScript origin and logout URLs registered in the Headless channel, and its own `SESSION_SECRET`.
- Linking the bag to a signed-in customer (logged-in checkout) is a follow-up: it needs a Storefront customer token derived from the Customer Account session.
- Wishlist stays per browser (ADR-0008) until a customer metafield sync is decided.
