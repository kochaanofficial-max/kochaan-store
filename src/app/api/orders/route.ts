import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  // signed-in users: return all their orders regardless of email param
  const session = await auth();
  if (session?.user?.id) {
    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        lines: { include: { product: { select: { name: true, sizeMl: true } } } },
        timeline: { orderBy: { createdAt: "asc" } },
      },
    });
    return NextResponse.json({ orders });
  }

  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.trim().toLowerCase();
  if (!email) return NextResponse.json({ orders: [] });

  const orders = await prisma.order.findMany({
    where: { email: { equals: email, } },
    orderBy: { createdAt: "desc" },
    include: {
      lines: { include: { product: { select: { name: true, sizeMl: true } } } },
      timeline: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ orders });
}
