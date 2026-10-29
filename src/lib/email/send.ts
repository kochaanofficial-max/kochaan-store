import { prisma } from "@/lib/db";
import type { OrderStatus } from "@prisma/client";
import { getResend, fromAddress } from "./client";
import { orderConfirmationHtml } from "./order-confirmation";
import { orderStatusHtml } from "./order-status";

/**
 * Sends the order-confirmation email. Non-fatal by design: a delivery failure
 * (or a missing RESEND_API_KEY in local dev) is logged and swallowed so it can
 * never break payment processing. Call after markOrderPaid().
 */
export async function sendOrderConfirmation(orderId: string): Promise<void> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { lines: { include: { product: { select: { name: true } } } } },
    });
    if (!order) return;

    const html = orderConfirmationHtml({
      orderNumber: order.number,
      email: order.email,
      shippingName: order.shippingName,
      shippingLine1: order.shippingLine1,
      shippingCity: order.shippingCity,
      shippingPostal: order.shippingPostal,
      shippingCountry: order.shippingCountry,
      carrier: order.carrier,
      subtotalCents: order.subtotalCents,
      discountCents: order.discountCents,
      shippingCents: order.shippingCents,
      taxCents: order.taxCents,
      totalCents: order.totalCents,
      couponCode: order.couponCode,
      lines: order.lines.map((l) => ({
        name: l.product?.name ?? "Fragrance",
        qty: l.qty,
        unitPriceCents: l.unitPriceCents,
        engraving: l.engraving,
      })),
    });

    const resend = getResend();
    if (!resend) {
      // No key configured (local dev) — log instead of sending.
      console.log(
        `[email:dev] order confirmation ${order.number} → ${order.email} (${order.lines.length} items, total ${order.totalCents} cents)`,
      );
      return;
    }

    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: [order.email],
      subject: `Order ${order.number} confirmed · KOCHAAN`,
      html,
    });
    if (error) console.error(`[email] failed to send ${order.number}:`, error);
  } catch (err) {
    console.error("[email] order confirmation error:", err);
  }
}

const STATUS_SUBJECT: Record<OrderStatus, string> = {
  PENDING: "Order received",
  PAID: "Payment confirmed",
  PREPARING: "In the atelier",
  SHIPPED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Order cancelled",
  REFUNDED: "Refund issued",
};

/**
 * Status-change notification (backoffice moves an order through the
 * atelier, or cancels/refunds it). Same non-fatal contract as
 * sendOrderConfirmation: never throws, never blocks the admin action.
 */
export async function sendOrderStatusUpdate(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { lines: { include: { product: { select: { name: true } } } } },
    });
    if (!order) return;

    const html = orderStatusHtml({
      orderNumber: order.number,
      email: order.email,
      shippingName: order.shippingName,
      status,
      totalCents: order.totalCents,
      lines: order.lines.map((l) => ({
        name: l.product?.name ?? "Fragrance",
        qty: l.qty,
      })),
    });

    const subject = `Order ${order.number} · ${STATUS_SUBJECT[status] ?? status}`;
    const resend = getResend();
    if (!resend) {
      console.log(`[email:dev] ${subject} → ${order.email}`);
      return;
    }

    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: [order.email],
      subject,
      html,
    });
    if (error) console.error(`[email] failed to send ${order.number} update:`, error);
  } catch (err) {
    console.error("[email] order status update error:", err);
  }
}
