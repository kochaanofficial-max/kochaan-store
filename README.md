# KOCHAAN — Luxury Fragrance Store

Premium dark/light themed e-commerce storefront built with **Next.js 15 (App Router) · Prisma · NextAuth v5 · Stripe · Resend**.

## Quick start

```bash
npm install
cp .env.example .env      # fill in real values
npm run db:push           # derives prisma/schema.dev.prisma (sqlite) and pushes it to prisma/dev.db
npm run db:seed           # demo catalogue + admin user (safe to re-run)
npm run dev               # http://localhost:3000
```

Admin demo login is seeded as `kochaan.admin@example.com` (see `.env` / seed output for the password).

## Database — two schemas, one source of truth

| File | Provider | Used by |
| --- | --- | --- |
| `prisma/schema.prisma` | **mysql** | production (Hostinger shared hosting, hPanel) — `npm run build` generates from this |
| `prisma/schema.dev.prisma` | sqlite | local dev — **generated**, never edit |

`scripts/make-dev-schema.mjs` derives the dev twin from the production schema (the
provider line changes and the MySQL-only `@db.*` types are dropped) and runs
automatically from `predev` / `db:push` / `db:studio`.
The dev copy is gitignored, so there is exactly one schema to maintain.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | regenerate dev schema + sqlite client, start Next dev |
| `npm run build` | `prisma generate` (mysql) + `next build` — what Hostinger runs |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | push the sqlite dev schema to `prisma/dev.db` |
| `npm run db:seed` | idempotent seed (upserts — re-run any time) |
| `npm run db:studio` | Prisma Studio against the local db |

## Environment

See `.env.example` for every variable. `.env` is gitignored and must never be committed.
On Hostinger (Web App → Environment variables): set `DATABASE_URL` (the app's own MySQL,
host `127.0.0.1`), `AUTH_SECRET`, `AUTH_URL`, plus optional `STRIPE_SECRET_KEY` /
`STRIPE_WEBHOOK_SECRET` / `RESEND_API_KEY` for payments and email. The full zero-to-live
walkthrough is `LIVE-GUIDE.md`.

> Note: `.env` was committed in an earlier revision of this repo. If the repository is or
> ever becomes public, rotate `AUTH_SECRET` (and any real keys that were ever present).

## Feature overview

- Storefront: home, shop (category / q / sort filters), collections, bundles, product pages with reviews + wishlist
- Cart (guest or signed-in), coupon codes, standard + express shipping math
- Checkout: Stripe (card) or dev-pay mock when no Stripe key is configured
- Order tracking for guests (`/orders` by email) and accounts
- Accounts: register / sign-in, password reset by email, wishlist, review history, profile
- Policy pages: privacy, terms, shipping and returns
- Admin: products (price/stock/visibility/featured), orders (status timeline + emails), newsletter list, email preview
- Search overlay in the navbar, dark/light themes, branded 404 + error pages, sitemap/robots
