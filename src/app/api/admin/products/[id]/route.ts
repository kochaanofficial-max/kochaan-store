import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return user?.role === "STAFF" || user?.role === "ADMIN";
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json()) as Record<string, unknown>;

  const data: Record<string, unknown> = {};
  if (typeof body.stock === "number" && body.stock >= 0) data.stock = Math.floor(body.stock);
  if (typeof body.priceCents === "number" && body.priceCents >= 0)
    data.priceCents = Math.floor(body.priceCents);
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  if (typeof body.isFeatured === "boolean") data.isFeatured = body.isFeatured;
  if (typeof body.isBestSeller === "boolean") data.isBestSeller = body.isBestSeller;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: false, message: "Nothing to update" }, { status: 400 });
  }

  try {
    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown product" }, { status: 404 });
  }
}
