import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/**
 * POST /api/reviews { productId, rating, title?, body } — writes a review for
 * a signed-in customer. One review per customer per product; re-submitting
 * updates the existing one. `verified` is computed here (did they buy it?),
 * never taken from the client.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Sign in to leave a review" },
      { status: 401 },
    );
  }
  const userId = session.user.id;

  const { productId, rating, title, body } = (await req.json()) as {
    productId?: string;
    rating?: number;
    title?: string;
    body?: string;
  };

  if (!productId || typeof productId !== "string") {
    return NextResponse.json({ ok: false, message: "productId required" }, { status: 400 });
  }
  if (!Number.isInteger(rating) || (rating ?? 0) < 1 || (rating ?? 0) > 5) {
    return NextResponse.json({ ok: false, message: "Rating must be 1–5" }, { status: 400 });
  }
  const trimmedBody = (body ?? "").trim();
  if (trimmedBody.length < 10) {
    return NextResponse.json(
      { ok: false, message: "Tell us a little more (10+ characters)" },
      { status: 400 },
    );
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    return NextResponse.json({ ok: false, message: "Unknown product" }, { status: 404 });
  }

  // Verified purchase: they have a paid order containing this product.
  const purchased = await prisma.orderLine.findFirst({
    where: { productId, order: { userId, status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] } } },
    select: { id: true },
  });

  const author = session.user.name?.trim() || session.user.email || "Customer";

  const key = { productId_userId: { productId, userId } };
  const data = {
    author,
    rating: rating as number,
    title: (title ?? "").trim() || null,
    body: trimmedBody,
    verified: Boolean(purchased),
  };

  const review = await prisma.review.upsert({
    where: key,
    create: { productId, userId, ...data },
    update: data,
  });

  return NextResponse.json({ ok: true, review });
}
