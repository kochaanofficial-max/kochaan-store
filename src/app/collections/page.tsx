import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import type { HomeProduct } from "@/types/home";

export const metadata = { title: "Collections" };

const COLLECTIONS = [
  { id: "oud", name: "The Oud Collection", note: "Smoke, resin, depth", category: "Oud" },
  { id: "rose", name: "The Rose Collection", note: "Taif distillation", category: "Rose" },
  { id: "attar", name: "The Attar Collection", note: "Oil, no alcohol", category: "Attar" },
  { id: "extrait", name: "The Extrait Collection", note: "Highest concentration", category: "Extrait" },
] as const;

export default async function CollectionsPage() {
  const products = await prisma.product.findMany({ where: { isActive: true } });

  const groups = COLLECTIONS.map((c) => ({
    ...c,
    items: products.filter((p) => p.category === c.category),
  }));

  const serialize = (p: (typeof products)[number]): HomeProduct => ({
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
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 70% at 50% 30%, var(--gold-soft), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="eyebrow">Curated by the house</p>
          <h1 className="font-display mt-6 text-4xl font-semibold md:text-6xl">
            The <span className="text-gold-gradient">Collections</span>
          </h1>
          <div className="gold-rule mx-auto mt-7 w-40" />
          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-muted">
            Four families, one standard. Move through the house by raw material — or take a
            curated set and save.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/bundles" className="btn-outline px-6 py-3 text-xs">
              Bundles & Sets
            </Link>
            <Link href="/shop" className="btn-gold px-6 py-3 text-xs">
              Shop everything
            </Link>
          </div>
        </div>
      </section>

      {groups.map((g, i) => (
        <section
          key={g.id}
          id={g.id}
          className={`scroll-mt-32 border-b border-line ${i % 2 === 1 ? "bg-surface" : ""}`}
        >
          <div className="mx-auto max-w-7xl px-5 py-16">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">{g.note}</p>
                <h2 className="font-display mt-4 text-3xl font-semibold md:text-5xl">
                  {g.name}
                </h2>
              </div>
              <Link
                href={`/shop?category=${g.category}`}
                className="hidden shrink-0 text-[13px] font-bold tracking-[0.1em] text-gold uppercase md:block"
              >
                View all →
              </Link>
            </div>

            {g.items.length === 0 ? (
              <div className="card mt-8 p-10 text-center text-sm text-muted">
                This family is being composed — nothing to show yet.{" "}
                <Link href="/shop" className="text-gold hover:underline">
                  Browse the full collection
                </Link>
                .
              </div>
            ) : (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {g.items.map((p) => (
                  <ProductCard key={p.id} product={serialize(p)} />
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </main>
  );
}
