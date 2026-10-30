import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { nextOrderNumber } from "@/lib/fulfillment";
import { originFromRequest } from "@/lib/origin";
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

export async function POST(req: Request) {
  // Stripe redirects must return to the origin the shopper actually used;
  // NEXT_PUBLIC_APP_URL is inlined at build time and would send them to
  // whatever host the build ran on.
  const origin = originFromRequest(req);
  const body = (await req.json()) as Body;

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
  if (lines.length === 0) {
    return NextResponse.json({ ok: false, message: "Cart is empty" }, { status: 400 });
  }

  // ── load products + validate stock
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p) return NextResponse.json({ ok: false, message: "Unknown product in cart" }, { status: 400 });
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

  // ── create order (PENDING), linked to the signed-in user if there is one
  const session = await auth();
  const createOrder = (number: string) =>
    prisma.order.create({
      data: {
        number,
        email: body.email,
        userId: session?.user?.id,
        status: "PENDING",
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
        timeline: { create: { status: "PENDING", note: "Order created" } },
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

  // Order numbers are unique: two concurrent checkouts can draw the same
  // KCH-#### from nextOrderNumber(), so retry with the next number on a
  // unique-constraint collision instead of failing the checkout.
  let order: Awaited<ReturnType<typeof createOrder>> | null = null;
  for (let attempt = 1; attempt <= 3 && order === null; attempt++) {
    try {
      order = await createOrder(await nextOrderNumber());
    } catch (err) {
      const collision =
        err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
      if (!collision || attempt === 3) throw err;
    }
  }
  if (!order) throw new Error("Could not create order");

  // ── Stripe or mock
  const stripe = getStripe();
  if (stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",          customer_email: order.email,
      line_items: [
        ...lines.map((l) => {
          const p = byId.get(l.productId)!;
          return {
            price_data: {
              currency: "usd",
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
                  currency: "usd",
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
                  currency: "usd",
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
                  currency: "usd",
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

    return NextResponse.json({ ok: true, url: session.url, orderNumber: order.number });
  }

  // mock mode: no Stripe key -> return local mock URL
  return NextResponse.json({
    ok: true,
    url: `/api/dev-pay/${order.id}`,
    orderNumber: order.number,
    mock: true,
  });
}
