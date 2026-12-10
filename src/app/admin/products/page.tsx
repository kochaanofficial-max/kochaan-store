import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductRow } from "./ProductRow";
import { NewProductForm } from "./NewProductForm";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  const products = await prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { slug: { contains: query } },
            { category: { contains: query } },
          ],
        }
      : {},
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { reviews: true, orderLines: true } } },
  });

  const total = await prisma.product.count();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Products</h1>
          <p className="mt-1.5 text-sm text-muted">
            {products.length} of {total} compositions · edit the full record or adjust price and
            stock inline
          </p>
        </div>
        <Link href="/shop" className="btn-outline px-5 py-2.5 text-xs">
          View storefront →
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form action="/admin/products" method="get" className="flex max-w-xl flex-1 gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Name, slug or family…"
            aria-label="Search products"
            className="field min-w-0 flex-1"
          />
          <button type="submit" className="btn-outline shrink-0 px-5 py-2.5 text-xs">
            Search
          </button>
        </form>
        <NewProductForm />
      </div>

      <div className="mt-6 space-y-4">
        {products.length === 0 && (
          <p className="card p-6 text-sm text-muted">No products match this search.</p>
        )}
        {products.map((p) => (
          <ProductRow
            key={p.id}
            product={JSON.parse(
              JSON.stringify({
                id: p.id,
                slug: p.slug,
                name: p.name,
                category: p.category,
                priceCents: p.priceCents,
                stock: p.stock,
                isActive: p.isActive,
                isFeatured: p.isFeatured,
                isBestSeller: p.isBestSeller,
                imageKey: p.imageKey,
                reviews: p._count.reviews,
                sold: p._count.orderLines,
              }),
            )}
          />
        ))}
      </div>
    </div>
  );
}
