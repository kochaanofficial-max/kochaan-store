import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase() ?? "";
  const subtotal = Number(searchParams.get("subtotal") ?? "0");

  if (!code) return NextResponse.json({ ok: false, message: "Code required" }, { status: 400 });

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ ok: false, message: "Invalid code" }, { status: 404 });
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ ok: false, message: "Code expired" }, { status: 410 });
  }
  if (subtotal < coupon.minSubtotalCents) {
    return NextResponse.json(
      { ok: false, message: `Minimum order of $${coupon.minSubtotalCents / 100} required` },
      { status: 409 },
    );
  }
  if (coupon.maxRedemptions !== null && coupon.timesUsed >= coupon.maxRedemptions) {
    return NextResponse.json({ ok: false, message: "Code fully redeemed" }, { status: 409 });
  }

  return NextResponse.json({ ok: true, code: coupon.code, percentOff: coupon.percentOff, amountOffCents: coupon.amountOffCents });
}
