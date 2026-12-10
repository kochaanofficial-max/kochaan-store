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

  const products = await prisma.product.findMany({
    orderBy: [{ stock: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      category: true,
      stock: true,
      priceCents: true,
      isActive: true,
    },
  });

  if (new URL(req.url).searchParams.get("format") === "csv") {
    const header = [
      "name",
      "slug",
      "category",
      "stock",
      "price_usd",
      "stock_value_usd",
      "status",
    ];
    const rows = products.map((p) => [
      p.name,
      p.slug,
      p.category,
      p.stock,
      (p.priceCents / 100).toFixed(2),
      ((p.stock * p.priceCents) / 100).toFixed(2),
      p.isActive ? "live" : "hidden",
    ]);
    const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="kochaan-inventory.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, count: products.length, products });
}

/** Bulk stock corrections from /admin/inventory. Max 200 rows per save. */
export async function PATCH(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    updates?: { id?: unknown; stock?: unknown }[];
  };

  if (!Array.isArray(body.updates) || body.updates.length === 0) {
    return NextResponse.json({ ok: false, message: "No stock changes sent" }, { status: 400 });
  }
  if (body.updates.length > 200) {
    return NextResponse.json(
      { ok: false, message: "Save at most 200 products at a time" },
      { status: 400 },
    );
  }

  const next = new Map<string, number>();
  for (const update of body.updates) {
    const id = typeof update.id === "string" ? update.id.trim() : "";
    const stock = Number(update.stock);
    if (!id) {
      return NextResponse.json({ ok: false, message: "A product id is missing" }, { status: 400 });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { ok: false, message: "Stock must be a whole number, 0 or more" },
        { status: 400 },
      );
    }
    next.set(id, stock);
  }

  const ids = [...next.keys()];
  const existing = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  if (existing.length !== ids.length) {
    return NextResponse.json(
      { ok: false, message: "One of these products no longer exists" },
      { status: 404 },
    );
  }

  await prisma.$transaction(
    ids.map((id) => prisma.product.update({ where: { id }, data: { stock: next.get(id)! } })),
  );

  return NextResponse.json({ ok: true, updated: ids.length });
}
