# KOCHAAN — Live karne ki poori guide (bilkul shuru se)

Ye guide aise likhi gayi hai jaise aap ne pehli dafa website live karni hai.
Har step mein 4 cheezein hain:

- **Kahan jana hai** (konsi website, konsa page)
- **Kya karna hai** (konsa button, konsa field)
- **Kya likhna hai** (exact command ya value)
- **Check** (kaise pata chalega ke kaam ho gaya)

Jahan **Check** likha hai, wahan ruk kar tasdeeq karein. Phir agla step.

> **Sab se pehle 3 baatein**
> 1. **Local** (aapka computer) aur **live** (Hostinger) do alag cheezein hain.
>    Local par SQLite file hoti hai, live par MySQL database hota hai.
> 2. `.env` file aur `secrets/` folder **kabhi** GitHub par nahi jate. Ye already band hain.
> 3. Admin ka password live karne se pehle badalna zaroori hai (Step 5).

---

## 1. Konsa Hostinger plan lein (ye pehle tay karein)

Aap ko **Web Hosting → Unlimited** plan chahiye.
(Pehle iska naam **Business** tha. Ab zyada pages par **Unlimited** likha aata hai.)

### Kyun ye plan?

| Cheez | Web Single | Web Premium | **Unlimited** |
| --- | --- | --- | --- |
| Node.js app (ye site) | Nahi | Nahi | **Haan (5 tak)** |
| Websites | 1 | 3 | Unlimited |
| CPU cores | 1 | 1 | **2** |
| RAM | 1 GB | 2 GB | **3 GB** |
| Disk | 10 GB | 20 GB | **50 GB** |
| MySQL databases | 2 | 10 | **150** |
| Bandwidth | 100 GB | Unlimited | Unlimited |

- **Node.js app** wahi cheez hai jo ye Next.js site chalati hai. Hostinger ke plan table
  mein Single aur Premium par Node.js "Not available" likha hai. Is liye **Unlimited**.
- 2 CPU aur 3 GB RAM Next.js + database ke liye theek hai.
- 5 Node.js apps matlab future mein 4 aur site chala sakte hain.

**Cloud plan kab lein?** Jab roz 500+ orders aane lagen ya site slow lage.
Tab **Cloud Startup** par upgrade kar dein. Shuru mein zaroorat nahi.

**Paise bachane ka tareeqa:** Hostinger 12, 24 ya 48 mahine ka plan sasta deta hai.
24 mahina lein. 1 mahine wala plan sab se mehnga hota hai.

**Domain:** plan ke saath free domain milta hai (1 saal). Domain naam yahan chunein,
baad mein badalna mushkil hota hai. SSL (https) free milta hai, alag se nahi khareedna.

**Email:** Hostinger ka mailbox na khareedein. Order emails **Resend** se jayengi (free
plan 3,000 email/mahina). `orders@aapka-domain.com` Resend mein banega.

### Kharidne ka tareeqa (step by step)

1. Browser mein `hostinger.com` kholein.
2. Top menu → **Hosting** → **Web Hosting**.
3. **Unlimited** card par **Choose plan** dabayein.
4. **Duration**: 24 months chunein (sab se sasta per month).
5. **Domain**: naya domain search karein ya "I already have a domain" chunein.
6. Account banayein (email + password). Password strong rakhein.
7. Payment karein (card/PayPal).
8. Email aayegi "Your hosting is ready". hPanel khul jayega.

**Check:** hPanel → **Websites** mein aapki site (domain) dikhe, status **Active**.

---

## 2. Kya kya chahiye (poori list)

| Cheez | Kahan se | Kitne ka | Kis liye |
| --- | --- | --- | --- |
| Hostinger **Unlimited** | hostinger.com | plan ke hisaab se | site chalane ke liye |
| Domain | Hostinger ke saath free | 0 (pehla saal) | website ka pata |
| GitHub account | github.com | free | code server par bhejne ke liye |
| Stripe account | dashboard.stripe.com | free (fees per order) | card payments |
| Resend account | resend.com | free (3,000 email/mo) | order emails |
| Google Analytics | analytics.google.com | free | visits ka data |
| Node.js 22 | nodejs.org | free | computer par site chalane ke liye |
| Git | git-scm.com | free | code save/push karne ke liye |

> **Stripe note:** Canada/US mein Stripe ke liye business info chahiye. Account verify
> hone mein 1–2 din lag sakte hain. Is liye Stripe **aaj** shuru karein, deploy ke din nahi.

---

## 3. Shabdon ka matlab (ek dafa parh lein)

| Lafz | Aasan matlab |
| --- | --- |
| **Terminal** | Computer ki black window jahan command likhte hain. Mac par "Terminal" app. |
| **hPanel** | Hostinger ka control panel. Login ke baad jo page khulta hai. |
| **Env var** | Chhoti setting jis mein password/keys rakhte hain. Code mein nahi likhte. |
| **Database** | Wahan data rehta hai: products, orders, customers. |
| **Migration / db push** | Database mein tables banana (khali almari banana). |
| **Seed** | Database mein shuru ka data bharna (20 products, coupon, admin). |
| **Build** | Code ko chalne ke qabil banana. |
| **Deploy** | Build ko server par live karna. |
| **Webhook** | Stripe ka message: "payment ho gayi". |
| **Cron job** | Server par har 10 minute chalne wala chhota kaam (stock wapas karna). |
| **Repo** | GitHub par code ka folder. |

---

## 4. Step 1 — Site apne computer par chala kar dekhein

Pehle local par sab theek chale, phir live karein. Is tarteeb se ghaltiyan kam hoti hain.

### 4.1 Terminal kholein aur project folder mein jayein

```bash
cd "/Users/mac/Documents/Websites/Kochaan/kochaan-store"
npm install
```

**Check:** command bina laal error ke khatam ho.

### 4.2 Settings file banayein

```bash
cp .env.example .env
```

Ab `.env` file ko editor mein kholein aur ye values bharein:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="<32+ random characters>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
STRIPE_SECRET_KEY="placeholder"
STRIPE_WEBHOOK_SECRET="placeholder"
RESEND_API_KEY="placeholder"
```

`AUTH_SECRET` banane ke liye terminal mein:

```bash
openssl rand -base64 32
```

Jo lamba text aaye, usay copy karke `AUTH_SECRET` mein daal dein.

### 4.3 Database aur data

```bash
npm run db:push
npm run db:seed
npm run dev
```

**Check:** terminal mein `Upserted 20 products` aaye. Browser mein
`http://localhost:3000` khule. `/shop` par 20 products hon.

> Site band karne ke liye terminal mein `Ctrl + C` dabayein.

---

## 5. Step 2 — Admin password badlein

Admin ka email `kochaan.admin@example.com` hai. Password default hai, is liye badalna zaroori hai.

```bash
node scripts/set-admin-password.mjs "ApnaNayaPassword123"
```

**Check:** `http://localhost:3000/account` par naye password se sign-in ho jaye, phir
`/admin` khule.

Password password-manager mein save karein. Guide, WhatsApp ya GitHub par na likhein.

> Live database ka password baad mein badlega (Step 7 ke baad, wahi command live
> `DATABASE_URL` ke saath).

---

## 6. Step 3 — hPanel ka chhota tour

Hostinger par login karein. Left side menu mein ye cheezein milengi:

| Menu | Kaam |
| --- | --- |
| **Websites** | site add karna, deploy dekhna, logs |
| **Databases** | MySQL database banana |
| **Advanced → Cron Jobs** | waqt-waqt par chalne wala kaam |
| **Domains** | domain jodna, DNS |
| **Files** | server ki files dekhna |
| **Account → Security** | 2-factor login on karna |

Abhi sirf dekh lein, kuch nahi badalna.

---

## 7. Step 4 — MySQL database banayein

Ye database live site ka data rakhega.

1. hPanel → **Websites** → apni site ke saath **Manage**.
2. Left menu → **Databases** → **MySQL Databases**.
3. **Create a new database** → naam: `kochaan` → **Create**.
4. Hostinger naam ke aage apna account number laga deta hai. Aise dikhega:
   - Database: `u123456789_kochaan`
   - User: `u123456789_kochaan`
5. **Connection details** par click karein. 5 cheezein likh lein:
   **Host**, **Port (3306)**, **Database**, **User**, **Password**.

**Check:** list mein database dikhe aur status **Assigned** ho.

### 7.1 Tables aur data daalein (phpMyAdmin se — sab se aasan)

Remote MySQL option har plan par nahi milta, aur ghar ke internet ka IP badalta
rehta hai. Is liye browser se import karein.

1. hPanel → **Databases** → **MySQL Databases** → database ke aage **Enter phpMyAdmin**.
2. Left side apni database par click karein → upar **Import** tab.
3. **Choose File** → `kochaan-live-setup.sql` → neeche **Import**.
   Is file mein 11 tables + 24 products + reviews + coupons + admin hain.
4. Green line aaye: *"Import has been successfully finished"*.
5. `Product` table kholain → **24 rows**.

**Check:** left side 11 tables dikhein aur `Product` mein 24 rows hon.

> Dusri dafa import karna ho (tables pehle se bane hain) to sirf `kochaan-data.sql`
> import karein. Us mein sirf rows hain, tables nahi.

**Admin login:** `kochaansslb@gmail.com`. Password wahi jo seed ke waqt diya tha.
Pehla login ke baad password badal dein (Step 5).

### 7.2 Terminal se karna ho to (advanced)

Remote MySQL page mil jaye to:

```bash
export DATABASE_URL="mysql://u123456789_kochaan:PASSWORD@srvXXXX.hstgr.io:3306/u123456789_kochaan"
npx prisma db push --schema prisma/schema.prisma
ADMIN_EMAIL="kochaansslb@gmail.com" ADMIN_PASSWORD="NayaPassword123" node prisma/seed.mjs
unset DATABASE_URL && npm run db:push
```

> IP badalta rehta hai, is liye aksar `P1000` error aata hai. Us ka matlab: ye IP
> whitelist mein nahi. phpMyAdmin ka tareeqa is se aasan hai.

> Aakhri line zaroori hai: local site wapas file database par aani chahiye. Warna test
> orders asli database mein chale jayenge.

---

## 8. Step 5 — Stripe (card payments)

1. `dashboard.stripe.com` → account banayein → business info bharein.
2. Upar **Test mode** on rakhein. Pehle test, baad mein live.
3. **Developers → API keys** → **Secret key** copy karein (`sk_test_...`).
4. **Developers → Webhooks → Add endpoint**:
   - Endpoint URL: `https://aapka-domain.com/api/stripe/webhook`
   - Events (teeno chunein):
     - `checkout.session.completed`
     - `checkout.session.expired`
     - `charge.refunded`
5. Endpoint banne ke baad **Signing secret** copy karein (`whsec_...`).

> `checkout.session.expired` kyun? Customer payment page band kar de to 30 minute mein
> stock khud wapas aa jata hai. Ye event usi ka signal hai.

**Live keys kab?** Jab test order safal ho jaye (Step 13). Phir Test mode off karein,
nayi `sk_live_...` key aur naya webhook secret lein, aur env vars update kar ke redeploy karein.

---

## 9. Step 6 — Resend (order emails)

1. `resend.com` → sign up (GitHub se kar sakte hain).
2. **Domains → Add Domain** → `aapka-domain.com`.
3. Resend 3–4 DNS records dikhayega (SPF, DKIM). Inhein Hostinger mein daalein:
   hPanel → **Domains** → apna domain → **DNS / Nameservers** → **Add record**.
   Jo type/name/value Resend ne diya, wahi copy karein.
4. Resend mein wapas → **Verify** → status **Verified** hone tak wait (10–30 minute).
5. **API Keys → Create API Key** → naam `kochaan` → key copy karein (`re_...`).

**Check:** Resend mein domain ke aage green tick **Verified**.
`orders@aapka-domain.com` bhi wahin sender ke tor par kaam karega.

---

## 10. Step 7 — Google Analytics 4 (visits ka data)

1. `analytics.google.com` → **Admin** → **Create → Property**.
2. Naam: `KOCHAAN`. Timezone: apna. Currency: **CAD**.
3. **Data streams → Add stream → Web**:
   - URL: `https://aapka-domain.com`
   - Stream name: `KOCHAAN Web`
4. Stream banne par **Measurement ID** milega: `G-XXXXXXXXXX`. Copy karein.

**Check (deploy ke baad):** GA4 → **Reports → Realtime** mein apni visit dikhe.
Agar `NEXT_PUBLIC_GA_ID` khali ho to tracking band rehti hai — koi script load nahi hoti.

---

## 11. Step 8 — Code GitHub par bhejein

1. `github.com` → **New repository** → naam `kochaan-store` → **Private** → **Create**.
2. Terminal mein:

```bash
cd "/Users/mac/Documents/Websites/Kochaan/kochaan-store"
git add src prisma public/products scripts next.config.mjs package.json package-lock.json README.md LIVE-GUIDE.md .env.example
git commit -m "KOCHAAN store: products, photos, GA4, stock reservation, security"
git remote add origin https://github.com/AAPKA-USERNAME/kochaan-store.git
git push -u origin main
```

**Check:** GitHub par code dikhe, aur `public/products` mein 20 photos hon.
`.env` file **na** dikhe (wo private rehni chahiye).

> `kochaan-laravel/` folder push na karein. Wo is project ka hissa nahi hai.

---

## 12. Step 9 — Hostinger par deploy (asli kaam)

1. hPanel → **Websites** → **Add Website**.
2. **Push your code, we host it** chunein.
3. **Import your Git repository** → **Connect with GitHub** → permission dein
   (sirf `kochaan-store` repo chunein) → repo select karein → **Deploy**.
4. Hostinger khud Next.js pehchan lega. Settings aise hon:

| Field | Value |
| --- | --- |
| Framework preset | `Next.js` |
| Branch | `main` |
| Node.js version | **22** |
| Runtime | Node.js |
| Package manager | npm |
| Build command | `build` |
| Output directory | `.next` |
| Entry file | khali chhod dein (Next.js ke liye zaroorat nahi) |

5. **Environment variables** — **build se pehle** add karein. **Add** dabayein aur
   ye list daalein (values apni):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | `mysql://u123456789_kochaan:PASS@127.0.0.1:3306/u123456789_kochaan` |
| `AUTH_SECRET` | `openssl rand -base64 32` se bana lamba text |
| `AUTH_URL` | `https://aapka-domain.com` |
| `NEXT_PUBLIC_APP_URL` | `https://aapka-domain.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://aapka-domain.com` |
| `STRIPE_SECRET_KEY` | `sk_test_...` (baad mein `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` |
| `RESEND_API_KEY` | `re_...` |
| `EMAIL_FROM` | `KOCHAAN <orders@aapka-domain.com>` |
| `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` |
| `CRON_SECRET` | `openssl rand -hex 24` ka output |

> **Zaroori:** Hostinger ke andar database host **`127.0.0.1`** hota hai.
> `localhost` na likhein — wo IPv6 (`::1`) par jata hai aur "Access denied" error deta hai.

6. **Deploy** dabayein. Build logs live chalte dikhenge. 3–8 minute lagte hain.

**Check:** logs mein `Compiled successfully` aur deploy status **Success**.
Site temporary URL par khul jaye.

> Pehli visit 5–15 second slow ho sakti hai. App idle par so jata hai, phir khud
> chalta hai. Ye normal hai.
>
> Kabhi kabhi build fail hota hai. **Deployments → failed build → View analysis**
> dabayein. Hostinger khud wajah batata hai. Aam wajah: env var missing.

### 12.1 Deploy ke baad ek dafa

```bash
curl -s https://aapka-domain.com/api/cron/expire-holds
```

Agar `401` aaye to theek hai (secret ke baghair band hai). Aage **Step 11** mein sahi
command hai.

---

## 13. Step 10 — Domain aur SSL

1. hPanel → **Domains**. Hostinger ka domain already juda hota hai.
2. Bahar se domain liya ho to **Add domain** aur nameservers Hostinger ke daalein.
3. SSL khud lagta hai. **SSL** page par status **Active** hone tak wait karein
   (kabhi 15–60 minute).
4. Agar domain baad mein juda, to env vars mein `https://aapka-domain.com` values
   already hain — sirf **Redeploy** dabayein.

**Check:** browser mein `https://aapka-domain.com` khule aur lock (🔒) dikhe.
`https://aapka-domain.com/sitemap.xml` mein asli domain likha ho (localhost nahi).

---

## 14. Step 11 — Cron job (stock wapas lana)

Customer checkout kholta hai to stock 30 minute ke liye **reserve** hota hai.
Pay na kare to stock wapas aana chahiye. Ye kaam do jagah se hota hai:

- Har naye checkout par (khud),
- Aur cron job se (safety net, har 10 minute).

1. hPanel → **Advanced** → **Cron Jobs** → **Create new cron job**.
2. Command:

```bash
curl -s -H "x-cron-secret: AAPKA_CRON_SECRET" https://aapka-domain.com/api/cron/expire-holds
```

3. Schedule: **Every 10 minutes** (ya custom: `*/10 * * * *`).
4. Save.

**Check:** command apne terminal mein chalayein. `{"ok":true,"released":0}` aana chahiye.
Galat secret ke saath `401` aata hai.

---

## 15. Step 12 — Live test (tarteeb se, tick karte jayein)

| # | Kya karein | Kya hona chahiye |
| --- | --- | --- |
| 1 | Homepage kholein | Design, hero photo, menu theek |
| 2 | Theme button (sun/moon) | Dark ↔ light, reload par yaad rahe |
| 3 | `/shop` | 20 products, filter aur sort chalein |
| 4 | Koi product kholein | Photo, price, notes, reviews |
| 5 | Add to cart → `/cart` | Qty, shipping, tax, total sahi |
| 6 | `/checkout` + coupon `KOCHAAN10` | Discount row aaye, total kam ho |
| 7 | Test card `4242 4242 4242 4242` se pay | Success page, order number |
| 8 | Email inbox | Order confirmation aaye |
| 9 | `/orders` par email daalein | Order aur status dikhe |
| 10 | `/admin` → Products | Payment ke baad stock **1 kam** |
| 11 | Checkout khol kar band kar dein, 30 min baad dekhein | Stock wapas, order `CANCELLED` |
| 12 | Do browser se aakhri bottle kharidnein | Ek order bane, doosre ko "sold out" |
| 13 | `/account` → Forgot password | Email aaye, naya password set ho |
| 14 | Admin login | Dashboard, orders, low stock |
| 15 | Stripe se refund karein | Order `REFUNDED`, stock wapas |
| 16 | `/privacy` `/terms` `/shipping` `/returns` | Chaaron khulein |
| 17 | GA4 → Realtime | Apni visit dikhe |
| 18 | Mobile par kholein | Menu aur checkout theek chalein |
| 19 | Galat URL kholein (`/xyz`) | Branded 404 |
| 20 | F12 → Console | Koi laal error nahi |

> **Asli paisa test:** test mode sab theek ho to Test mode off karein, live keys
> daalein, redeploy karein, apna ek chhota asli order karein, phir Stripe se refund kar dein.

---

## 16. Security (jo pehle se lagi hai)

Code mein ye cheezein maujood hain. Aap ko kuch karna nahi, sirf jaan lein:

| Cheez | Kya karti hai |
| --- | --- |
| Security headers | Clickjacking aur MIME sniffing band |
| Login limit | 10 galat koshish / 15 minute |
| Checkout limit | 6 checkout / 10 minute per IP |
| Orders lookup limit | 20 lookup / 10 minute per IP |
| Register / newsletter / reset limit | Script se spam band |
| `poweredByHeader: false` | Server apna version nahi batata |
| Reset token ka hash | Database se reset link dobara nahi chalta |
| Mock payment guard | Live par free order mumkin nahi |
| Atomic stock reserve | Do bande ek bottle nahi khareed sakte |
| Idempotent payment | Webhook dobara aaye to double email/stock nahi |

Aap ke 4 kaam:

1. **Admin password badlein** (Step 2).
2. **Remote MySQL** se apna IP hata dein (kaam ke baad).
3. hPanel → **Account → Security** → **2-factor login** on karein.
4. `.env` aur `secrets/` kabhi kisi ko na bhejein.

---

## 17. Rozana, hafte aur mahine ka kaam

**Roz (5 minute)**

1. `/admin` → naye orders aur low stock dekhein.
2. Paid order par tracking number likhein → **Mark shipped** (customer ko email jata hai).
3. Delivery par **Mark delivered**.

**Hafte mein**

- Stock update karein (Products → stock).
- Naye reviews check karein (verify ya delete).
- Newsletter subscribers export karein.

**Mahine mein**

- **Backup:** hPanel → **Databases** → **phpMyAdmin** → **Export** → SQL → save.
- Sales report: `/admin` mein revenue aur orders.
- Purane coupons band karein.
- Hostinger **Resource usage** dekhein. Red line ke qareeb ho to plan upgrade karein.

---

## 18. Troubleshooting (aam galtiyan aur hal)

| Masla | Wajah | Hal |
| --- | --- | --- |
| Build fail: `URL must start with the protocol mysql://` | Build ke waqt `DATABASE_URL` ghalat | App env vars mein MySQL URL, `127.0.0.1` |
| `Access denied for user ... '@'::1'` | URL mein `localhost` | `127.0.0.1` karein |
| Computer se `Access denied` | IP allow nahi | hPanel → Remote MySQL → IP add |
| `Table ... doesn't exist` | Schema push nahi hua | Step 7.2 dobara |
| Payment hua, order `PENDING` | Webhook nahi chala | Stripe → Webhooks → attempts dekhein; secret check |
| Emails nahi aa rahe | Domain unverified | Resend mein verify + `EMAIL_FROM` |
| Login ke baad `UntrustedHost` | `AUTH_URL` nahi | `AUTH_URL=https://aapka-domain.com` |
| `/admin` login ke baad wapas login par | User ka role ADMIN nahi | Seed `ADMIN_EMAIL` se dobara |
| "Card payments are not available" | Stripe key nahi | `STRIPE_SECRET_KEY` set + redeploy |
| Photos 404 | JPGs commit nahi hue | `git add public/products` → push |
| GA4 mein data nahi | ID nahi ya deploy purana | ID set + redeploy + Realtime |
| Cron `401` | Secret match nahi | Cron command aur `CRON_SECRET` same karein |
| Site 503 | Plan ka resource limit | Resource usage dekhein, upgrade |
| Pehli visit slow | App idle tha | Normal, dobara kholein |

---

## 19. Cheat sheet (copy kar ke rakh lein)

```bash
# local
npm install
npm run db:push
npm run db:seed
npm run dev
npm run typecheck
npm run build

# admin password
node scripts/set-admin-password.mjs "ApnaNayaPassword123"

# live database (apne computer se)
export DATABASE_URL="mysql://USER:PASS@srvXXXX.hstgr.io:3306/DB"
npx prisma generate --schema prisma/schema.prisma
npx prisma db push --schema prisma/schema.prisma
unset DATABASE_URL && npm run db:push

# secrets
openssl rand -base64 32      # AUTH_SECRET
openssl rand -hex 24         # CRON_SECRET
curl -s https://ifconfig.me  # apna IP

# redeploy = GitHub par push (Hostinger khud build karta hai)
git add -A && git commit -m "update" && git push
```

---

## 20. Launch checklist (print kar lein)

```
[ ] Hostinger Unlimited plan + domain
[ ] Local: npm run build clean
[ ] Admin password badla + password manager mein save
[ ] MySQL database bana + connection details
[ ] Schema + seed live database par
[ ] Stripe keys + webhook (completed, expired, refunded)
[ ] Resend domain verified + EMAIL_FROM
[ ] GA4 property + NEXT_PUBLIC_GA_ID
[ ] Saari env vars Hostinger app mein
[ ] GitHub push (20 photos ke saath)
[ ] Deploy: Next.js, Node 22, build `build`, output `.next`
[ ] Domain + SSL active
[ ] Cron job (expire-holds) chal raha
[ ] Live test ke 20 points
[ ] Chhota asli order + refund
[ ] sitemap/robots par asli domain
[ ] Remote MySQL IP hata diya
[ ] Pehla backup le liya
```

---

## 21. Abhi site mein kya nahi hai (launch ke baad add kar sakte hain)

- Cookie consent banner (abhi sirf zaroori cookies)
- Customer khud cancel/return request na kar sakta
- Product gallery (ek se zyada photo), size variants, back-in-stock alert
- Abandoned cart emails, live shipment tracking link
- Image storage (R2/Cloudinary) — admin se upload deploy par replace ho sakta hai
- Meta Pixel (sirf GA4 laga hai)
- Multi-currency / COD (abhi sirf card, CAD)
