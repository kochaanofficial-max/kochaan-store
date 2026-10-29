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
      <p className="eyebrow">Backoffice</p>
      <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Dashboard</h1>
      <p className="mt-1.5 text-sm text-muted">Live numbers from the database.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-faint uppercase">
              {s.label}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold text-gold">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Stock alerts</h2>
          <Link href="/admin/products" className="text-xs font-bold text-gold hover:underline">
            Manage →
          </Link>
        </div>
        <div className="card mt-4 p-5">
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted">All active products are well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <Link href={`/product/${p.slug}`} className="font-semibold hover:text-gold">
                    {p.name}
                  </Link>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      p.stock === 0
                        ? "border-red-600/50 bg-red-600/10 text-red-700 dark:border-red-400/50 dark:bg-red-400/10 dark:text-red-300"
                        : "border-gold/50 bg-gold-soft text-gold"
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

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-gold hover:underline">
            All orders →
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {recentOrders.length === 0 && (
            <p className="card p-5 text-sm text-muted">No orders yet.</p>
          )}
          {recentOrders.map((o) => (
            <Link
              key={o.id}
              href="/admin/orders"
              className="card card-hover flex items-center justify-between p-5"
            >
              <div>
                <p className="text-sm font-bold">{o.number}</p>
                <p className="text-xs text-faint">
                  {o.shippingName} ·{" "}
                  {new Date(o.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{formatPrice(o.totalCents)}</p>
                <StatusBadge status={o.status} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
