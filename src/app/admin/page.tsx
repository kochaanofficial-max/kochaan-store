import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [orderCount, paidAgg, lowStock, recentOrders, customerCount] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] } },
      _sum: { totalCents: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      select: { id: true, name: true, slug: true, stock: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { lines: { select: { qty: true } } },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
  ]);

  const revenue = paidAgg._sum.totalCents ?? 0;

  const stats = [
    { label: "Revenue (paid)", value: formatPrice(revenue) },
    { label: "Orders", value: String(orderCount) },
    { label: "Customers", value: String(customerCount) },
    { label: "Low-stock SKUs", value: String(lowStock.length) },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Dashboard</h1>
      <p className="mt-1.5 text-sm text-white/40">Live numbers from the database.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">
              {s.label}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      {/* low stock */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Stock alerts</h2>
          <Link href="/admin/products" className="text-xs font-bold text-primary hover:underline">
            Manage →
          </Link>
        </div>
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#0d0d0f] p-5">
          {lowStock.length === 0 ? (
            <p className="text-sm text-white/45">All active products are well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <Link href={`/product/${p.slug}`} className="font-semibold hover:text-primary">
                    {p.name}
                  </Link>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      p.stock === 0
                        ? "border-red-500/50 bg-red-500/10 text-red-300"
                        : "border-gold/40 bg-gold/10 text-gold"
                    }`}
                  >
                    {p.stock === 0 ? "Sold out" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* recent orders */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-primary hover:underline">
            All orders →
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {recentOrders.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-5 text-sm text-white/45">
              No orders yet.
            </p>
          )}
          {recentOrders.map((o) => (
            <Link
              key={o.id}
              href="/admin/orders"
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0d0d0f] p-5 hover:border-primary/40"
            >
              <div>
                <p className="text-sm font-bold">{o.number}</p>
                <p className="text-xs text-white/40">
                  {o.shippingName} ·{" "}
                  {new Date(o.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-white/85">{formatPrice(o.totalCents)}</p>
                <StatusBadge status={o.status} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
