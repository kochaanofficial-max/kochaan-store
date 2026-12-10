import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

const cell = (value: unknown) => {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 2000,
    include: {
      lines: { select: { qty: true } },
      user: { select: { name: true } },
    },
  });

  if (new URL(req.url).searchParams.get("format") === "csv") {
    const header = [
      "number",
      "placed_at",
      "status",
      "email",
      "customer",
      "items",
      "total_usd",
      "tracking",
      "carrier",
    ];
    const rows = orders.map((o) => [
      o.number,
      o.createdAt.toISOString(),
      o.status,
      o.email,
      o.user?.name ?? "",
      o.lines.reduce((n, l) => n + l.qty, 0),
      (o.totalCents / 100).toFixed(2),
      o.trackingNumber ?? "",
      o.carrier ?? "",
    ]);
    const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="kochaan-orders.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, count: orders.length, orders });
}
