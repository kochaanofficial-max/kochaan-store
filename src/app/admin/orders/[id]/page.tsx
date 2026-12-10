import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { OrderDetail } from "./OrderDetail";

export const dynamic = "force-dynamic";

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      lines: { include: { product: { select: { name: true, slug: true, sizeMl: true } } } },
      timeline: { orderBy: { createdAt: "asc" } },
      user: { select: { email: true, name: true } },
    },
  });

  if (!order) notFound();

  return (
    <div>
      <p className="text-xs text-faint">
        <Link href="/admin/orders" className="hover:text-gold">
          Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-muted">{order.number}</span>
      </p>

      <OrderDetail
        order={JSON.parse(
          JSON.stringify({
            id: order.id,
            number: order.number,
            status: order.status,
            email: order.email,
            customer: order.user?.name ?? null,
            totalCents: order.totalCents,
            subtotalCents: order.subtotalCents,
            discountCents: order.discountCents,
            shippingCents: order.shippingCents,
            taxCents: order.taxCents,
            couponCode: order.couponCode,
            carrier: order.carrier,
            trackingNumber: order.trackingNumber,
            createdAt: order.createdAt,
            shipping: {
              name: order.shippingName,
              line1: order.shippingLine1,
              city: order.shippingCity,
              postal: order.shippingPostal,
              country: order.shippingCountry,
              phone: order.shippingPhone,
            },
            lines: order.lines.map((l) => ({
              id: l.id,
              qty: l.qty,
              name: l.product?.name ?? "Fragrance",
              slug: l.product?.slug ?? null,
              sizeMl: l.product?.sizeMl ?? null,
              unitPriceCents: l.unitPriceCents,
              engraving: l.engraving,
            })),
            timeline: order.timeline.map((t) => ({
              status: t.status,
              note: t.note,
              at: t.createdAt,
            })),
          }),
        )}
      />
    </div>
  );
}
