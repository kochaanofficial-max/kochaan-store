import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { markOrderPaid } from "@/lib/fulfillment";
import { sendOrderStatusUpdate } from "@/lib/email/send";

const VALID: OrderStatus[] = [
  "PENDING",
  "PAID",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

// Forward moves and the two exits (cancel / refund) the backoffice may take.
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["PREPARING", "SHIPPED", "CANCELLED", "REFUNDED"],
  PREPARING: ["SHIPPED", "CANCELLED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

// Stock is reserved when the order is created. Cancelling or refunding an order
// that still holds a reservation puts the units back exactly once (the
// stockReserved flag is the guard, so a double click cannot add stock twice).

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    status?: OrderStatus;
    note?: string;
    trackingNumber?: string;
    carrier?: string;
  };

  const order = await prisma.order.findUnique({
    where: { id },
    include: { lines: true },
  });
  if (!order) {
    return NextResponse.json({ ok: false, message: "Not found" }, { status: 404 });
  }

  const note = typeof body.note === "string" ? body.note.trim() : "";
  const hasTracking = typeof body.trackingNumber === "string";
  const hasCarrier = typeof body.carrier === "string";

  const tracking = hasTracking ? String(body.trackingNumber).trim() : undefined;
  const carrier = hasCarrier ? String(body.carrier).trim() : undefined;

  const meta = {
    ...(hasTracking ? { trackingNumber: tracking ? tracking : null } : {}),
    ...(hasCarrier ? { carrier: carrier ? carrier : null } : {}),
  };

  const status = body.status;

  // ── tracking / carrier only
  if (status === undefined) {
    if (Object.keys(meta).length === 0) {
      return NextResponse.json({ ok: false, message: "Nothing to update" }, { status: 400 });
    }
    const updated = await prisma.order.update({ where: { id }, data: meta });
    return NextResponse.json({ ok: true, order: updated });
  }

  if (!VALID.includes(status)) {
    return NextResponse.json({ ok: false, message: "Invalid status" }, { status: 400 });
  }

  // Same status: still allow a tracking correction or a note on the timeline.
  if (status === order.status) {
    if (note) {
      await prisma.orderEvent.create({
        data: { orderId: id, status, note },
      });
    }
    if (Object.keys(meta).length > 0) {
      await prisma.order.update({ where: { id }, data: meta });
    }
    if (!note && Object.keys(meta).length === 0) {
      return NextResponse.json({ ok: false, message: "Nothing to update" }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  if (!TRANSITIONS[order.status].includes(status)) {
    return NextResponse.json(
      { ok: false, message: `Cannot move ${order.status} → ${status}` },
      { status: 409 },
    );
  }

  // PENDING → PAID must go through markOrderPaid(): that is what decrements
  // stock, counts the coupon redemption and sends exactly one confirmation.
  if (order.status === "PENDING" && status === "PAID") {
    const paid = await markOrderPaid(id);
    if (note) {
      await prisma.orderEvent.create({ data: { orderId: id, status: "PAID", note } });
    }
    return NextResponse.json({ ok: true, order: paid });
  }

  const giveStockBack = status === "CANCELLED" || status === "REFUNDED";

  const updated = await prisma.$transaction(async (tx) => {
    if (giveStockBack && order.stockReserved) {
      const claim = await tx.order.updateMany({
        where: { id, stockReserved: true },
        data: { stockReserved: false },
      });
      if (claim.count === 1) {
        for (const line of order.lines) {
          await tx.product.update({
            where: { id: line.productId },
            data: { stock: { increment: line.qty } },
          });
        }
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        status,
        ...meta,
        timeline: { create: { status, note: note || null } },
      },
    });
  });

  // Non-fatal: the customer hears about the new status, but an email hiccup
  // must never block the backoffice action.
  void sendOrderStatusUpdate(id, status);

  return NextResponse.json({ ok: true, order: updated });
}
