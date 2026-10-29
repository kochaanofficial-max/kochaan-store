import { prisma } from "@/lib/db";
import { OrderAdminRow } from "./OrderAdminRow";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      lines: { include: { product: { select: { name: true } } } },
      timeline: { orderBy: { createdAt: "asc" } },
    },
  });

  return (
    <div>
      <p className="eyebrow">Backoffice</p>
      <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Orders</h1>
      <p className="mt-1.5 text-sm text-muted">
        {orders.length} total · advance statuses to move orders through the atelier
      </p>

      <div className="mt-8 space-y-4">
        {orders.length === 0 && (
          <p className="card p-6 text-sm text-muted">
            No orders yet — they'll appear here as customers check out.
          </p>
        )}
        {orders.map((o) => (
          <OrderAdminRow
            key={o.id}
            order={JSON.parse(
              JSON.stringify({
                id: o.id,
                number: o.number,
                email: o.email,
                status: o.status,
                totalCents: o.totalCents,
                carrier: o.carrier,
                createdAt: o.createdAt,
                shipping: `${o.shippingName} · ${o.shippingLine1}, ${o.shippingCity} ${o.shippingPostal}`,
                lines: o.lines.map((l) => ({
                  id: l.id,
                  qty: l.qty,
                  name: l.product?.name ?? "Fragrance",
                })),
                timeline: o.timeline.map((t) => ({
                  status: t.status,
                  note: t.note,
                  at: t.createdAt,
                })),
              }),
            )}
          />
        ))}
      </div>
    </div>
  );
}
