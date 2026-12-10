import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProductEditForm } from "./ProductEditForm";

export const dynamic = "force-dynamic";

export default async function AdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      _count: { select: { reviews: true, orderLines: true, wishlistedBy: true } },
    },
  });

  if (!product) notFound();

  return (
    <div>
      <p className="text-xs text-faint">
        <Link href="/admin/products" className="hover:text-gold">
          Products
        </Link>
        <span className="mx-2">/</span>
        <span className="text-muted">{product.name}</span>
      </p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Composition</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {product._count.orderLines} sold · {product._count.reviews} reviews ·{" "}
            {product._count.wishlistedBy} wishlisted
          </p>
        </div>
        <Link href={`/product/${product.slug}`} className="btn-outline px-5 py-2.5 text-xs">
          View on storefront →
        </Link>
      </div>

      <ProductEditForm product={JSON.parse(JSON.stringify(product))} />
    </div>
  );
}
