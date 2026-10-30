# KOCHAAN — Manual Testing Guide

A step-by-step checklist for walking the whole storefront by hand: what to open,
what to click, and exactly what you should see. Run it end-to-end before any
release.

---

## 0. Start the app

```bash
npm install
cp .env.example .env        # first time only
npm run db:push             # create/refresh prisma/dev.db
npm run db:seed             # catalogue, coupons, admin user (safe to re-run)
npm run dev                 # http://localhost:3000
```

| What | Value |
| --- | --- |
| Storefront | http://localhost:3000 |
| Admin login | `kochaan.admin@example.com` / `KochaanAdmin!2025` |
| Payment | No Stripe key → mock pay page (dev only) |
| Emails | No Resend key → printed in the terminal as `[email:dev] …` |
| Coupons | `KOCHAAN10` (10%), `WELCOME15` (15% over $100), `EID20` (20% over $200) |

Keep the terminal visible: order confirmations and status emails are logged there.

---

## 1. Navbar & themes — open the homepage

1. Look at the menu: **SHOP · NEW ARRIVALS · BEST SELLERS · COLLECTIONS · BUNDLES · TRACK MY ORDER**.
   - Every item must sit on **one line**. Resize the window to 1280 px wide (and up to 1440): nothing wraps, nothing is cut off, the right-hand icons stay visible.
2. Hover the first four items → dropdown opens, chevron rotates, a gold underline appears. *Bundles* and *Track My Order* have no dropdown.
3. Click the sun/moon icon → **dark ↔ light** switches instantly with no white flash on reload. Reload the page: the last choice is remembered.
4. Shrink the window under 1280 px → the menu becomes a **hamburger**. Open it: all six items appear with their sub-links, indented.
5. Click the search icon → the search drawer opens under the bar.

**Screenshots for reference:** `screenshots/home-dark.png`, `screenshots/home-light.png`.

## 2. Homepage

- Hero buttons: **Shop the Collection** → `/shop`, **The Atelier** → `/about`.
- Scroll through the sections; the nav anchors **New Arrivals** and **Best Sellers** (hover those two menu items) jump to the matching homepage sections.
- Product cards show the supplied product photos, price, size, and an **Add to cart** button.
- Hero media, gold accents and the marquee/stats render in both themes.

## 3. Shop, search, collections, bundles

| Check | Where | Expected |
| --- | --- | --- |
| Category filter | `/shop?category=Oud` | Only oud fragrances; chip highlighted |
| Sorting | `/shop?sort=new`, `?sort=best`, `?sort=price-asc`, `?sort=price-desc` | Order changes each time |
| Search | navbar search icon → type `oud` | Results page: “3 RESULTS FOR “OUD”” |
| Search suggestions | `/search` page | OUD / ATTAR / ROSE / EXTRAIT chips work |
| Collections | `/collections` | Four families + links into each category |
| Bundles | `/bundles` | Bundle price < sum of parts, “YOU SAVE $…”, **Add set to bag** fills the cart |
| Stock honesty | `/collections` | Low stock shows “Only 4 left”; sold-out shows “Sold out” |

## 4. Product page — `/product/noir-oud`

1. Breadcrumb, rating, price, description, olfactory pyramid (Top/Heart/Base) all render.
2. **Quantity stepper**: `−` stops at 1, `+` stops at the stock level (e.g. 12).
3. **Add to Case** → toast “Noir Oud · 3 added to your case”; the cart badge/contents match the number you chose.
4. **Wishlist heart** toggles → toast “Saved to wishlist”; open `/wishlist` and it is listed.
5. Stock line: >5 “In stock · ships in 1–2 days”, 1–5 “Only N left”, 0 “Sold out” with the button disabled.
6. **Reviews**: post a review while signed in → toast “Thank you for your review”, form switches to “Update your review”.
   - The **✓ Verified** badge only appears for a product you have actually bought.
7. **More from Oud** links to the sibling product.

## 5. Cart — `/cart`

1. `+` / `−` change quantities; `−` at 1 removes? (it sets 0 → removes) — the totals recalculate immediately.
2. Totals, with tax at 8%:
   - Under $150 → Shipping `$12`
   - **$150 or more → Shipping `Complimentary`** and the progress line disappears
   - Amounts with cents always show two digits (`$936.36`, `$642.60`), whole dollars stay clean (`$289`).
3. Empty the cart → “Nothing chosen yet” state with a **Browse the Collection** button.

## 6. Checkout — `/checkout`

1. Submit empty → “Please fill in Full name” style errors, no navigation.
2. **Courier tab** (for a $289 cart):
   - Signature Standard → `Complimentary`
   - Express Courier → `$37` (flat $12 + $25 surcharge, always)
3. **Coupon**: enter `KOCHAAN10` → toast “KOCHAAN10 applied — 10% off”, Discount row appears, tax and total drop accordingly. An invalid code shows an error and applies nothing.
4. Fill the address and press **Pay $…** → you land on the mock payment page showing the **same total** as the button.
5. Press **Pay (simulate)** → redirected to `/checkout/success?order=KCH-####`.

**Success page must show** “Order confirmed.” plus the order number and the two buttons — not a spinner. Your cart is emptied automatically.

7. In the terminal look for: `[email:dev] order confirmation KCH-1007 → your.email@…`

## 7. Order tracking — `/orders`

**Signed in:** no email box — “Every order placed on this account”, your orders, or the empty state (“No orders yet”).

**Signed out:** enter the checkout email → the order appears with the stepper:
`PLACED → PAID → IN ATELIER → SHIPPED → DELIVERED`, line items and total.

- Wrong email → “No orders found for that email.”
- Cancelled/refunded orders show a red **Cancelled**/**Refunded** badge instead of the stepper.

## 8. Account — `/account`

1. **Create account** tab → register a new email → toast “Welcome to the maison.” and you land on the homepage signed in.
2. Visit `/account` again → **dashboard**, not a sign-in form: welcome name, order count, wishlist, profile (name/email/membership), **Sign out**, and an **Admin** button for staff only.
3. Wrong password → toast “Wrong email or password”.
4. Deep-link test: sign out, open `/account?callbackUrl=/wishlist`, sign in → you land on `/wishlist` (external `https://…` values are ignored).
5. **Sign out** → the header returns to the account icon.

## 9. Admin — `/admin` (staff login)

1. **Dashboard**: revenue (paid only), order count, customer count, low-stock SKUs, recent orders with statuses.
2. **Orders** tab — walk one order forward:
   - `Mark paid` on a PENDING order → status PAID, **stock decreases**, one confirmation email is logged.
   - `Send to atelier` → `Mark shipped` → terminal logs `[email:dev] Order KCH-#### · In the atelier → …` (and “On its way”, “Delivered”).
   - `Details` shows the timeline; impossible jumps are rejected (409).
3. **Products** tab — edit **price** or **stock** inline (toast “<name>: stock updated”), toggle **Live** (hides it from the storefront), **Featured** and **Best** (homepage placement). Reload: values persist.
4. **New product** (same tab) → the form opens:
   - Fill **Name**, **Category** (Oud / Rose / Attar / Extrait), **Size**, **Price**, **Stock**, **Description**.
   - **Product photo**: choose a file (JPEG/PNG/WebP/AVIF, max 5 MB) — you get a thumbnail preview, the file name with a *remove* link, and the brand-photo dropdown greys out while a file is chosen. Submit uploads it to `/uploads/…` (auto-resized to 1400 px wide) and the image shows on the product page. Picking *…or use a brand photo* instead keeps the supplied shots.
   - **Sections** pills decide placement: *New Arrivals + Hero*, *Best Sellers*, and *Live in shop*.
   - Submit → toast `“<name> created · /product/<slug>”`, the list refreshes.
   - Then check the storefront: open `/product/<slug>` (breadcrumb shows the category), `/shop?category=<Category>` lists it, and the homepage shows it **only** in the sections you ticked.
   - Re-submitting the same name is fine — slugs de-duplicate (`royal-rose-extrait-2`).
5. **Email preview** → renders the order email as the customer would receive it.
6. Non-staff user visiting `/admin` → redirected to `/account?callbackUrl=/admin`.

> **Best Sellers shelf:** the first time a product is flagged *Best*, that shelf shows **only** staff-flagged products (flag up to 4). With nothing flagged it falls back to the price-ordered shelf.

## 10. Newsletter — footer, every page

Enter an email → toast success. Submit the same email again → still success (idempotent, no duplicate row). Invalid address → “Please enter a valid email address.”
Check `/admin` → newsletter list.

## 11. Production / SEO checks

```bash
npm run typecheck   # tsc --noEmit, no errors
npm run build       # prisma generate + next build, exit 0
```

- `/sitemap.xml` and `/robots.txt` → in production the URLs must show your **real domain**, never `localhost`. Set `NEXT_PUBLIC_APP_URL` **and** `NEXT_PUBLIC_SITE_URL` to `https://your-domain.com`.
- `robots.txt` disallows `/admin`, `/api/`, `/checkout`, `/account`.
- Unknown URL → branded **404** page with working buttons.
- Browser console (F12) → no red errors on home, shop, product, cart, checkout, account, admin.
- Every page in dark **and** light theme.
- Mobile pass at 390 px: hamburger menu, stacked hero, usable checkout.

---

## Quick 3-minute smoke test

1. `/` loads, menu on one line, theme toggle works.
2. `/product/noir-oud` → qty 2 → Add to Case.
3. `/cart` → totals correct, shipping complimentary over $150.
4. `/checkout` → code `KOCHAAN10` → Pay → **Pay (simulate)**.
5. Success page says **Order confirmed** with the order number.
6. Sign out → `/orders` → look the order up by email → stepper shows *Paid*.
7. Log in as admin → `/admin` → advance the order → terminal shows the `[email:dev]` line.

## Known dev-only notes

- **Google Fonts warning** (`Failed to download Manrope`) appears when offline; Next falls back to a system stack. It does not occur with internet access.
- **Stripe**: add `STRIPE_SECRET_KEY` to switch from the mock pay page to real Stripe Checkout.
- **Emails**: add `RESEND_API_KEY` to actually send; until then every message is printed as `[email:dev]`.
- **Footer social icons** are placeholders (`#`) until real profile URLs are supplied.
- To reset local data: `npm run db:push && npm run db:seed`.
