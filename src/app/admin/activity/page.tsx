import Link from "next/link";
import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

interface FeedItem {
  id: string;
  at: string;
  kind: string;
  title: string;
  detail: string;
  href: string | null;
  status: string | null;
}

const KIND_TONE: Record<string, string> = {
  "Status change": "border-line bg-sunken text-muted",
  "New order": "border-gold/50 bg-gold-soft text-gold",
  Review: "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300",
  Newsletter: "border-line bg-sunken text-muted",
};

export default async function AdminActivityPage() {
  const [events, recentOrders, recentReviews, recentSubscribers] = await Promise.all([
    prisma.orderEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { order: { select: { id: true, number: true } } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        number: true,
        status: true,
        totalCents: true,
        email: true,
        shippingName: true,
        createdAt: true,
      },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        rating: true,
        title: true,
        body: true,
        author: true,
        verified: true,
        createdAt: true,
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.subscriber.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { id: true, email: true, createdAt: true },
    }),
  ]);

  const feed: FeedItem[] = [
    ...events.map((e) => ({
      id: `event-${e.id}`,
      at: e.createdAt.toISOString(),
      kind: "Status change",
      title: `${e.order.number} → ${e.status}`,
      detail: e.note ?? `Order moved to ${e.status}`,
      href: `/admin/orders/${e.order.id}`,
      status: e.status,
    })),
    ...recentOrders.map((o) => ({
      id: `order-${o.id}`,
      at: o.createdAt.toISOString(),
      kind: "New order",
      title: `${o.number} · ${formatPrice(o.totalCents)}`,
      detail: `${o.shippingName} placed an order (${o.email})`,
      href: `/admin/orders/${o.id}`,
      status: o.status,
    })),
    ...recentReviews.map((r) => ({
      id: `review-${r.id}`,
      at: r.createdAt.toISOString(),
      kind: "Review",
      title: `${r.rating}★ on ${r.product.name}`,
      detail: `${r.author}: ${r.title ?? r.body.slice(0, 90)}`,
      href: `/product/${r.product.slug}`,
      status: r.verified ? "VERIFIED" : null,
    })),
    ...recentSubscribers.map((s) => ({
      id: `sub-${s.id}`,
      at: s.createdAt.toISOString(),
      kind: "Newsletter",
      title: s.email,
      detail: "Joined the newsletter",
      href: null,
      status: null,
    })),
  ];

  feed.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const items = feed.slice(0, 40);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Activity</h1>
          <p className="mt-1.5 text-sm text-muted">
            Everything that moved the maison — orders, status changes, reviews and new subscribers
          </p>
        </div>
        <Link href="/admin/orders" className="btn-outline px-5 py-2.5 text-xs">
          All orders →
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {items.length === 0 && (
          <p className="card p-6 text-sm text-muted">Nothing has happened yet.</p>
        )}
        {items.map((item) => {
          const body = (
            <div className="card card-hover flex flex-wrap items-start gap-x-5 gap-y-2 p-5">
              <div className="min-w-56 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${KIND_TONE[item.kind] ?? "border-line bg-sunken text-muted"}`}
                  >
                    {item.kind}
                  </span>
                  <p className="text-sm font-bold">{item.title}</p>
                </div>
                <p className="mt-1.5 text-xs text-muted">{item.detail}</p>
              </div>
              <div className="text-right">
                {item.status && <StatusBadge status={item.status} />}
                <p className="mt-1 text-xs text-faint">
                  {new Date(item.at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );

          return item.href ? (
            <Link key={item.id} href={item.href} className="block">
              {body}
            </Link>
          ) : (
            <div key={item.id}>{body}</div>
          );
        })}
      </div>
    </div>
  );
}
