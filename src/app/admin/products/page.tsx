import { prisma } from "@/lib/db";
import { ProductRow } from "./ProductRow";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { reviews: true, orderLines: true } } },
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Products</h1>
          <p className="mt-1.5 text-sm text-white/40">
            {products.length} compositions · edit price, stock and visibility inline
          </p>
        </div>
        <a
          href="/shop"
          className="rounded-full border border-white/15 px-5 py-2 text-xs font-bold text-white/70 hover:border-primary/60 hover:text-primary"
        >
          View storefront →
        </a>
      </div>

      <div className="mt-8 space-y-4">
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
