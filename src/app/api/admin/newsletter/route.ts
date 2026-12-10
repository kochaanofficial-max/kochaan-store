import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const subscribers = await prisma.subscriber.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true, createdAt: true },
  });

  if (new URL(req.url).searchParams.get("format") === "csv") {
    const rows = [
      "email,subscribed_at",
      ...subscribers.map((s) => `${s.email},${s.createdAt.toISOString()}`),
    ];
    return new Response(rows.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="kochaan-subscribers.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, subscribers });
}

export async function DELETE(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, message: "id required" }, { status: 400 });
  }

  try {
    await prisma.subscriber.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown subscriber" }, { status: 404 });
  }
}
