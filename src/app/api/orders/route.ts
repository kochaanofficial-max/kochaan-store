import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * What the tracking page actually renders — and nothing more. Guest lookup is
 * email-only, so it must never leak shipping address, phone, payment intent id
 * or the owning user id to whoever holds the address.
 */
const ORDER_SELECT: Prisma.OrderSelect = {
  id: true,
  number: true,
  status: true,
  subtotalCents: true,
  discountCents: true,
  shippingCents: true,
  taxCents: true,
  totalCents: true,
  carrier: true,
  createdAt: true,
  lines: { include: { product: { select: { name: true, sizeMl: true } } } },
  timeline: { orderBy: { createdAt: "asc" } },
};

export async function GET(req: Request) {
  // signed-in users: return all their orders regardless of email param
  const session = await auth();
  if (session?.user?.id) {
    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: ORDER_SELECT,
    });
    return NextResponse.json({ orders });
  }

  // Guest lookup is email-only, so it doubles as an address probe. A cap per
  // address keeps guessing (and reading someone else's totals) impractical.
  if (!rateLimit(`orders:${clientKey(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "Too many lookups. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.trim().toLowerCase();
  if (!email) return NextResponse.json({ orders: [] });

  const orders = await prisma.order.findMany({
    where: { email },
    orderBy: { createdAt: "desc" },
    select: ORDER_SELECT,
  });

  return NextResponse.json({ orders });
}
