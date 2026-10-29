import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard, BottleGlyph, ProductImage } from "@/components/ProductCard";
import type { HomeProduct } from "@/types/home";

export const metadata = { title: "Rare Ouds, Attars & Extraits" };

const CATEGORIES = [
  { slug: "Oud", label: "Oud", note: "Smoke, resin, depth" },
  { slug: "Rose", label: "Rose", note: "Taif distillation" },
  { slug: "Attar", label: "Attar", note: "Oil, no alcohol" },
  { slug: "Extrait", label: "Extrait", note: "Highest concentration" },
] as const;

const VALUES = [
  { title: "100% Authentic", note: "Distilled in-house" },
  { title: "Hand-Filled", note: "Numbered editions" },
  { title: "Free Shipping", note: "On orders over $150" },
  { title: "Secure Checkout", note: "Stripe · Apple Pay" },
] as const;

const MOVEMENTS = [
  { tag: "Top", title: "The Opening", notes: "Saffron · Birch Tar · Bergamot" },
  { tag: "Heart", title: "The Turn", notes: "Taif Rose · Damask Rose · Papyrus" },
  { tag: "Base", title: "The Ember", notes: "Laotian Oud · Amber · Vanilla" },
] as const;

export default async function HomePage() {
  const [featured, flaggedBest] = await Promise.all([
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
  ]);

  // Staff pick the Best Sellers line-up in the backoffice; until anything is
  // flagged, fall back to the previous price-ordered shelf.
  const bestSellers =
    flaggedBest.length > 0
      ? flaggedBest
      : await prisma.product.findMany({
          where: { isActive: true },
          orderBy: { priceCents: "desc" },
          take: 4,
        });

  const hero = featured[0] ?? bestSellers[0] ?? null;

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
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 60% at 78% 40%, var(--gold-soft), transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          <div>
            <p className="eyebrow">Hand-filled · Numbered editions</p>
            <h1 className="font-display mt-6 text-5xl leading-[1.03] font-semibold text-balance sm:text-6xl lg:text-7xl">
              Wear <span className="text-gold-gradient">ambition.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-muted">
              Rare ouds, Taif rose attars and signature extraits — composed in the atelier,
              sealed in wax, delivered to your door.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/shop" className="btn-gold">
                Shop the Collection
              </Link>
              <Link href="/about" className="btn-outline">
                The Atelier
              </Link>
            </div>
          </div>

          <div className="card relative overflow-hidden">
            {hero ? (
              <Link href={`/product/${hero.slug}`} className="block">
                <ProductImage
                  imageKey={hero.imageKey}
                  alt={hero.name}
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="h-[26rem] w-full"
                />
                <div className="absolute right-0 bottom-0 left-0 border-t border-line bg-card/90 p-5 backdrop-blur">
                  <p className="text-[10px] font-bold tracking-[0.22em] text-faint uppercase">
                    Featured · {hero.category}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">{hero.name}</h2>
                    <p className="text-sm font-bold text-gold">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                        maximumFractionDigits: 0,
                      }).format(hero.priceCents / 100)}
                    </p>
                  </div>
                </div>
              </Link>
            ) : (
              <BottleGlyph className="h-[26rem] w-full" />
            )}
          </div>
        </div>
      </section>

      {/* ── Value bar ────────────────────────────────────────── */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 md:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="px-4 py-8 text-center">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase">{v.title}</p>
              <p className="mt-1.5 text-xs text-muted">{v.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Explore</p>
            <h2 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
              Shop by <span className="text-gold-gradient">family</span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden shrink-0 text-[13px] font-bold tracking-[0.1em] text-gold uppercase md:block"
          >
            Shop all →
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="card card-hover group p-8"
            >
              <span className="eyebrow">{c.note}</span>
              <h3 className="font-display mt-4 text-3xl font-semibold transition-colors group-hover:text-gold">
                {c.label}
              </h3>
              <span className="mt-6 block text-[11px] font-bold tracking-[0.18em] text-muted uppercase">
                Discover →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── New arrivals ─────────────────────────────────────── */}
      {featured.length > 0 && (
        <section id="new-arrivals" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-20">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">New Arrivals</p>
                <h2 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
                  The latest from the atelier
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden shrink-0 text-[13px] font-bold tracking-[0.1em] text-gold uppercase md:block"
              >
                Shop all →
              </Link>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={serialize(p)} />
              ))}
            </div>

            <Link
              href="/shop"
              className="btn-outline mt-10 w-full md:hidden"
            >
              View all
            </Link>
          </div>
        </section>
      )}

      {/* ── Feature banner ───────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(115deg, var(--sunken) 0%, var(--card) 45%, var(--sunken) 100%)",
          }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-10 px-5 py-24 text-center lg:flex-row lg:justify-between lg:text-left">
          <div className="max-w-xl">
            <p className="eyebrow">Unveil the essence of elegance</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.05] font-semibold md:text-6xl">
              Composed slowly. <span className="text-gold-gradient">Worn proudly.</span>
            </h2>
            <p className="mt-6 text-sm leading-8 text-muted">
              Oud distilled in Southeast Asia. Roses from the fields of Taif. Every flacon is
              filled, wax-sealed and numbered by hand — then left to marry for months before it
              earns the K.
            </p>
            <Link href="/shop" className="btn-gold mt-9">
              Find your signature
            </Link>
          </div>
          <div className="w-full max-w-sm shrink-0">
            <ProductImage
              imageKey={hero?.imageKey ?? null}
              alt={hero?.name ?? "KOCHAAN flacon"}
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="h-80 w-full rounded-[3px] border border-line"
            />
          </div>
        </div>
      </section>

      {/* ── Three movements ──────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="text-center">
          <p className="eyebrow">The architecture</p>
          <h2 className="font-display mt-5 text-4xl font-semibold md:text-5xl">
            A fragrance is <span className="text-gold-gradient">three movements</span>
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {MOVEMENTS.map((m, i) => (
            <div key={m.tag} className="card p-8">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-gold">
                  0{i + 1}
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[10px] font-bold tracking-[0.28em] text-faint uppercase">
                  {m.tag} notes
                </span>
              </div>
              <h3 className="font-display mt-5 text-2xl font-semibold">{m.title}</h3>
              <p className="mt-3 text-sm font-semibold text-gold">{m.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Best sellers ─────────────────────────────────────── */}
      {bestSellers.length > 0 && (
        <section id="best-sellers" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-20">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Best Sellers</p>
                <h2 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
                  What everyone wears
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden shrink-0 text-[13px] font-bold tracking-[0.1em] text-gold uppercase md:block"
              >
                Shop all →
              </Link>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={serialize(p)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Closing CTA ──────────────────────────────────────── */}
      <section className="mx-auto max-w-4xl px-5 py-28 text-center">
        <p className="eyebrow">Your signature awaits</p>
        <h2 className="font-display mx-auto mt-6 max-w-2xl text-4xl leading-[1.05] font-semibold text-balance md:text-6xl">
          Find the one you'll be <span className="text-gold-gradient">known for.</span>
        </h2>
        <div className="gold-rule mx-auto mt-8 w-40" />
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/shop" className="btn-gold">
            Shop the Collection
          </Link>
          <Link href="/about" className="btn-outline">
            Visit the Atelier
          </Link>
        </div>
      </section>
    </main>
  );
}
