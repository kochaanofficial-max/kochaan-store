import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const startOfMonth = () => {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

export default async function AdminDashboard() {
  const monthStart = startOfMonth();
  const paidStatuses: OrderStatus[] = [
    "PAID",
    "PREPARING",
    "SHIPPED",
    "DELIVERED",
  ];

  const [
    monthRevenue,
    allRevenue,
    monthOrders,
    pendingCount,
    orderCount,
    customerCount,
    lowStock,
    recentOrders,
    topLines,
    subscriberCount,
    unverifiedReviews,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { in: paidStatuses }, createdAt: { gte: monthStart } },
      _sum: { totalCents: true },
    }),
    prisma.order.aggregate({
      where: { status: { in: paidStatuses } },
      _sum: { totalCents: true },
    }),
    prisma.order.count({
      where: { status: { in: paidStatuses }, createdAt: { gte: monthStart } },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      select: { id: true, name: true, slug: true, stock: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        number: true,
        status: true,
        totalCents: true,
        shippingName: true,
        createdAt: true,
      },
    }),
    prisma.orderLine.groupBy({
      by: ["productId"],
      _sum: { qty: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 5,
    }),
    prisma.subscriber.count(),
    prisma.review.count({ where: { verified: false } }),
  ]);

  const topProducts = await prisma.product.findMany({
    where: { id: { in: topLines.map((l) => l.productId) } },
    select: { id: true, name: true, slug: true },
  });

  const monthCents = monthRevenue._sum?.totalCents ?? 0;
  const allCents = allRevenue._sum?.totalCents ?? 0;
  const aov = monthOrders > 0 ? Math.round(monthCents / monthOrders) : 0;

  const stats = [
    { label: "Revenue · this month", value: formatPrice(monthCents) },
    { label: "Revenue · all time", value: formatPrice(allCents) },
    { label: "Average order", value: formatPrice(aov) },
    { label: "Customers", value: String(customerCount) },
  ];

  const queue = [
    { href: "/admin/orders", label: "Awaiting action", value: pendingCount, note: "pending orders" },
    { href: "/admin/products", label: "Stock alerts", value: lowStock.length, note: "at or below 5" },
    { href: "/admin/reviews", label: "Reviews to check", value: unverifiedReviews, note: "unverified" },
    { href: "/admin/newsletter", label: "Subscribers", value: subscriberCount, note: "on the list" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Dashboard</h1>
          <p className="mt-1.5 text-sm text-muted">
            Everything happening in the maison — live from the database.
          </p>
        </div>
        <Link href="/" className="btn-outline px-5 py-2.5 text-xs">
          View storefront →
        </Link>
      </div>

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

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {queue.map((q) => (
          <Link key={q.label} href={q.href} className="card card-hover flex items-end justify-between gap-3 p-5">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-faint uppercase">
                {q.label}
              </p>
              <p className="mt-1 text-xs text-muted">{q.note}</p>
            </div>
            <p className="font-display text-2xl font-semibold">{q.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { href: "/admin/fulfilment", label: "Fulfilment" },
          { href: "/admin/inventory", label: "Inventory" },
          { href: "/admin/reports", label: "Reports" },
          { href: "/admin/activity", label: "Activity" },
          { href: "/admin/team", label: "Team & roles" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-line px-4 py-2 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-gold hover:underline">
              All {orderCount} →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentOrders.length === 0 && (
              <p className="card p-5 text-sm text-muted">No orders yet.</p>
            )}
            {recentOrders.map((o) => (
              <Link
                key={o.id}
                href={`/admin/orders/${o.id}`}
                className="card card-hover flex items-center justify-between gap-3 p-5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold">{o.number}</p>
                  <p className="truncate text-xs text-faint">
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

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Best moving bottles</h2>
            <Link href="/admin/products" className="text-xs font-bold text-gold hover:underline">
              Manage →
            </Link>
          </div>
          <div className="card mt-4 p-5">
            {topLines.length === 0 ? (
              <p className="text-sm text-muted">Nothing sold yet.</p>
            ) : (
              <ul className="space-y-3">
                {topLines.map((line) => {
                  const product = topProducts.find((p) => p.id === line.productId);
                  if (!product) return null;
                  return (
                    <li key={line.productId} className="flex items-center justify-between gap-3 text-sm">
                      <Link href={`/admin/products/${product.id}`} className="font-semibold hover:text-gold">
                        {product.name}
                      </Link>
                      <span className="rounded-full border border-gold/40 bg-gold-soft px-2.5 py-0.5 text-xs font-bold text-gold">
                        {line._sum.qty ?? 0} sold
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <h2 className="font-display mt-8 text-xl font-semibold">Low stock</h2>
          <div className="card mt-4 p-5">
            {lowStock.length === 0 ? (
              <p className="text-sm text-muted">All active products are well stocked.</p>
            ) : (
              <ul className="space-y-3">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-gold">
                      {p.name}
                    </Link>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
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
      </div>
    </div>
  );
}
