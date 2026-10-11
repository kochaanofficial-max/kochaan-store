import { prisma } from "@/lib/db";
import { sendOrderConfirmation } from "@/lib/email/send";
import type { OrderStatus } from "@prisma/client";

let counter: number | null = null;

/** Human-facing order numbers: KCH-1001, KCH-1002, … */
export async function nextOrderNumber(): Promise<string> {
  if (counter === null) {
    const last = await prisma.order.findFirst({
      orderBy: { createdAt: "desc" },
      select: { number: true },
    });
    counter = last ? parseInt(last.number.replace(/\D/g, ""), 10) || 1000 : 1000;
  }
  counter += 1;
  return `KCH-${counter}`;
}

/** Flips an order to PAID (idempotent) + decrements stock + records the timeline event. */
export async function markOrderPaid(orderId: string, paymentIntentId?: string) {
  const paid = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order) throw new Error(`Order ${orderId} not found`);
    if (order.status !== "PENDING") return order; // already processed — webhook retries are fine

    // decrement stock
    for (const line of order.lines) {
      await tx.product.update({
        where: { id: line.productId },
        data: { stock: { decrement: line.qty } },
      });
    }

    // bump coupon usage
    if (order.couponCode) {
      await tx.coupon.update({
        where: { code: order.couponCode },
        data: { timesUsed: { increment: 1 } },
      });
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        status: "PAID",
        stripePaymentIntentId: paymentIntentId ?? order.stripePaymentIntentId,
        timeline: { create: { status: "PAID" as OrderStatus, note: "Payment confirmed" } },
      },
    });
  });

  // Fire-and-forget the confirmation email only after the transaction commits.
  // Not awaited: sendOrderConfirmation is itself non-fatal, so an email hiccup
  // can't roll back or block the payment that was just recorded. Guarded so a
  // duplicate webhook/retry (order already non-PENDING) doesn't re-send.
  if (paid.status === "PAID") void sendOrderConfirmation(orderId);
  return paid;
}
