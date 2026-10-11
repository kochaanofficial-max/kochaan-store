import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { orderConfirmationHtml } from "@/lib/email/order-confirmation";

/**
 * Staff-only: renders the order-confirmation email for a given order as raw
 * HTML without sending it. Lets the business proof the template (and totals)
 * before a Resend key is connected. ?order=KCH-1003 or ?id=<cuid>.
 */
export async function GET(req: Request) {
  await requireAdmin();

  const url = new URL(req.url);
  const ref = url.searchParams.get("order") ?? url.searchParams.get("id");
  if (!ref) {
    return new NextResponse("Pass ?order=KCH-1003 or ?id=<cuid>", { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: ref.startsWith("KCH-") ? { number: ref } : { id: ref },
    include: { lines: { include: { product: { select: { name: true } } } } },
  });
  if (!order) return new NextResponse("Order not found", { status: 404 });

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

  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
