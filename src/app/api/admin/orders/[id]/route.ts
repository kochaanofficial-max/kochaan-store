import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { markOrderPaid } from "@/lib/fulfillment";
import { sendOrderStatusUpdate } from "@/lib/email/send";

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

  // PENDING → PAID must go through markOrderPaid(): that is what decrements
  // stock, counts the coupon redemption and sends exactly one confirmation.
  // Doing a bare status update here silently lost all three.
  if (order.status === "PENDING" && status === "PAID") {
    const paid = await markOrderPaid(id);
    if (note?.trim()) {
      await prisma.orderEvent.create({
        data: { orderId: id, status: "PAID", note: note.trim() },
      });
    }
    return NextResponse.json({ ok: true, order: paid });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status,
      timeline: { create: { status, note: note?.trim() || null } },
    },
  });

  // Non-fatal: the customer hears about the new status, but an email hiccup
  // must never block the backoffice action.
  void sendOrderStatusUpdate(id, status);

  return NextResponse.json({ ok: true, order: updated });
}
