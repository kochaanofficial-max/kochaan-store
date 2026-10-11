import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

const CATEGORIES = ["All", "Oud", "Rose", "Attar", "Extrait"] as const;

export const metadata = { title: "Shop the Collection" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const { category = "All", sort = "featured" } = await searchParams;

  const where = category !== "All" ? { category } : {};
  const orderBy =
    sort === "price-asc"
      ? { priceCents: "asc" as const }
      : sort === "price-desc"
        ? { priceCents: "desc" as const }
        : { isFeatured: "desc" as const };

  const products = await prisma.product.findMany({
    where: { isActive: true, ...where },
    orderBy,
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        The <span className="text-gradient">Collection</span>
      </h1>
      <p className="mt-3 text-sm text-white/45">
        {products.length} composition{products.length === 1 ? "" : "s"}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={c === "All" ? "/shop" : `/shop?category=${c}`}
            className={cnChip(c === category)}
          >
            {c}
          </Link>
        ))}
        <span className="mx-2 h-5 w-px bg-white/10" />
        {[
          { k: "featured", label: "Featured" },
          { k: "price-asc", label: "Price ↑" },
          { k: "price-desc", label: "Price ↓" },
        ].map((s) => (
          <Link
            key={s.k}
            href={`/shop?category=${category}&sort=${s.k}`}
            className={cnChip(sort === s.k)}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="card-lift group rounded-2xl border border-white/10 bg-[#0d0d0f] p-6"
          >
            <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-b from-white/6 to-transparent">
              <div
                className="h-36 w-14 rounded-b-md rounded-t-sm border border-white/15"
                style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
              >
                <div className="mx-auto mt-20 h-11 w-6 rounded-b-sm" style={{ background: "#d96a2a" }} />
              </div>
            </div>
            <div className="mt-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.25em] text-white/35 uppercase">
                  {p.category} · {p.sizeMl} ml
                </p>
                <h3 className="font-display mt-1 text-xl font-semibold">{p.name}</h3>
                <p className="text-xs text-white/45">{p.subtitle}</p>
              </div>
              <p className="text-sm font-bold whitespace-nowrap text-primary">
                {formatPrice(p.priceCents)}
              </p>
            </div>
            {p.stock <= 5 && p.stock > 0 && (
              <p className="mt-3 text-[11px] font-bold text-gold">Only {p.stock} left</p>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}

function cnChip(active: boolean) {
  return [
    "rounded-full border px-4 py-1.5 text-xs font-bold transition-colors",
    active
      ? "border-primary bg-primary/15 text-primary"
      : "border-white/12 text-white/55 hover:border-white/30 hover:text-white",
  ].join(" ");
}
