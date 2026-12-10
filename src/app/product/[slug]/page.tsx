import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { AddToCart } from "./AddToCart";
import { ReviewForm } from "./ReviewForm";
import { WishlistButton } from "@/components/WishlistButton";
import { ProductCard, ProductImage } from "@/components/ProductCard";
import { requestOrigin } from "@/lib/origin";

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

  // Only the layers the house actually lists — some compositions publish a
  // base note alone, so empty rows are dropped instead of printed as "—".
  const notes = [
    { n: "01", label: "Top", value: product.notesTop },
    { n: "02", label: "Heart", value: product.notesHeart },
    { n: "03", label: "Base", value: product.notesBase },
  ].filter((row) => row.value);

  // Structured data so search engines can show price and stock in results.
  const BASE = await requestOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.slug,
    image: product.imageKey ? `${BASE}${product.imageKey}` : undefined,
    brand: { "@type": "Brand", name: "KOCHAAN" },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: `${BASE}/product/${product.slug}`,
      priceCurrency: "CAD",
      price: (product.priceCents / 100).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating.toFixed(1),
            reviewCount: product.reviews.length,
          },
        }
      : {}),
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.18em] text-faint uppercase"
      >
        <Link href="/shop" className="transition-colors hover:text-gold">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="transition-colors hover:text-gold"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-muted">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-12 lg:mt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <div className="relative overflow-hidden border border-line bg-sunken">
            <ProductImage
              imageKey={product.imageKey}
              alt={product.name}
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="aspect-[4/5] w-full"
            />
            <span className="absolute bottom-0 left-0 bg-background/92 px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-muted uppercase backdrop-blur-sm">
              Plate — {product.sizeMl} ml
            </span>
          </div>
          <p className="mt-3 font-mono text-[9px] tracking-[0.2em] text-faint uppercase">
            KOCHAAN · wax-sealed · numbered
          </p>
        </div>

        <div>
          <p className="eyebrow">
            {product.category} — {product.concentration}
          </p>
          <h1 className="font-display mt-5 text-4xl leading-[1.02] font-medium md:text-6xl">
            {product.name}
          </h1>
          {product.subtitle && (
            <p className="font-display mt-3 text-xl text-muted italic">
              {product.subtitle}
            </p>
          )}

          {rating && (
            <p className="mt-6 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              {rating.toFixed(1)} / 5 · {product.reviews.length} review
              {product.reviews.length === 1 ? "" : "s"}
            </p>
          )}

          <div className="gold-rule my-8" />

          <p className="text-[15px] leading-8 text-muted">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-baseline gap-4">
            <p className="font-display text-4xl font-medium">
              {formatPrice(product.priceCents)}
            </p>
            {product.compareAtCents && (
              <p className="font-mono text-sm text-faint line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            )}
            <p className="ml-auto font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
              {product.sizeMl} ml
            </p>
          </div>

          <p className="mt-3 font-mono text-[10px] tracking-[0.16em] uppercase">
            {product.stock > 5 ? (
              <span className="text-muted">In stock · ships in 1–2 days</span>
            ) : product.stock > 0 ? (
              <span className="text-gold">Only {product.stock} left · numbered edition</span>
            ) : (
              <span className="text-red-600 dark:text-red-400">Sold out</span>
            )}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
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

          <dl className="mt-9 divide-y divide-line border-y border-line">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                Shipping
              </dt>
              <dd className="text-xs text-muted">Complimentary over $150</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                Dispatch
              </dt>
              <dd className="text-xs text-muted">Within 48 hours</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
                Checkout
              </dt>
              <dd className="text-xs text-muted">Stripe · encrypted end to end</dd>
            </div>
          </dl>

          {notes.length > 0 && (
            <div className="mt-10 border-t border-line">
              <p className="eyebrow pt-5">Olfactory pyramid</p>
              <dl className="mt-2 divide-y divide-line">
                {notes.map((row) => (
                  <div key={row.label} className="flex gap-5 py-4">
                    <span className="font-mono pt-0.5 text-[10px] text-faint">{row.n}</span>
                    <dt className="w-14 shrink-0 pt-0.5 font-mono text-[9px] tracking-[0.18em] text-gold uppercase">
                      {row.label}
                    </dt>
                    <dd className="text-sm leading-7 text-muted">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* reviews */}
      <section className="mt-24 border-t border-line pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">In their words</p>
            <h2 className="font-display mt-4 text-3xl font-medium">
              Reviews{rating ? ` — ${rating.toFixed(1)} / 5` : ""}
            </h2>
          </div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
            {product.reviews.length} on record
          </p>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
          <div className="divide-y divide-line border-t border-line">
            {product.reviews.length === 0 && (
              <p className="py-6 text-sm text-muted">
                No reviews yet — be the first to share how it wears.
              </p>
            )}
            {product.reviews.map((r) => (
              <article key={r.id} className="py-6">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                    {r.rating} / 5 — {r.author}
                  </p>
                  {r.verified && (
                    <span className="font-mono text-[9px] tracking-[0.18em] text-gold uppercase">
                      Verified
                    </span>
                  )}
                </div>
                {r.title && (
                  <h3 className="font-display mt-3 text-xl font-medium">{r.title}</h3>
                )}
                <p className="mt-2 text-sm leading-7 text-muted">{r.body}</p>
              </article>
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
        <section className="mt-24 border-t border-line pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Also in {product.category}</p>
              <h2 className="font-display mt-4 text-3xl font-medium">
                More from the family
              </h2>
            </div>
            <Link href={`/shop?category=${product.category}`} className="link-cta">
              Shop {product.category} →
            </Link>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
