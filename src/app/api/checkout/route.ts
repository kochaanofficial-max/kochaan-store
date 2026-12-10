import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import {
  nextOrderNumber,
  releaseOrderStock,
  reserveUnits,
  expireStaleReservations,
} from "@/lib/fulfillment";
import { originFromRequest } from "@/lib/origin";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { shippingCentsFor, TAX_RATE } from "@/lib/money";

interface Body {
  email: string;
  fullName: string;
  line1: string;
  city: string;
  postal: string;
  country: string;
  phone?: string;
  carrier: "standard" | "express";
  couponCode?: string;
}

/** Out of stock raised inside the reservation transaction. */
class StockConflict extends Error {
  constructor(
    readonly productName: string,
    readonly left: number,
  ) {
    super(`Not enough stock for ${productName}`);
  }
}

const MAX_QTY_PER_LINE = 10;

export async function POST(req: Request) {
  // Stripe redirects must return to the origin the shopper actually used;
  // NEXT_PUBLIC_APP_URL is inlined at build time and would send them to
  // whatever host the build ran on.
  const origin = originFromRequest(req);

  // Each accepted checkout reserves real stock and writes a row. Without a cap
  // a script could fill the order table and hold every bottle for 30 minutes.
  if (!rateLimit(`checkout:${clientKey(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "Too many checkout attempts. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as Body;

  // ── validate address
  const required: (keyof Body)[] = ["email", "fullName", "line1", "city", "postal", "country"];
  for (const key of required) {
    if (!body[key] || String(body[key]).trim() === "") {
      return NextResponse.json({ ok: false, message: `Missing ${key}` }, { status: 400 });
    }
  }

  // Normalise once: guest order tracking lowercases the query, so the order
  // must be stored lowercase or `Jane@X.com` never finds `jane@x.com`.
  body.email = body.email.trim().toLowerCase();

  // ── read cookie cart (same parsing as /api/cart)
  const raw = req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("kch_cart="));
  let lines: { productId: string; qty: number; engraving?: string }[] = [];
  if (raw) {
    try {
      const rawVal = raw.slice("kch_cart=".length);
      const once = decodeURIComponent(rawVal);
      const json = /%[0-9a-fA-F]{2}/.test(once) ? decodeURIComponent(once) : once;
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) lines = parsed;
    } catch {
      /* ignore */
    }
  }

  // The cart lives in a cookie, so it is client-controlled. Clamp every line
  // before it reaches the maths: a negative or fractional qty would otherwise
  // create a negative subtotal (a free order) or a stock increment.
  lines = lines
    .filter((l) => l && typeof l.productId === "string")
    .map((l) => ({
      productId: l.productId,
      qty: Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.trunc(Number(l.qty) || 1))),
      engraving: typeof l.engraving === "string" ? l.engraving.slice(0, 60) : undefined,
    }));

  if (lines.length === 0) {
    return NextResponse.json({ ok: false, message: "Cart is empty" }, { status: 400 });
  }

  // ── load products
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p || !p.isActive) {
      return NextResponse.json({ ok: false, message: "Unknown product in cart" }, { status: 400 });
    }
    if (p.stock < l.qty) {
      return NextResponse.json(
        { ok: false, message: `Only ${p.stock} left of ${p.name}` },
        { status: 409 },
      );
    }
  }

  // ── totals
  const subtotal = lines.reduce(
    (s, l) => s + (byId.get(l.productId)?.priceCents ?? 0) * l.qty,
    0,
  );

  let discount = 0;
  let couponCode: string | undefined;
  if (body.couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: body.couponCode } });
    if (
      coupon &&
      coupon.isActive &&
      (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
      subtotal >= coupon.minSubtotalCents &&
      (coupon.maxRedemptions === null || coupon.timesUsed < coupon.maxRedemptions)
    ) {
      discount = coupon.percentOff
        ? Math.round((subtotal * coupon.percentOff) / 100)
        : Math.min(coupon.amountOffCents ?? 0, subtotal);
      couponCode = coupon.code;
    }
  }

  const shipping = shippingCentsFor(subtotal - discount, body.carrier);
  const tax = Math.round((subtotal - discount) * TAX_RATE);
  const total = subtotal - discount + shipping + tax;

  // ── give abandoned checkouts their units back before taking new ones
  await expireStaleReservations().catch(() => {});

  const session = await auth();

  // ── reserve stock + create the PENDING order in one transaction
  const reserveAndCreate = (number: string) =>
    prisma.$transaction(async (tx) => {
      // Atomic, conditional decrement per line: the database decides who gets
      // the last bottle, so two simultaneous buyers can never both win.
      for (const l of lines) {
        const ok = await reserveUnits(tx, l.productId, l.qty);
        if (!ok) {
          const p = byId.get(l.productId)!;
          throw new StockConflict(p.name, p.stock);
        }
      }

      return tx.order.create({
        data: {
          number,
          email: body.email,
          userId: session?.user?.id,
          status: "PENDING",
          stockReserved: true,
          subtotalCents: subtotal,
          discountCents: discount,
          shippingCents: shipping,
          taxCents: tax,
          totalCents: total,
          couponCode,
          shippingName: body.fullName,
          shippingLine1: body.line1,
          shippingCity: body.city,
          shippingPostal: body.postal,
          shippingCountry: body.country,
          shippingPhone: body.phone,
          carrier: body.carrier,
          timeline: { create: { status: "PENDING", note: "Order created — stock reserved" } },
          lines: {
            create: lines.map((l) => ({
              productId: l.productId,
              qty: l.qty,
              unitPriceCents: byId.get(l.productId)!.priceCents,
              engraving: l.engraving,
            })),
          },
        },
      });
    });

  // Order numbers are unique: two concurrent checkouts can draw the same
  // KCH-#### from nextOrderNumber(), so retry with the next number on a
  // unique-constraint collision. The rollback also returns the reserved stock,
  // so a retry starts from a clean shelf.
  let order: Awaited<ReturnType<typeof reserveAndCreate>> | null = null;
  for (let attempt = 1; attempt <= 3 && order === null; attempt++) {
    try {
      order = await reserveAndCreate(await nextOrderNumber());
    } catch (err) {
      if (err instanceof StockConflict) {
        return NextResponse.json(
          {
            ok: false,
            message:
              err.left > 0
                ? `Only ${err.left} left of ${err.productName}. Please update your cart.`
                : `${err.productName} just sold out. Please update your cart.`,
          },
          { status: 409 },
        );
      }
      const collision =
        err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
      if (!collision || attempt === 3) throw err;
    }
  }
  if (!order) throw new Error("Could not create order");

  // ── Stripe or mock
  const stripe = getStripe();
  if (stripe) {
    try {
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: order.email,
        // Stripe expires the session on its own; the app releases the units on
        // the same clock (checkout.session.expired + the lazy sweeper).
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
        line_items: [
          ...lines.map((l) => {
            const p = byId.get(l.productId)!;
            return {
              price_data: {
                currency: "cad",
                product_data: { name: p.name, description: `${p.sizeMl} ml · ${p.concentration}` },
                unit_amount: p.priceCents,
              },
              quantity: l.qty,
            };
          }),
          ...(discount > 0
            ? [
                {
                  price_data: {
                    currency: "cad",
                    product_data: { name: `Discount (${couponCode})` },
                    unit_amount: -discount,
                  },
                  quantity: 1,
                },
              ]
            : []),
          ...(shipping > 0
            ? [
                {
                  price_data: {
                    currency: "cad",
                    product_data: { name: "Shipping" },
                    unit_amount: shipping,
                  },
                  quantity: 1,
                },
              ]
            : []),
          ...(tax > 0
            ? [
                {
                  price_data: {
                    currency: "cad",
                    product_data: { name: "Tax" },
                    unit_amount: tax,
                  },
                  quantity: 1,
                },
              ]
            : []),
        ],
        metadata: { orderId: order.id },
        success_url: `${origin}/checkout/success?order=${order.number}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?cancelled=1`,
      });

      return NextResponse.json({
        ok: true,
        url: checkoutSession.url,
        orderNumber: order.number,
      });
    } catch (err) {
      // Payment page could not be created: put the units back at once instead
      // of holding them until the sweeper runs.
      console.error("[checkout] stripe session failed:", err);
      await releaseOrderStock(order.id, "Payment page failed — reservation released").catch(
        () => {},
      );
      await prisma.order
        .updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CANCELLED" } })
        .catch(() => {});
      return NextResponse.json(
        { ok: false, message: "Could not start the card payment. Please try again." },
        { status: 502 },
      );
    }
  }

  // A live site must never fall back to the mock payment page: that would let
  // anyone complete an order without paying.
  if (process.env.NODE_ENV === "production") {
    await releaseOrderStock(order.id, "Payments unavailable — reservation released").catch(() => {});
    return NextResponse.json(
      {
        ok: false,
        message: "Card payments are not available right now. Please email us to order.",
      },
      { status: 503 },
    );
  }

  // mock mode: no Stripe key -> return local mock URL
  return NextResponse.json({
    ok: true,
    url: `/api/dev-pay/${order.id}`,
    orderNumber: order.number,
    mock: true,
  });
}
