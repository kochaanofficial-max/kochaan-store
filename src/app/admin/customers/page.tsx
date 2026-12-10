import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

const PAID = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      orders: { select: { totalCents: true, status: true } },
    },
  });

  const rows = customers
    .map((c) => {
      const paidOrders = c.orders.filter((o) =>
        (PAID as readonly string[]).includes(o.status),
      );
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        createdAt: c.createdAt,
        orders: c.orders.length,
        spend: paidOrders.reduce((sum, o) => sum + o.totalCents, 0),
      };
    })
    .sort((a, b) => b.spend - a.spend);

  const totalSpend = rows.reduce((sum, r) => sum + r.spend, 0);
  const buyers = rows.filter((r) => r.orders > 0).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Customers</h1>
          <p className="mt-1.5 text-sm text-muted">
            {rows.length} accounts · {buyers} have ordered · {formatPrice(totalSpend)} lifetime
            value
          </p>
        </div>
        <a href="/api/admin/customers?format=csv" className="btn-outline px-5 py-2.5 text-xs">
          Export CSV
        </a>
      </div>

      <div className="card mt-8 overflow-x-auto">
        <table className="w-full min-w-2xl text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[10px] font-bold tracking-[0.16em] text-faint uppercase">
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Joined</th>
              <th className="px-5 py-4 text-right">Orders</th>
              <th className="px-5 py-4 text-right">Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-muted">
                  No customer accounts yet.
                </td>
              </tr>
            )}
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-4">
                  <p className="font-bold">{c.name ?? "—"}</p>
                  <a
                    href={`mailto:${c.email}`}
                    className="text-xs text-muted transition-colors hover:text-gold"
                  >
                    {c.email}
                  </a>
                </td>
                <td className="px-5 py-4 text-xs text-muted">
                  {new Date(c.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td className="px-5 py-4 text-right tabular-nums">{c.orders}</td>
                <td className="px-5 py-4 text-right font-bold tabular-nums text-gold">
                  {formatPrice(c.spend)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
