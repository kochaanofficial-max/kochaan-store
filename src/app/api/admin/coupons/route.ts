import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

export async function GET() {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const coupons = await prisma.coupon.findMany({
    orderBy: { code: "asc" },
    include: { _count: { select: { orders: true } } },
  });
  return NextResponse.json({ ok: true, coupons });
}

export async function POST(req: Request) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const code = String(body.code ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "");

  if (code.length < 3) {
    return NextResponse.json(
      { ok: false, message: "Code needs at least 3 letters or digits" },
      { status: 400 },
    );
  }

  const percentOff = Number(body.percentOff ?? 0);
  const amountOffCents = Number(body.amountOffCents ?? 0);
  if (!(percentOff > 0) && !(amountOffCents > 0)) {
    return NextResponse.json(
      { ok: false, message: "Set a percent or an amount off" },
      { status: 400 },
    );
  }
  if (percentOff > 90) {
    return NextResponse.json(
      { ok: false, message: "Percent off cannot exceed 90" },
      { status: 400 },
    );
  }

  const minSubtotalCents = Math.max(0, Math.round(Number(body.minSubtotalCents ?? 0)));
  const maxRedemptions =
    typeof body.maxRedemptions === "number" && body.maxRedemptions > 0
      ? Math.floor(body.maxRedemptions)
      : null;

  const expiresAt =
    typeof body.expiresAt === "string" && body.expiresAt.trim()
      ? new Date(body.expiresAt)
      : null;
  if (expiresAt && Number.isNaN(expiresAt.getTime())) {
    return NextResponse.json({ ok: false, message: "Invalid expiry date" }, { status: 400 });
  }

  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json(
      { ok: false, message: `${code} already exists` },
      { status: 409 },
    );
  }

  const coupon = await prisma.coupon.create({
    data: {
      code,
      percentOff: percentOff > 0 ? Math.round(percentOff) : null,
      amountOffCents: amountOffCents > 0 ? Math.round(amountOffCents) : null,
      minSubtotalCents,
      maxRedemptions,
      expiresAt,
      isActive: body.isActive !== false,
    },
  });

  return NextResponse.json({ ok: true, coupon });
}
