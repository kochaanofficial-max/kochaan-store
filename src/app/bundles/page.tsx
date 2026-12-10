import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { BUNDLES, bundlePricing } from "@/lib/bundles";
import { ProductImage } from "@/components/ProductCard";
import { AddSetButton } from "./AddSetButton";

export const metadata = { title: "Bundles & Sets" };

export const dynamic = "force-dynamic";

export default async function BundlesPage() {
  const slugs = [...new Set(BUNDLES.flatMap((b) => b.slugs))];
  const products = await prisma.product.findMany({
    where: { isActive: true, slug: { in: slugs } },
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <main>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-14 lg:grid-cols-[1fr_auto] lg:items-end lg:py-20">
          <div>
            <p className="eyebrow">Better together</p>
            <h1 className="display-lg mt-6">Bundles & sets</h1>
            <p className="lede mt-6 max-w-2xl">
              Pairings chosen by the perfumer, priced below the sum of their
              parts. Each set ships gift-boxed and sealed in wax.
            </p>
          </div>
          <Link href="/shop" className="link-cta hidden lg:inline-flex">
            Shop the collection →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          {BUNDLES.map((b) => {
            const items = b.slugs.map((s) => bySlug.get(s));
            const ready = items.every(Boolean);
            const known = items.filter((p): p is NonNullable<typeof p> => Boolean(p));
            const subtotal = known.reduce((s, p) => s + p.priceCents, 0);
            const { priceCents, savingsCents } = bundlePricing(subtotal, b.percentOff);

            return (
              <article key={b.id} id={b.id} className="border border-line bg-card">
                <div className="grid grid-cols-2 gap-px bg-line">
                  {items.map((p, i) => (
                    <div key={b.slugs[i]} className="bg-card">
                      <ProductImage
                        imageKey={p?.imageKey ?? null}
                        alt={p?.name ?? b.name}
                        sizes="(min-width: 1024px) 24vw, 50vw"
                        className="aspect-[4/5] w-full"
                      />
                    </div>
                  ))}
                </div>

                <div className="p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow">Save {b.percentOff}%</p>
                      <h2 className="font-display mt-3 text-2xl font-medium md:text-3xl">
                        {b.name}
                      </h2>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
                      {b.slugs.length} pieces
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-muted">{b.blurb}</p>

                  <ul className="mt-5 divide-y divide-line border-t border-line">
                    {b.slugs.map((s, i) => (
                      <li
                        key={s}
                        className="flex items-center justify-between gap-4 py-2.5 text-sm"
                      >
                        <span className="text-muted">
                          {items[i]?.name ?? "Restocking soon"}
                        </span>
                        {items[i] && (
                          <Link
                            href={`/product/${items[i]!.slug}`}
                            className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-faint uppercase underline underline-offset-4 transition-colors hover:text-gold"
                          >
                            View
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7">
                    {ready ? (
                      <>
                        <div className="flex flex-wrap items-baseline gap-4">
                          <p className="font-display text-3xl font-medium">
                            {formatPrice(priceCents)}
                          </p>
                          <p className="font-mono text-sm text-faint line-through">
                            {formatPrice(subtotal)}
                          </p>
                          <p className="ml-auto font-mono text-[10px] tracking-[0.16em] text-gold uppercase">
                            Save {formatPrice(savingsCents)}
                          </p>
                        </div>
                        <AddSetButton productIds={known.map((p) => p.id)} />
                      </>
                    ) : (
                      <p className="border border-line py-3 text-center font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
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
          <Link
            href="/shop"
            className="text-ink underline underline-offset-4 transition-colors hover:text-gold"
          >
            Browse the full collection
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
