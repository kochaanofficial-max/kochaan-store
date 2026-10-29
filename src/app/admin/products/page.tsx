import { prisma } from "@/lib/db";
import { ProductRow } from "./ProductRow";
import { NewProductForm } from "./NewProductForm";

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
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Products</h1>
          <p className="mt-1.5 text-sm text-muted">
            {products.length} compositions · edit price, stock and visibility inline
          </p>
        </div>
        <a
          href="/shop"
          className="btn-outline px-5 py-2.5 text-xs"
        >
          View storefront →
        </a>
      </div>

      <NewProductForm />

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
