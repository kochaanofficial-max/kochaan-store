import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import type { HomeProduct } from "@/types/home";

export const metadata = { title: "Collections" };

export const dynamic = "force-dynamic";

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
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:py-20">
          <p className="eyebrow">Curated by the house</p>
          <h1 className="display-lg mt-6">The collections</h1>
          <p className="lede mt-6 max-w-2xl">
            Four families, one standard. Move through the house by raw material —
            or take a curated set and save.
          </p>
        </div>
      </section>

      <div className="sticky-toolbar">
        <div className="mx-auto flex max-w-7xl items-center gap-7 overflow-x-auto px-5 py-3.5">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.id}
              href={`/collections#${c.id}`}
              className="shrink-0 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap text-faint uppercase transition-colors hover:text-ink"
            >
              {c.category}
            </Link>
          ))}
          <Link
            href="/bundles"
            className="ml-auto shrink-0 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap text-gold uppercase underline underline-offset-4"
          >
            Bundles & sets →
          </Link>
        </div>
      </div>

      {groups.map((g, i) => (
        <section key={g.id} id={g.id} className="scroll-mt-40 border-b border-line">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
              <div>
                <p className="eyebrow">
                  0{i + 1} — {g.note}
                </p>
                <h2 className="display-lg mt-4">{g.name}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-7">
                <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
                  {g.items.length} composition{g.items.length === 1 ? "" : "s"}
                </p>
                <Link href={`/shop?category=${g.category}`} className="link-cta">
                  Shop {g.category} →
                </Link>
              </div>
            </div>

            {g.items.length === 0 ? (
              <p className="py-10 text-sm leading-7 text-muted">
                This family is being composed — nothing to show yet.{" "}
                <Link
                  href="/shop"
                  className="underline underline-offset-4 transition-colors hover:text-gold"
                >
                  Browse the full collection
                </Link>
                .
              </p>
            ) : (
              <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
