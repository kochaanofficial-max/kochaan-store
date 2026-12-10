import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

const PAID = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"];

const cell = (value: unknown) => {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: { orders: { select: { status: true, totalCents: true } } },
  });

  const rows = customers
    .map((c) => ({
      name: c.name ?? "",
      email: c.email,
      joinedAt: c.createdAt,
      orders: c.orders.length,
      spendCents: c.orders
        .filter((o) => PAID.includes(o.status))
        .reduce((sum, o) => sum + o.totalCents, 0),
    }))
    .sort((a, b) => b.spendCents - a.spendCents);

  if (new URL(req.url).searchParams.get("format") === "csv") {
    const header = ["name", "email", "joined_at", "orders", "spend_usd"];
    const csv = [
      header,
      ...rows.map((r) => [
        r.name,
        r.email,
        r.joinedAt.toISOString(),
        r.orders,
        (r.spendCents / 100).toFixed(2),
      ]),
    ]
      .map((r) => r.map(cell).join(","))
      .join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="kochaan-customers.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, count: rows.length, customers: rows });
}
