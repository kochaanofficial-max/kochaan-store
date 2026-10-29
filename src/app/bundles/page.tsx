import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { BUNDLES, bundlePricing } from "@/lib/bundles";
import { ProductImage } from "@/components/ProductCard";
import { AddSetButton } from "./AddSetButton";

export const metadata = { title: "Bundles & Sets" };

export default async function BundlesPage() {
  const slugs = [...new Set(BUNDLES.flatMap((b) => b.slugs))];
  const products = await prisma.product.findMany({
    where: { isActive: true, slug: { in: slugs } },
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <main>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 70% at 70% 40%, var(--gold-soft), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="eyebrow">Better together</p>
          <h1 className="font-display mt-6 text-4xl font-semibold md:text-6xl">
            Bundles <span className="text-gold-gradient">& Sets</span>
          </h1>
          <div className="gold-rule mx-auto mt-7 w-40" />
          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-muted">
            Pairings chosen by the perfumer, priced below the sum of their parts. Each set
            ships gift-boxed, sealed in wax.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-7 lg:grid-cols-2 2xl:grid-cols-3">
          {BUNDLES.map((b) => {
            const items = b.slugs.map((s) => bySlug.get(s));
            const ready = items.every(Boolean);
            const known = items.filter((p): p is NonNullable<typeof p> => Boolean(p));
            const subtotal = known.reduce((s, p) => s + p.priceCents, 0);
            const { priceCents, savingsCents } = bundlePricing(subtotal, b.percentOff);

            return (
              <article
                key={b.id}
                className="card flex flex-col overflow-hidden"
                id={b.id}
              >
                <div
                  className={`grid gap-px bg-line ${
                    known.length > 2 ? "grid-cols-2" : "grid-cols-2"
                  }`}
                >
                  {items.map((p, i) => (
                    <div key={b.slugs[i]} className="bg-card">
                      <ProductImage
                        imageKey={p?.imageKey ?? null}
                        alt={p?.name ?? b.name}
                        sizes="(min-width: 1024px) 30vw, 50vw"
                        className="h-56 w-full"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow">Save {b.percentOff}%</p>
                      <h2 className="font-display mt-3 text-2xl font-semibold md:text-3xl">
                        {b.name}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full border border-gold/50 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-gold uppercase">
                      {b.slugs.length} pieces
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-muted">{b.blurb}</p>

                  <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
                    {b.slugs.map((s, i) => (
                      <li key={s} className="flex items-center justify-between gap-3">
                        <span className="text-muted">
                          {items[i]?.name ?? "Restocking soon"}
                        </span>
                        {items[i] && (
                          <Link
                            href={`/product/${items[i]!.slug}`}
                            className="shrink-0 text-[11px] font-bold tracking-wider text-gold uppercase hover:underline"
                          >
                            View
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-7">
                    {ready ? (
                      <>
                        <div className="flex items-baseline gap-3">
                          <p className="font-display text-3xl font-semibold text-gold">
                            {formatPrice(priceCents)}
                          </p>
                          <p className="text-sm text-faint line-through">
                            {formatPrice(subtotal)}
                          </p>
                          <p className="ml-auto text-[11px] font-bold tracking-wider text-gold uppercase">
                            You save {formatPrice(savingsCents)}
                          </p>
                        </div>
                        <AddSetButton productIds={known.map((p) => p.id)} />
                      </>
                    ) : (
                      <p className="border border-line px-4 py-3 text-center text-xs font-bold tracking-wider text-faint uppercase">
                        Part of this set is resting — back soon
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-14 text-center text-sm text-muted">
          Prefer to build your own?{" "}
          <Link href="/shop" className="text-gold hover:underline">
            Browse the full collection
          </Link>
        </p>
      </section>
    </main>
  );
}
