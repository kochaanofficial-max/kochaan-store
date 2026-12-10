import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { TeamManager } from "./TeamManager";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const me = await requireAdmin();
  if (me.role !== "ADMIN") redirect("/admin?denied=owner-only");

  const [people, counts, customers] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ["ADMIN", "STAFF"] } },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, name: true, email: true, createdAt: true },
    }),
  ]);

  const countFor = (role: string) => counts.find((c) => c.role === role)?._count ?? 0;

  const stats = [
    { label: "Owners (ADMIN)", value: String(countFor("ADMIN")) },
    { label: "Staff", value: String(countFor("STAFF")) },
    { label: "Customers", value: String(countFor("CUSTOMER")) },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Team & roles</h1>
          <p className="mt-1.5 text-sm text-muted">
            Who can open this backoffice · owners can promote staff and customers
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-faint uppercase">
              {s.label}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold text-gold">{s.value}</p>
          </div>
        ))}
      </div>

      <TeamManager
        people={JSON.parse(JSON.stringify(people))}
        customers={JSON.parse(JSON.stringify(customers))}
        selfId={me.id}
        canManage={me.role === "ADMIN"}
      />
    </div>
  );
}
