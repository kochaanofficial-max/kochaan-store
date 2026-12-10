import { prisma } from "@/lib/db";
import { sendOrderConfirmation } from "@/lib/email/send";
import type { OrderStatus, Prisma } from "@prisma/client";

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

/**
 * How long an unpaid checkout keeps its units. Stripe Checkout sessions are
 * created with the same 30-minute expiry, and the lazy sweeper below releases
 * anything older than this, so a customer who abandons the payment page can
 * never lock stock forever.
 */
export const RESERVATION_MINUTES = 30;

/**
 * Takes `qty` units of a product inside an open transaction. Returns false when
 * the shelf does not have enough left. The conditional UPDATE is what makes
 * this safe under concurrency: the database evaluates `stock >= qty` and the
 * decrement in one atomic statement, so two buyers racing for the last bottle
 * cannot both succeed.
 */
export async function reserveUnits(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number,
): Promise<boolean> {
  const res = await tx.product.updateMany({
    where: { id: productId, stock: { gte: qty } },
    data: { stock: { decrement: qty } },
  });
  return res.count === 1;
}

/**
 * Puts a reservation back on the shelf exactly once (idempotent through the
 * stockReserved flag). Used by cancel, refund and the expiry sweeper.
 */
export async function releaseOrderStock(
  orderId: string,
  note = "Reservation released — stock returned",
): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order || !order.stockReserved) return false;

    // Claim the release first: two concurrent cancel clicks must not add the
    // units twice. updateMany with the flag in the WHERE is the atomic guard.
    const claim = await tx.order.updateMany({
      where: { id: orderId, stockReserved: true },
      data: { stockReserved: false },
    });
    if (claim.count === 0) return false;

    for (const line of order.lines) {
      await tx.product.update({
        where: { id: line.productId },
        data: { stock: { increment: line.qty } },
      });
    }
    await tx.orderEvent.create({
      data: { orderId, status: order.status, note },
    });
    return true;
  });
}

/**
 * Frees the stock of abandoned checkouts. Called at the start of every new
 * checkout (a cheap query) and from the cron endpoint in production, so no
 * external queue or worker is needed on shared hosting.
 */
export async function expireStaleReservations(): Promise<number> {
  const cutoff = new Date(Date.now() - RESERVATION_MINUTES * 60 * 1000);
  const stale = await prisma.order.findMany({
    where: { status: "PENDING", stockReserved: true, createdAt: { lt: cutoff } },
    select: { id: true },
  });

  let released = 0;
  for (const order of stale) {
    const orderRow = await prisma.order.findUnique({
      where: { id: order.id },
      select: { lines: true },
    });
    const ok = await prisma.$transaction(async (tx) => {
      const claim = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING", stockReserved: true },
        data: { status: "CANCELLED", stockReserved: false },
      });
      if (claim.count === 0) return false;
      for (const line of orderRow?.lines ?? []) {
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: { increment: line.qty } },
        });
      }
      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          status: "CANCELLED",
          note: "Checkout expired — reservation released",
        },
      });
      return true;
    });
    if (ok) released += 1;
  }
  return released;
}

/**
 * Flips an order to PAID (idempotent) + records the timeline event. Stock was
 * already taken when the order was created, so this only tops up the coupon
 * counter and — for older orders created before reservations existed — deducts
 * stock when the flag says nothing was taken yet.
 */
export async function markOrderPaid(orderId: string, paymentIntentId?: string) {
  let transitioned = false;

  const paid = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order) throw new Error(`Order ${orderId} not found`);
    if (order.status !== "PENDING") return order; // already processed — webhook retries are fine

    // Atomic claim: only one of several concurrent webhook deliveries flips
    // PENDING → PAID. The others see count 0 and stay quiet.
    const claim = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: {
        status: "PAID",
        ...(paymentIntentId ? { stripePaymentIntentId: paymentIntentId } : {}),
      },
    });
    if (claim.count === 0) return order;
    transitioned = true;

    // Legacy orders (created before reservations) had no units taken yet.
    if (!order.stockReserved) {
      for (const line of order.lines) {
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: { decrement: line.qty } },
        });
      }
    }

    if (order.couponCode) {
      await tx.coupon.update({
        where: { code: order.couponCode },
        data: { timesUsed: { increment: 1 } },
      });
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        stockReserved: true,
        timeline: { create: { status: "PAID" as OrderStatus, note: "Payment confirmed" } },
      },
    });
  });

  // Fire-and-forget the confirmation email only after the transaction commits
  // and only when we were the call that flipped the status. Not awaited:
  // sendOrderConfirmation is itself non-fatal, so an email hiccup can't roll
  // back or block the payment that was just recorded.
  if (transitioned) void sendOrderConfirmation(orderId);
  return paid;
}
