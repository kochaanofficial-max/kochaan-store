import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return user?.role === "STAFF" || user?.role === "ADMIN";
}

const VALID: OrderStatus[] = ["PENDING", "PAID", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

// allowed forward transitions from the current status
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { status, note } = (await req.json()) as { status?: OrderStatus; note?: string };

  if (!status || !VALID.includes(status)) {
    return NextResponse.json({ ok: false, message: "Invalid status" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ ok: false, message: "Not found" }, { status: 404 });

  if (!TRANSITIONS[order.status].includes(status)) {
    return NextResponse.json(
      { ok: false, message: `Cannot move ${order.status} → ${status}` },
      { status: 409 },
    );
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status,
      timeline: { create: { status, note: note?.trim() || null } },
    },
  });

  return NextResponse.json({ ok: true, order: updated });
}
