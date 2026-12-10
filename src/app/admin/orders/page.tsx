import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { OrderAdminRow } from "./OrderAdminRow";

export const dynamic = "force-dynamic";

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "PAID", label: "Paid" },
  { key: "PREPARING", label: "Preparing" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REFUNDED", label: "Refunded" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status = "all", q = "" } = await searchParams;
  const query = q.trim();

  const where = {
    ...(status !== "all" ? { status: status as OrderStatus } : {}),
    ...(query
      ? {
          OR: [
            { number: { contains: query } },
            { email: { contains: query } },
            { shippingName: { contains: query } },
            { trackingNumber: { contains: query } },
          ],
        }
      : {}),
  };

  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        lines: { include: { product: { select: { name: true } } } },
        timeline: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);

  const countFor = (key: string) =>
    key === "all"
      ? counts.reduce((n, c) => n + c._count, 0)
      : (counts.find((c) => c.status === key)?._count ?? 0);

  const qs = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (query) params.set("q", query);
    const s = params.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Orders</h1>
          <p className="mt-1.5 text-sm text-muted">
            {orders.length} shown · open an order to move it, add tracking or refund it
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/api/admin/orders?format=csv" className="btn-outline px-5 py-2.5 text-xs">
            Export CSV
          </a>
          <Link href="/" className="btn-outline px-5 py-2.5 text-xs">
            View storefront →
          </Link>
        </div>
      </div>

      <form action="/admin/orders" method="get" className="mt-6 flex max-w-xl gap-2">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Order number, email, name or tracking…"
          aria-label="Search orders"
          className="field min-w-0 flex-1"
        />
        <button type="submit" className="btn-gold shrink-0 px-6 py-2.5 text-xs">
          Search
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={qs(f.key)}
            className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
              status === f.key
                ? "border-gold bg-gold-soft text-gold"
                : "border-line text-muted hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
            <span className="ml-1.5 text-faint">{countFor(f.key)}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {orders.length === 0 && (
          <p className="card p-6 text-sm text-muted">
            No orders match this search yet.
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
                trackingNumber: o.trackingNumber,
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
