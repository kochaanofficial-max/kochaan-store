import { prisma } from "@/lib/db";
import { SubscribersTable } from "./SubscribersTable";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, createdAt: true },
  });

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const thisMonth = subscribers.filter((s) => s.createdAt >= monthStart).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Newsletter</h1>
          <p className="mt-1.5 text-sm text-muted">
            {subscribers.length} subscribers · {thisMonth} joined this month
          </p>
        </div>
        <a href="/api/admin/newsletter?format=csv" className="btn-outline px-5 py-2.5 text-xs">
          Export CSV
        </a>
      </div>

      <SubscribersTable
        subscribers={JSON.parse(
          JSON.stringify(
            subscribers.map((s) => ({ id: s.id, email: s.email, createdAt: s.createdAt })),
          ),
        )}
      />
    </div>
  );
}
