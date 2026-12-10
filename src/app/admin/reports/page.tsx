import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

const PAID: OrderStatus[] = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"];

const keyOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const labelOf = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

export default async function AdminReportsPage() {
  const now = new Date();
  const windowStart = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [windowOrders, statusCounts, lines, coupons, ratings, subscribers] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: PAID }, createdAt: { gte: windowStart } },
      select: { createdAt: true, totalCents: true },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.orderLine.findMany({
      where: { order: { status: { in: PAID } } },
      select: {
        productId: true,
        qty: true,
        unitPriceCents: true,
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.coupon.findMany({
      orderBy: { timesUsed: "desc" },
      select: {
        code: true,
        percentOff: true,
        amountOffCents: true,
        timesUsed: true,
        maxRedemptions: true,
        isActive: true,
      },
    }),
    prisma.review.groupBy({ by: ["rating"], _count: true }),
    prisma.subscriber.findMany({ select: { createdAt: true } }),
  ]);

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return { key: keyOf(d), label: labelOf(d), revenue: 0, orders: 0 };
  });
  const byMonth = new Map(months.map((m) => [m.key, m]));

  for (const order of windowOrders) {
    const month = byMonth.get(keyOf(order.createdAt));
    if (!month) continue;
    month.revenue += order.totalCents;
    month.orders += 1;
  }

  const revenue = months.reduce((n, m) => n + m.revenue, 0);
  const orderCount = months.reduce((n, m) => n + m.orders, 0);
  const aov = orderCount > 0 ? Math.round(revenue / orderCount) : 0;

  const bestMonth = months.reduce(
    (best, m) => (m.revenue > best.revenue ? m : best),
    { key: "", label: "—", revenue: 0, orders: 0 },
  );

  const countFor = (status: OrderStatus) =>
    statusCounts.find((c) => c.status === status)?._count ?? 0;

  const allOrders = statusCounts.reduce((n, c) => n + c._count, 0);
  const paidOrders = PAID.reduce((n, s) => n + countFor(s), 0);
  const cancelled = countFor("CANCELLED");
  const refunded = countFor("REFUNDED");
  const paidRate = allOrders > 0 ? Math.round((paidOrders / allOrders) * 100) : 0;

  const productsById = new Map<
    string,
    { name: string; slug: string; qty: number; revenue: number }
  >();
  for (const line of lines) {
    const entry = productsById.get(line.productId) ?? {
      name: line.product.name,
      slug: line.product.slug,
      qty: 0,
      revenue: 0,
    };
    entry.qty += line.qty;
    entry.revenue += line.qty * line.unitPriceCents;
    productsById.set(line.productId, entry);
  }
  const topProducts = [...productsById.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);
  const unitsSold = lines.reduce((n, l) => n + l.qty, 0);

  const maxRevenue = Math.max(...months.map((m) => m.revenue), 1);

  const ratingRows = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: ratings.find((r) => r.rating === star)?._count ?? 0,
  }));
  const reviewTotal = ratings.reduce((n, r) => n + r._count, 0);
  const maxRating = Math.max(...ratings.map((r) => r._count), 1);

  const newsletterMonths = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: keyOf(d), label: labelOf(d), joined: 0 };
  });
  const newsletterByKey = new Map(newsletterMonths.map((m) => [m.key, m]));
  for (const s of subscribers) {
    const month = newsletterByKey.get(keyOf(s.createdAt));
    if (month) month.joined += 1;
  }
  const maxJoined = Math.max(...newsletterMonths.map((m) => m.joined), 1);

  const couponRedemptions = coupons.reduce((n, c) => n + c.timesUsed, 0);

  const stats = [
    { label: "Revenue · 12 months", value: formatPrice(revenue) },
    { label: "Orders · 12 months", value: String(orderCount) },
    { label: "Average order", value: formatPrice(aov) },
    { label: "Units sold · all time", value: String(unitsSold) },
    { label: "Coupons redeemed", value: String(couponRedemptions) },
    { label: "Subscribers", value: String(subscribers.length) },
    { label: "Paid order rate", value: `${paidRate}%` },
    { label: "Cancelled + refunded", value: String(cancelled + refunded) },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Reports</h1>
          <p className="mt-1.5 text-sm text-muted">
            The numbers behind the maison — revenue, products, coupons, reviews and newsletter
          </p>
        </div>
        <Link href="/admin/orders" className="btn-outline px-5 py-2.5 text-xs">
          All orders →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-faint uppercase">
              {s.label}
            </p>
            <p className="font-display mt-2 text-2xl font-semibold text-gold">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold">Revenue by month</h2>
        <p className="mt-1 text-xs text-muted">
          Paid orders only · best month {bestMonth.label} ({formatPrice(bestMonth.revenue)})
        </p>
        <div className="mt-6 space-y-2.5">
          {months.map((m) => (
            <div key={m.key} className="flex items-center gap-3 text-xs">
              <span className="w-14 shrink-0 font-bold text-muted">{m.label}</span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-sunken">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: `${Math.round((m.revenue / maxRevenue) * 100)}%` }}
                />
              </div>
              <span className="w-24 shrink-0 text-right tabular-nums">
                {formatPrice(m.revenue)}
              </span>
              <span className="w-16 shrink-0 text-right text-faint">{m.orders} ord</span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-display text-xl font-semibold">Top compositions</h2>
          <p className="mt-1 text-xs text-muted">All time · by revenue</p>
          <ol className="mt-4 space-y-3">
            {topProducts.length === 0 && <li className="text-sm text-muted">No sales yet.</li>}
            {topProducts.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3 text-sm">
                <Link href={`/product/${p.slug}`} className="font-semibold hover:text-gold">
                  {p.name}
                </Link>
                <span className="text-xs text-muted">
                  {p.qty} sold · <span className="font-bold text-gold">{formatPrice(p.revenue)}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-xl font-semibold">Rating distribution</h2>
          <p className="mt-1 text-xs text-muted">{reviewTotal} reviews on record</p>
          <div className="mt-4 space-y-2.5">
            {ratingRows.map((r) => (
              <div key={r.star} className="flex items-center gap-3 text-xs">
                <span className="w-10 shrink-0 font-bold text-muted">{r.star}★</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-sunken">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${Math.round((r.count / maxRating) * 100)}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right tabular-nums">{r.count}</span>
              </div>
            ))}
          </div>

          <h3 className="font-display mt-8 text-base font-semibold">Newsletter growth</h3>
          <div className="mt-3 space-y-2.5">
            {newsletterMonths.map((m) => (
              <div key={m.key} className="flex items-center gap-3 text-xs">
                <span className="w-14 shrink-0 font-bold text-muted">{m.label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-sunken">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${Math.round((m.joined / maxJoined) * 100)}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right tabular-nums">{m.joined}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card mt-8 overflow-x-auto p-0">
        <div className="px-6 pt-6">
          <h2 className="font-display text-xl font-semibold">Coupon performance</h2>
          <p className="mt-1 text-xs text-muted">
            {couponRedemptions} redemptions across {coupons.length} codes
          </p>
        </div>
        <table className="mt-4 w-full min-w-2xl text-left text-sm">
          <thead>
            <tr className="border-y border-line text-[10px] font-bold tracking-[0.16em] text-faint uppercase">
              <th className="px-6 py-3">Code</th>
              <th className="px-6 py-3">Discount</th>
              <th className="px-6 py-3">Used</th>
              <th className="px-6 py-3">Limit</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-muted">
                  No coupons created yet.
                </td>
              </tr>
            )}
            {coupons.map((c) => (
              <tr key={c.code}>
                <td className="px-6 py-3 font-bold">{c.code}</td>
                <td className="px-6 py-3 text-muted">
                  {c.percentOff ? `${c.percentOff}% off` : formatPrice(c.amountOffCents ?? 0) + " off"}
                </td>
                <td className="px-6 py-3 tabular-nums">{c.timesUsed}</td>
                <td className="px-6 py-3 tabular-nums text-muted">
                  {c.maxRedemptions ?? "Unlimited"}
                </td>
                <td className="px-6 py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      c.isActive
                        ? "border-gold/50 bg-gold-soft text-gold"
                        : "border-line bg-sunken text-muted"
                    }`}
                  >
                    {c.isActive ? "Active" : "Off"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
