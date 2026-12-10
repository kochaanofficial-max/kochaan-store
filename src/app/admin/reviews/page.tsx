import Link from "next/link";
import { prisma } from "@/lib/db";
import { ReviewModeration } from "./ReviewModeration";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "unverified", label: "Unverified" },
  { key: "verified", label: "Verified" },
];

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter = "all" } = await searchParams;

  const reviews = await prisma.review.findMany({
    where:
      filter === "unverified"
        ? { verified: false }
        : filter === "verified"
          ? { verified: true }
          : {},
    orderBy: { createdAt: "desc" },
    include: { product: { select: { name: true, slug: true } } },
  });

  const total = await prisma.review.count();
  const unverified = await prisma.review.count({ where: { verified: false } });

  return (
    <div>
      <p className="eyebrow">Backoffice</p>
      <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Reviews</h1>
      <p className="mt-1.5 text-sm text-muted">
        {total} reviews · {unverified} waiting to be checked · verify a buyer's review or remove
        spam
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/reviews" : `/admin/reviews?filter=${f.key}`}
            className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
              filter === f.key
                ? "border-gold bg-gold-soft text-gold"
                : "border-line text-muted hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {reviews.length === 0 && (
          <p className="card p-6 text-sm text-muted">No reviews in this view.</p>
        )}
        {reviews.map((r) => (
          <ReviewModeration
            key={r.id}
            review={JSON.parse(
              JSON.stringify({
                id: r.id,
                rating: r.rating,
                title: r.title,
                body: r.body,
                author: r.author,
                verified: r.verified,
                createdAt: r.createdAt,
                product: r.product,
              }),
            )}
          />
        ))}
      </div>
    </div>
  );
}
