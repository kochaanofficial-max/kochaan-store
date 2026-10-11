import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/** GET /api/wishlist — the signed-in user's saved products (empty array for guests). */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ items: [] });

  const rows = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { product: true },
  });

  return NextResponse.json({
    items: rows.map((r) => ({ id: r.productId, product: r.product })),
  });
}

/**
 * POST /api/wishlist { productId } — toggles the product in/out of the
 * wishlist. Returns the resulting `saved` state so the UI can flip its icon
 * without a round-trip.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Sign in to save items" },
      { status: 401 },
    );
  }

  const { productId } = (await req.json()) as { productId?: string };
  if (!productId || typeof productId !== "string") {
    return NextResponse.json({ ok: false, message: "productId required" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    return NextResponse.json({ ok: false, message: "Unknown product" }, { status: 404 });
  }

  const key = { userId_productId: { userId: session.user.id, productId } };
  const existing = await prisma.wishlist.findUnique({ where: key });

  if (existing) {
    await prisma.wishlist.delete({ where: key });
    return NextResponse.json({ ok: true, saved: false });
  }

  await prisma.wishlist.create({ data: { userId: session.user.id, productId } });
  return NextResponse.json({ ok: true, saved: true });
}
