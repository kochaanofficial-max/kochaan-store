import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { CartLine } from "@/lib/money";

const COOKIE = "kch_cart";

async function readCart(): Promise<CartLine[]> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return [];
  try {
    // handle single- or double-encoding (older clients may have encoded once more)
    const once = decodeURIComponent(raw);
    const json = /%[0-9a-fA-F]{2}/.test(once) ? decodeURIComponent(once) : once;
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeCart(lines: CartLine[]) {
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function GET() {
  const lines = await readCart();
  const detailed = await Promise.all(
    lines.map(async (l) => {
      const product = await prisma.product.findUnique({ where: { id: l.productId } });
      return product ? { ...l, product } : null;
    }),
  );
  return NextResponse.json({ lines: detailed.filter(Boolean) });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { productId, qty = 1, engraving, mode } = body as {
    productId?: string;
    qty?: number;
    engraving?: string;
    mode?: "add" | "set";
  };

  if (!productId || typeof productId !== "string") {
    return NextResponse.json({ ok: false, message: "productId required" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    return NextResponse.json({ ok: false, message: "Unknown product" }, { status: 404 });
  }

  const lines = await readCart();
  const existing = lines.find((l) => l.productId === productId && l.engraving === engraving);
  // Every path clamps to stock, including the first add — otherwise a fresh
  // line could start above the available quantity and fail at checkout.
  const capped = Math.max(1, Math.min(qty, product.stock || 99));

  if (existing && mode !== "set") {
    existing.qty = Math.min(existing.qty + qty, product.stock || 99);
  } else if (existing && mode === "set") {
    existing.qty = capped;
  } else {
    lines.push({ productId, qty: capped, engraving });
  }

  await writeCart(lines);
  return NextResponse.json({ ok: true, lines });
}

export async function DELETE() {
  await writeCart([]);
  return NextResponse.json({ ok: true });
}
