import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { AddToCart } from "./AddToCart";
import { ReviewForm } from "./ReviewForm";
import { WishlistButton } from "@/components/WishlistButton";
import { ProductImage } from "@/components/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  return { title: product ? product.name : "Not found" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!product || !product.isActive) notFound();

  const related = await prisma.product.findMany({
    where: { isActive: true, category: product.category, id: { not: product.id } },
    take: 3,
  });

  const rating =
    product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : null;

  const session = await auth();
  const userId = session?.user?.id;

  const [wishRow, myReview, boughtIt] = userId
    ? await Promise.all([
        prisma.wishlist.findUnique({
          where: { userId_productId: { userId, productId: product.id } },
        }),
        prisma.review.findUnique({
          where: { productId_userId: { productId: product.id, userId } },
        }),
        prisma.orderLine.findFirst({
          where: {
            productId: product.id,
            order: { userId, status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] } },
          },
          select: { id: true },
        }),
      ])
    : [null, null, null];

  return (
    <main className="mx-auto max-w-7xl px-5 py-14">
      <p className="text-xs text-faint">
        <Link href="/shop" className="transition-colors hover:text-gold">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="transition-colors hover:text-gold"
        >
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-muted">{product.name}</span>
      </p>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <ProductImage
            imageKey={product.imageKey}
            alt={product.name}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-square w-full"
          />
        </div>

        <div>
          <p className="eyebrow">
            {product.concentration} · {product.sizeMl} ml
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
            {product.name}
          </h1>
          {product.subtitle && (
            <p className="font-display mt-2 text-xl text-muted italic">{product.subtitle}</p>
          )}
          {rating && (
            <p className="mt-4 text-sm text-gold">
              {"★".repeat(Math.round(rating))}{" "}
              <span className="text-faint">
                {rating.toFixed(1)} · {product.reviews.length} review
                {product.reviews.length === 1 ? "" : "s"}
              </span>
            </p>
          )}

          <div className="gold-rule my-7 w-full" />

          <p className="text-sm leading-8 text-muted">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-baseline gap-4">
            <p className="font-display text-4xl font-semibold text-gold">
              {formatPrice(product.priceCents)}
            </p>
            {product.compareAtCents && (
              <p className="text-lg text-faint line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            )}
          </div>

          <p className="mt-3 text-xs font-bold tracking-wider uppercase">
            {product.stock > 5 ? (
              <span className="text-muted">In stock · ships in 1–2 days</span>
            ) : product.stock > 0 ? (
              <span className="text-gold">Only {product.stock} left · numbered edition</span>
            ) : (
              <span className="text-red-600 dark:text-red-400">Sold out</span>
            )}
          </p>

          <div className="mt-8 flex items-center gap-4">
            <AddToCart
              product={JSON.parse(JSON.stringify(product))}
              stock={product.stock}
              soldOut={product.stock === 0}
            />
            <WishlistButton
              productId={product.id}
              initialSaved={Boolean(wishRow)}
              signedIn={Boolean(userId)}
              className="shrink-0 self-center"
            />
          </div>

          <div className="card mt-9 p-7">
            <p className="eyebrow">Olfactory pyramid</p>
            <dl className="mt-5 space-y-3.5">
              {[
                ["Top", product.notesTop],
                ["Heart", product.notesHeart],
                ["Base", product.notesBase],
              ].map(([label, notes]) => (
                <div key={label} className="flex gap-4 text-sm">
                  <dt className="w-16 shrink-0 font-bold text-gold">{label}</dt>
                  <dd className="text-muted">{notes ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* reviews */}
      <section className="mt-24">
        <div className="flex items-center gap-5">
          <h2 className="font-display text-3xl font-semibold">
            What devotees say{rating ? ` · ${rating.toFixed(1)}` : ""}
          </h2>
          <span className="gold-rule hidden flex-1 sm:block" />
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-5 md:grid-cols-2">
            {product.reviews.length === 0 && (
              <p className="text-sm text-muted">
                No reviews yet — be the first to share how it wears.
              </p>
            )}
            {product.reviews.map((r) => (
              <div key={r.id} className="card p-6">
                <p className="text-gold">{"★".repeat(r.rating)}</p>
                {r.title && <p className="mt-2 text-sm font-bold">{r.title}</p>}
                <p className="mt-1.5 text-sm leading-7 text-muted">{r.body}</p>
                <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-faint">
                  — {r.author}
                  {r.verified && (
                    <span className="rounded-full border border-gold/50 px-2 py-0.5 text-[10px] font-bold text-gold">
                      ✓ Verified
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>
          <ReviewForm
            productId={product.id}
            productName={product.name}
            signedIn={Boolean(userId)}
            alreadyReviewed={Boolean(myReview)}
            verifiedBuyer={Boolean(boughtIt)}
          />
        </div>
      </section>

      {/* related */}
      {related.length > 0 && (
        <section className="mt-24">
          <div className="flex items-center gap-5">
            <h2 className="font-display text-3xl font-semibold">
              More from <span className="text-gold-gradient">{product.category}</span>
            </h2>
            <span className="gold-rule hidden flex-1 sm:block" />
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <Link key={p.id} href={`/product/${p.slug}`} className="card card-hover p-6">
                <ProductImage
                  imageKey={p.imageKey}
                  alt={p.name}
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="h-44 w-full rounded-[3px] border border-line"
                />
                <p className="mt-5 text-[10px] font-bold tracking-[0.22em] text-faint uppercase">
                  {p.sizeMl} ml
                </p>
                <h3 className="font-display mt-2 text-xl font-semibold">{p.name}</h3>
                <p className="mt-2 text-sm font-bold text-gold">{formatPrice(p.priceCents)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
