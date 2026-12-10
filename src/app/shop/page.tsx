import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";

const CATEGORIES = ["All", "Oud", "Rose", "Attar", "Extrait"] as const;

const SORTS = [
  { k: "featured", label: "Featured" },
  { k: "new", label: "New" },
  { k: "best", label: "Best" },
  { k: "price-asc", label: "Price ↑" },
  { k: "price-desc", label: "Price ↓" },
] as const;

export const metadata = { title: "Shop the Collection" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const { category = "All", sort = "featured" } = await searchParams;

  const where = category !== "All" ? { category } : {};
  const orderBy =
    sort === "new"
      ? { createdAt: "desc" as const }
      : sort === "best"
        ? [{ isFeatured: "desc" as const }, { priceCents: "desc" as const }]
        : sort === "price-asc"
          ? { priceCents: "asc" as const }
          : sort === "price-desc"
            ? { priceCents: "desc" as const }
            : { isFeatured: "desc" as const };

  const products = await prisma.product.findMany({
    where: { isActive: true, ...where },
    orderBy,
  });

  return (
    <main>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-14 lg:grid-cols-[1fr_auto] lg:items-end lg:py-20">
          <div>
            <p className="eyebrow">The collection</p>
            <h1 className="display-lg mt-6">
              {category === "All" ? "All fragrances" : category}
            </h1>
            <p className="lede mt-6 max-w-2xl">
              {products.length} composition{products.length === 1 ? "" : "s"} —
              hand-filled, wax-sealed and numbered. {category === "All"
                ? "Every family in the house, from smoky oud to petal-soft rose."
                : `The ${category} family, classified by raw material.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <Link href="/collections" className="link-cta text-muted">
              Collections →
            </Link>
            <Link href="/bundles" className="link-cta">
              Bundles & sets →
            </Link>
          </div>
        </div>
      </section>

      <div className="sticky-toolbar">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-3.5">
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                href={c === "All" ? "/shop" : `/shop?category=${c}`}
                className={cnLink(c === category)}
              >
                {c}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {SORTS.map((s) => (
              <Link
                key={s.k}
                href={`/shop?category=${category}&sort=${s.k}`}
                className={cnLink(sort === s.k, true)}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-14">
        {products.length === 0 ? (
          <div className="border-y border-line py-16 text-center">
            <p className="text-sm text-muted">
              Nothing in this family yet — try another category.
            </p>
            <Link href="/shop" className="link-cta mt-6">
              View all fragrances →
            </Link>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function cnLink(active: boolean, faint = false) {
  return [
    "font-mono text-[10px] font-medium tracking-[0.16em] uppercase transition-colors",
    active
      ? "text-ink underline decoration-[1.5px] underline-offset-8"
      : faint
        ? "text-faint hover:text-ink"
        : "text-faint hover:text-ink",
  ].join(" ");
}
