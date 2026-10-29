import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";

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
    <main className="mx-auto max-w-7xl px-5 py-16">
      <p className="eyebrow">The Collection</p>
      <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
        {category === "All" ? (
          <>
            All <span className="text-gold-gradient">Fragrances</span>
          </>
        ) : (
          <span className="text-gold-gradient">{category}</span>
        )}
      </h1>
      <p className="mt-3 text-sm text-muted">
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
        <span className="mx-2 h-5 w-px bg-line" />
        {[
          { k: "featured", label: "Featured" },
          { k: "new", label: "New" },
          { k: "best", label: "Best" },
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

      {products.length === 0 ? (
        <div className="card mt-12 p-16 text-center">
          <p className="text-sm text-muted">
            Nothing in this family yet — try another category.
          </p>
          <Link href="/shop" className="btn-gold mt-6">
            View all fragrances
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}

function cnChip(active: boolean) {
  return [
    "rounded-full border px-4 py-1.5 text-xs font-bold transition-colors",
    active
      ? "border-gold bg-gold-soft text-gold"
      : "border-line text-muted hover:border-gold hover:text-gold",
  ].join(" ");
}
