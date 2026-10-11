import { prisma } from "@/lib/db";
import { getResend, fromAddress } from "./client";
import { orderConfirmationHtml } from "./order-confirmation";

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
