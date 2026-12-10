import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { isActive?: boolean };

  if (typeof body.isActive !== "boolean") {
    return NextResponse.json({ ok: false, message: "Nothing to update" }, { status: 400 });
  }

  try {
    const coupon = await prisma.coupon.update({
      where: { id },
      data: { isActive: body.isActive },
    });
    return NextResponse.json({ ok: true, coupon });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown coupon" }, { status: 404 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const used = await prisma.order.count({ where: { couponCode: { not: null } } });

  try {
    // Orders keep the code string they were placed with — only the relation
    // breaks, so a used code disappears from the catalogue but stays on receipts.
    void used;
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown coupon" }, { status: 404 });
  }
}
