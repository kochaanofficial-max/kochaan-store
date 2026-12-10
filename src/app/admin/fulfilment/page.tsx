import Link from "next/link";
import { prisma } from "@/lib/db";
import { FulfilmentCard } from "./FulfilmentCard";

export const dynamic = "force-dynamic";

const GROUPS = [
  { key: "PAID", title: "Awaiting packing", note: "Paid — pack it and mark shipped" },
  { key: "PREPARING", title: "In the atelier", note: "Wrapped — ready for the courier" },
  { key: "SHIPPED", title: "In transit", note: "On the way — confirm delivery" },
];

export default async function AdminFulfilmentPage() {
  const orders = await prisma.order.findMany({
    where: { status: { in: ["PAID", "PREPARING", "SHIPPED"] } },
    orderBy: { createdAt: "asc" },
    include: { lines: { include: { product: { select: { name: true } } } } },
  });

  const count = (key: string) => orders.filter((o) => o.status === key).length;
  const units = orders.reduce((n, o) => n + o.lines.reduce((m, l) => m + l.qty, 0), 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Fulfilment</h1>
          <p className="mt-1.5 text-sm text-muted">
            {orders.length} orders in the pipeline · {units} bottles to box and send
          </p>
        </div>
        <Link href="/admin/orders" className="btn-outline px-5 py-2.5 text-xs">
          All orders →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        {GROUPS.map((g) => (
          <div key={g.key} className="card p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-faint uppercase">
              {g.title}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold text-gold">{count(g.key)}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 space-y-12">
        {GROUPS.map((group) => {
          const list = orders.filter((o) => o.status === group.key);
          return (
            <section key={group.key}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-display text-xl font-semibold">{group.title}</h2>
                <p className="text-xs text-faint">{group.note}</p>
              </div>
              <div className="mt-4 grid gap-4 xl:grid-cols-2">
                {list.length === 0 && (
                  <p className="card p-5 text-sm text-muted">Nothing in this queue.</p>
                )}
                {list.map((o) => (
                  <FulfilmentCard
                    key={o.id}
                    order={JSON.parse(
                      JSON.stringify({
                        id: o.id,
                        number: o.number,
                        status: o.status,
                        email: o.email,
                        totalCents: o.totalCents,
                        carrier: o.carrier,
                        trackingNumber: o.trackingNumber,
                        createdAt: o.createdAt,
                        shipping: `${o.shippingName} · ${o.shippingCity} ${o.shippingPostal}`,
                        lines: o.lines.map((l) => ({
                          id: l.id,
                          qty: l.qty,
                          name: l.product?.name ?? "Fragrance",
                        })),
                      }),
                    )}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
