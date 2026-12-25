# Raw Asset

A production-ready digital product marketplace built from the Raw Asset PRD (Phase 1 — customer-facing website). Premium minimalist design, secure checkout, private digital delivery, and an admin-ready backend — with **no admin panel exposed**.

## Stack

- **Next.js 16 (App Router)** + React 19 + TypeScript + Tailwind CSS v4
- **Prisma 6** (SQLite in the sandbox, PostgreSQL-ready schema)
- Server Actions for all mutations, route handlers for payments webhook and signed downloads
- Self-hosted **Inter Variable**, Lucide icons, procedural SVG product artwork
- Provider-independent payment layer + provider-independent email layer

## Quick start

```bash
npm install
cp .env.example .env          # then set AUTH_SECRET and APP_URL
npm run db:push               # create the schema
npm run db:seed               # 35 products, categories, collections, users, orders, reviews
npm run dev                   # http://0.0.0.0:3000
```

The seed also writes private deliverable files to `.data/private/` and generates demo purchases for the demo account.

**Demo account:** `demo@rawasset.com` / `Demo@1234`
**Sandbox test cards:** `4242 4242 4242 4242` (approved) · `4000 0000 0000 0002` (declined)
**Email:** in `console` mode, verification codes are shown on-screen in a labelled sandbox preview and written to `.data/outbox/`. Configure an HTTP email endpoint or SMTP for production delivery.

## What's implemented

- **Home** — hero with search, category grid, featured/trending/new arrivals, collections, closing CTA, JSON-LD
- **Discovery** — explore, category + subcategory pages, global search with suggestions and recent searches, filters (category, subcategory, price, format, software, type, rating), sorting, pagination that preserves query state
- **Product details** — gallery, license picker, features, included files, compatibility, version history, tags, verified reviews, related assets, Product + Breadcrumb structured data
- **Auth** — registration with email verification (6-digit code), login with remember-me, forgot/reset password, Google OAuth (env-configurable), session management with hashed tokens
- **Commerce** — wishlist, cart with license selection and duplicate prevention, checkout, sandbox card gateway, server-verified payments, payment result pages, order confirmation emails
- **Customer area** — dashboard overview, purchases, download library with file formats/sizes/versions, account settings, email change verification, password change, marketing preferences, deletion request
- **Delivery** — private storage, purchase-ownership checks, HMAC-signed short-lived download URLs, download logging, rate limits
- **Content** — contact, about, privacy, terms, refund policy, license policy, custom 404 and error states
- **SEO** — per-page metadata and canonicals, Open Graph/Twitter, `sitemap.xml`, `robots.txt`, Organization/WebSite/Product/Offer/Breadcrumb JSON-LD

## Architecture

```
src/
  app/               routes, server actions, API handlers, sitemap/robots
  components/        UI kit, layout, product, cart, checkout, dashboard, reviews
  lib/
    auth.ts          sessions, password hashing, OAuth
    cart.ts          cart/wishlist services and totals
    catalog.ts       product/category/search/filter queries
    downloads.ts     private delivery and signed URLs
    library.ts       orders, reviews, dashboard queries
    payments/        provider interface + sandbox + Stripe webhook verification
    email/           provider interface, brand templates, mail service
    security.ts      rate limiting, HMAC signing, token utilities
prisma/
  schema.prisma      all 25 PRD entities (+ settings & contact messages)
  seed.ts            deterministic demo catalog and delivery files
  catalog.json       product/category/collection content
scripts/
  gen-art.cjs        procedural SVG covers, previews, collection art
  make-og.py         social preview image
  qa.mjs             visual QA screenshots
  qa-flows.mjs       end-to-end auth, download authorization and payment tests
```

### Data model

Users, profiles, sessions, categories, subcategories, products, images, files, versions, tags, licenses, product licenses, collections, collection products, carts, cart items, wishlists, wishlist items, orders, order items, payments, download logs, reviews, email verification tokens, password reset tokens, site settings, contact messages. Roles and status fields are already in place for a future admin panel.

### Security

- bcrypt (cost 12) password hashing, HTTP-only session cookies, hashed session tokens
- Server-side authorization on every download; signed URLs expire after 10 minutes
- Payment receipt verification (HMAC) before any file is unlocked; Stripe webhook signature verification when Stripe is configured
- Rate limiting on auth, checkout, downloads and contact
- Prisma parameterized queries, React escaping, strict cookie settings, security headers
- Private pages are `noindex`; paid files are never publicly served

## Production configuration

1. Set `DATABASE_URL` to PostgreSQL and run `prisma db push` / migrations.
2. Set `APP_URL` to the public origin (used for canonical URLs, sitemap, emails).
3. Set a strong `AUTH_SECRET`.
4. Set `PAYMENT_PROVIDER=stripe` plus Stripe keys and webhook secret; configure the webhook endpoint at `/api/payments/webhook`.
5. Set `EMAIL_PROVIDER=http` (or SMTP) and the corresponding credentials.
6. Point `PRIVATE_STORAGE_ROOT` at private object storage mounted on the server (or adapt `lib/downloads.ts` to S3).
7. Optional: set Google OAuth credentials to enable Google Sign-In.

## QA

```bash
node scripts/qa-flows.mjs    # 20 end-to-end checks (registration, reset, downloads, payments, SEO)
node scripts/qa.mjs           # desktop + mobile screenshots to /tmp/qa
```

## Sandbox limitations

SQLite is used locally; the schema is written for PostgreSQL. Payment/email/Google providers run in sandbox mode until real credentials are configured. Product data is seeded demo content, and the admin panel is intentionally absent in Phase 1 — the backend entities are ready for it.
