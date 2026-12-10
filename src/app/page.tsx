import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard, ProductImage } from "@/components/ProductCard";
import { formatPrice } from "@/lib/money";
import type { HomeProduct } from "@/types/home";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rare Ouds, Attars & Extraits" };

const FAMILIES = [
  { slug: "Oud", label: "Oud", notes: "Smoke · resin · depth" },
  { slug: "Rose", label: "Rose", notes: "Taif · damask · petal" },
  { slug: "Attar", label: "Attar", notes: "Oil · alcohol-free" },
  { slug: "Extrait", label: "Extrait", notes: "Highest concentration" },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Distilled",
    note: "Oud from Laos and roses from Taif, run slowly through copper in small batches.",
  },
  {
    n: "02",
    title: "Rested",
    note: "The concentrate sits in glass for three months until every note settles.",
  },
  {
    n: "03",
    title: "Numbered",
    note: "Filled, wax-sealed and numbered by hand before it leaves the atelier.",
  },
] as const;

const FALLBACK_REVIEWS = [
  {
    quote:
      "Wore it to a dinner and three people asked what it was. It stays close for hours.",
    author: "Ayesha K.",
    product: "Taif Rose Attar",
    rating: 5,
  },
  {
    quote:
      "The oud is smoky without being harsh — the dry-down is where it earns its price.",
    author: "Omar R.",
    product: "Noir Oud",
    rating: 5,
  },
  {
    quote:
      "Arrived wax-sealed with the number on the label. It feels like a piece, not a product.",
    author: "Sana M.",
    product: "Royal Oud Intense",
    rating: 5,
  },
] as const;

export default async function HomePage() {
  const [featured, flaggedBest, categoryPool, reviews, productCount] =
    await Promise.all([
      prisma.product.findMany({
        where: { isFeatured: true, isActive: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.product.findMany({
        where: { isActive: true, isBestSeller: true },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.product.findMany({
        where: { isActive: true, imageKey: { not: null } },
        select: { category: true, imageKey: true },
      }),
      prisma.review.findMany({
        where: { verified: true },
        orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
        take: 3,
        include: { product: { select: { name: true } } },
      }),
      prisma.product.count({ where: { isActive: true } }),
    ]);

  // Staff pick Best Sellers; until anything is flagged, fall back to price.
  const bestSellers =
    flaggedBest.length > 0
      ? flaggedBest
      : await prisma.product.findMany({
          where: { isActive: true },
          orderBy: { priceCents: "desc" },
          take: 4,
        });

  const hero = featured[0] ?? bestSellers[0] ?? null;
  const shelf = featured.length > 0 ? featured.slice(0, 4) : bestSellers.slice(0, 4);

  const plates = [
    ...new Map(
      categoryPool
        .filter((p) => p.imageKey && p.imageKey !== hero?.imageKey)
        .map((p) => [p.imageKey as string, p]),
    ).values(),
  ].slice(0, 2);

  const testimonials =
    reviews.length > 0
      ? reviews.map((r) => ({
          quote: r.body,
          author: r.author,
          product: r.product.name,
          rating: r.rating,
        }))
      : FALLBACK_REVIEWS.map((r) => ({ ...r }));

  const primary = testimonials[0];
  const rest = testimonials.slice(1);

  const serialize = (p: (typeof featured)[number]): HomeProduct => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    sizeMl: p.sizeMl,
    priceCents: p.priceCents,
    compareAtCents: p.compareAtCents,
    stock: p.stock,
    imageKey: p.imageKey,
  });

  return (
    <main>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-24">
          <div className="rise">
            <p className="kicker">Maison de parfum — Lahore</p>
            <h1 className="display-hero mt-8">
              Scents made slowly, in small batches.
            </h1>
            <p className="lede mt-8 max-w-xl">
              Oud from Laos, rose picked at dawn in Taif, saffron from Kashmir.
              Every composition rests in glass for three months, then is filled,
              sealed and numbered by hand.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
              <Link href="/shop" className="link-cta">
                Shop the collection →
              </Link>
              <Link href="/about" className="link-cta text-muted">
                Inside the maison →
              </Link>
            </div>
          </div>

          <div className="rise rise-delay-1">
            {hero ? (
              <Link href={`/product/${hero.slug}`} className="group block">
                <div className="relative overflow-hidden border border-line bg-sunken">
                  <ProductImage
                    imageKey={hero.imageKey}
                    alt={`${hero.name} — KOCHAAN flacon`}
                    priority
                    sizes="(min-width: 1024px) 44vw, 100vw"
                    className="aspect-[4/5] w-full"
                  />
                  <span className="absolute top-0 left-0 bg-background/92 px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-muted uppercase backdrop-blur-sm">
                    {hero.category} — numbered edition
                  </span>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                  <div>
                    <p className="font-display text-2xl leading-none font-medium transition-colors group-hover:text-gold">
                      {hero.name}
                    </p>
                    <p className="mt-1.5 font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                      Plate 01 — {hero.sizeMl} ml
                    </p>
                  </div>
                  <p className="font-mono text-sm tabular-nums">
                    {formatPrice(hero.priceCents)}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="border border-line">
                <ProductImage
                  imageKey={null}
                  alt="KOCHAAN flacon"
                  className="aspect-[4/5] w-full"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Facts line ───────────────────────────────────────── */}
      <section className="border-b border-line">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-5 py-8 sm:grid-cols-4">
          {[
            { label: "Compositions", value: String(productCount), note: "in the house" },
            { label: "Maceration", value: "3 mo", note: "in glass" },
            { label: "Dispatch", value: "48 h", note: "worldwide" },
            { label: "Editions", value: "1:1", note: "numbered" },
          ].map((fact, i) => (
            <div
              key={fact.label}
              className={`border-line sm:border-l sm:pl-8 ${
                i === 0 ? "sm:border-l-0 sm:pl-0" : ""
              }`}
            >
              <dt className="font-mono text-[9px] tracking-[0.2em] text-faint uppercase">
                {fact.label}
              </dt>
              <dd className="mt-2 flex items-baseline gap-3">
                <span className="font-display text-3xl leading-none font-medium">
                  {fact.value}
                </span>
                <span className="font-mono text-[9px] tracking-[0.14em] text-faint uppercase">
                  {fact.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── 01 — Collection ──────────────────────────────────── */}
      <section id="new-arrivals" className="scroll-mt-40 border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">01 — The collection</p>
              <h2 className="display-lg mt-5">The latest from the atelier</h2>
            </div>
            <Link href="/shop" className="link-cta">
              All {productCount} compositions →
            </Link>
          </div>

          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {shelf.map((p) => (
              <ProductCard key={p.id} product={serialize(p)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Plates ───────────────────────────────────────────── */}
      {plates.length > 0 && (
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-7xl gap-px bg-line sm:grid-cols-2">
            {plates.map((p, i) => (
              <figure key={`${p.category}-${p.imageKey}`} className="bg-background">
                <ProductImage
                  imageKey={p.imageKey}
                  alt={`${p.category} raw material`}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="h-80 w-full sm:h-96"
                />
                <figcaption className="flex items-center justify-between gap-4 px-4 py-2.5 font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                  <span>Plate 0{i + 2}</span>
                  <span>{p.category} — the raw material</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ── 02 — Families ────────────────────────────────────── */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
          <p className="eyebrow">02 — The families</p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h2 className="display-lg">Classified by raw material.</h2>
            <p className="max-w-sm text-sm leading-7 text-muted">
              Each family shares a material and a temperament. Start with the one
              you recognise; the rest follow.
            </p>
          </div>

          <ul className="mt-12 divide-y divide-line border-y border-line">
            {FAMILIES.map((f, i) => (
              <li key={f.slug}>
                <Link
                  href={`/shop?category=${f.slug}`}
                  className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-6 gap-y-2 py-7 sm:grid-cols-[2.5rem_1fr_1fr_auto]"
                >
                  <span className="font-mono text-[10px] text-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-3xl font-medium transition-colors group-hover:text-gold md:text-4xl">
                    {f.label}
                  </span>
                  <span className="col-start-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase sm:col-start-3">
                    {f.notes}
                  </span>
                  <span className="col-start-2 font-mono text-[10px] tracking-[0.16em] text-faint uppercase underline underline-offset-4 transition-colors group-hover:text-gold sm:col-start-4">
                    Shop →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 03 — Atelier ─────────────────────────────────────── */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-24">
          <div className="relative overflow-hidden border border-line bg-sunken">
            <ProductImage
              imageKey={hero?.imageKey ?? null}
              alt="The KOCHAAN atelier"
              sizes="(min-width: 1024px) 44vw, 100vw"
              className="aspect-[4/5] w-full"
            />
            <span className="absolute bottom-0 left-0 bg-background/92 px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-muted uppercase backdrop-blur-sm">
              The atelier — Lahore
            </span>
          </div>

          <div>
            <p className="eyebrow">03 — The atelier</p>
            <h2 className="display-lg mt-5">Patience is the first ingredient.</h2>
            <p className="lede mt-6">
              Nothing here is rushed. The oud is distilled in small copper runs,
              the rose is picked before sunrise, and the concentrate is left to
              settle until it stops changing.
            </p>

            <ol className="mt-10 divide-y divide-line border-y border-line">
              {STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-6 py-5">
                  <span className="font-mono text-[10px] text-faint">{s.n}</span>
                  <div>
                    <h3 className="font-display text-xl font-medium">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-7 text-muted">{s.note}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Link href="/about" className="link-cta mt-9">
              Read the maison notes →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 04 — In their words ──────────────────────────────── */}
      {primary && (
        <section className="border-b border-line bg-surface">
          <div className="mx-auto max-w-5xl px-5 py-20 lg:py-24">
            <p className="eyebrow">04 — In their words</p>
            <blockquote className="font-display mt-8 text-3xl leading-[1.25] font-medium md:text-4xl">
              “{primary.quote}”
            </blockquote>
            <p className="mt-8 font-mono text-[10px] tracking-[0.18em] text-faint uppercase">
              {primary.author} — {primary.product} · {primary.rating} / 5
            </p>

            {rest.length > 0 && (
              <div className="mt-12 grid gap-8 border-t border-line pt-10 sm:grid-cols-2">
                {rest.map((t, i) => (
                  <figure key={`${t.author}-${i}`}>
                    <blockquote className="text-sm leading-8 text-muted">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-4 font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                      {t.author} — {t.product}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 05 — Best sellers ────────────────────────────────── */}
      {bestSellers.length > 0 && (
        <section id="best-sellers" className="scroll-mt-40 border-b border-line">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">05 — Best sellers</p>
                <h2 className="display-lg mt-5">What the house is known for.</h2>
              </div>
              <Link href="/shop?sort=best" className="link-cta">
                Shop best sellers →
              </Link>
            </div>

            <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={serialize(p)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 06 — Begin ───────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-7xl px-5 py-24 lg:py-32">
          <p className="eyebrow">06 — Begin</p>
          <h2 className="display-hero mt-8 max-w-4xl">
            Choose the one you will be known by.
          </h2>
          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
            <Link href="/shop" className="link-cta">
              Shop the collection →
            </Link>
            <Link href="/bundles" className="link-cta text-muted">
              Bundles & sets →
            </Link>
          </div>
          <p className="mt-12 max-w-xl text-sm leading-7 text-muted">
            Every order is filled by hand, sealed in wax and shipped with its
            edition number on the label.
          </p>
        </div>
      </section>
    </main>
  );
}
