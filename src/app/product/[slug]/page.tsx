import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { AddToCart } from "./AddToCart";
import { ReviewForm } from "./ReviewForm";
import { WishlistButton } from "@/components/WishlistButton";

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

  // wishlist + review state for this signed-in customer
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
    <main className="mx-auto max-w-7xl px-5 py-16">
      {/* breadcrumb */}
      <p className="text-xs text-white/40">
        <Link href="/shop" className="hover:text-primary">Shop</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-primary">
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-white/70">{product.name}</span>
      </p>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        {/* visual — placeholder until product photography is uploaded */}
        <div className="aurora flex aspect-square items-center justify-center rounded-3xl border border-white/10 bg-[#0d0d0f]">
          <div
            className="h-72 w-28 rounded-b-lg rounded-t-md border border-white/20"
            style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
          >
            <div className="mx-auto mt-44 h-16 w-12 rounded-b-sm" style={{ background: "#d96a2a" }} />
          </div>
        </div>

        {/* details */}
        <div>
          <p className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
            {product.concentration} · {product.sizeMl} ml
          </p>
          <h1 className="font-display mt-3 text-5xl font-semibold">{product.name}</h1>
          {product.subtitle && <p className="mt-2 text-lg text-white/50">{product.subtitle}</p>}
          {rating && (
            <p className="mt-3 text-sm text-gold">
              {"★".repeat(Math.round(rating))}{" "}
              <span className="text-white/40">
                {rating.toFixed(1)} · {product.reviews.length} review
                {product.reviews.length === 1 ? "" : "s"}
              </span>
            </p>
          )}

          <p className="mt-6 text-sm leading-7 text-white/65">{product.description}</p>

          <div className="mt-8 flex items-center gap-5">
            <p className="font-display text-4xl font-semibold text-primary">
              {formatPrice(product.priceCents)}
            </p>
            {product.compareAtCents && (
              <p className="text-lg text-white/35 line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            )}
          </div>

          <p className="mt-3 text-xs font-bold tracking-wider uppercase">
            {product.stock > 5 ? (
              <span className="text-white/50">In stock · ships in 1–2 days</span>
            ) : product.stock > 0 ? (
              <span className="text-gold">Only {product.stock} left · numbered edition</span>
            ) : (
              <span className="text-red-400">Sold out</span>
            )}
          </p>

          <div className="mt-8 flex items-stretch gap-3">
            <AddToCart
              product={JSON.parse(JSON.stringify(product))}
              soldOut={product.stock === 0}
            />
            <WishlistButton
              productId={product.id}
              initialSaved={Boolean(wishRow)}
              signedIn={Boolean(userId)}
              className="shrink-0 self-center"
            />
          </div>

          {/* notes pyramid */}
          <div className="mt-10 space-y-3 rounded-2xl border border-white/10 bg-[#0d0d0f] p-6">
            <p className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">
              Olfactory pyramid
            </p>
            {[
              ["Top", product.notesTop],
              ["Heart", product.notesHeart],
              ["Base", product.notesBase],
            ].map(([label, notes]) => (
              <p key={label} className="text-sm text-white/60">
                <span className="font-bold text-white/85">{label}:</span>{" "}
                {notes ?? "—"}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* reviews */}
      <section className="mt-20">
        <h2 className="font-display text-3xl font-semibold">
          What devotees say{rating ? ` · ${rating.toFixed(1)}` : ""}
        </h2>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-5 md:grid-cols-2">
            {product.reviews.length === 0 && (
              <p className="text-sm text-white/45">
                No reviews yet — be the first to share how it wears.
              </p>
            )}
            {product.reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-6">
                <p className="text-gold">{"★".repeat(r.rating)}</p>
                {r.title && <p className="mt-2 text-sm font-bold">{r.title}</p>}
                <p className="mt-1.5 text-sm leading-6 text-white/60">{r.body}</p>
                <p className="mt-4 flex items-center gap-2 text-xs text-white/35">
                  — {r.author}
                  {r.verified && (
                    <span className="rounded-full border border-primary/40 px-2 py-0.5 text-[10px] font-bold text-primary">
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
        <section className="mt-20">
          <h2 className="font-display text-3xl font-semibold">
            More from <span className="text-gradient">{product.category}</span>
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug}`}
                className="card-lift rounded-2xl border border-white/10 bg-[#0d0d0f] p-6"
              >
                <p className="text-[10px] font-bold tracking-[0.25em] text-white/35 uppercase">
                  {p.sizeMl} ml
                </p>
                <h3 className="font-display mt-1 text-xl font-semibold">{p.name}</h3>
                <p className="mt-2 text-sm font-bold text-primary">{formatPrice(p.priceCents)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
