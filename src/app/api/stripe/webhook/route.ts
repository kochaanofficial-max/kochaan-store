import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { markOrderPaid, releaseOrderStock } from "@/lib/fulfillment";

const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export async function POST(req: Request) {
  const stripe = (() => {
    const key = process.env.STRIPE_SECRET_KEY ?? "";
    if (!key || key.includes("placeholder")) return null;
    return new Stripe(key);
  })();
  if (!stripe) return NextResponse.json({ ok: true }, { status: 503 });

  const sig = req.headers.get("stripe-signature");
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, sig ?? "", secret);
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await markOrderPaid(orderId, session.payment_intent as string | undefined);
    }
  }

  // The shopper closed the Stripe page without paying. Give the reserved units
  // back now instead of waiting for the sweeper.
  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await releaseOrderStock(orderId, "Checkout expired — reservation released");
      await prisma.order.updateMany({
        where: { id: orderId, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
    }
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    const order = await prisma.order.findFirst({
      where: { stripePaymentIntentId: charge.payment_intent as string },
    });
    if (order && order.status !== "REFUNDED") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "REFUNDED",
          timeline: { create: { status: "REFUNDED", note: "Refund processed" } },
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
