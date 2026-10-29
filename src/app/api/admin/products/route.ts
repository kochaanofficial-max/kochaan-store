import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return user?.role === "STAFF" || user?.role === "ADMIN";
}

const CATEGORIES = ["Oud", "Rose", "Attar", "Extrait"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Creates a product from the backoffice "New product" form. */
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const str = (k: string) => String(body[k] ?? "").trim();
  const num = (k: string) => Number(body[k]);

  const name = str("name");
  const description = str("description");
  const category = str("category");
  const concentration = str("concentration") || "Eau de Parfum";
  const sizeMl = num("sizeMl");
  const priceCents = num("priceCents");
  const stock = num("stock") || 0;
  const compareAtCents = num("compareAtCents");

  if (!name) return NextResponse.json({ ok: false, message: "Name is required" }, { status: 400 });
  if (!CATEGORIES.includes(category)) {
    return NextResponse.json({ ok: false, message: "Choose a category" }, { status: 400 });
  }
  if (!description) {
    return NextResponse.json({ ok: false, message: "Description is required" }, { status: 400 });
  }
  if (!(sizeMl > 0)) {
    return NextResponse.json({ ok: false, message: "Size in ml is required" }, { status: 400 });
  }
  if (!(priceCents > 0)) {
    return NextResponse.json({ ok: false, message: "Price is required" }, { status: 400 });
  }
  if (!(stock >= 0)) {
    return NextResponse.json({ ok: false, message: "Stock cannot be negative" }, { status: 400 });
  }

  // Slug: readable, then de-duplicated (Noir Oud → noir-oud → noir-oud-2).
  const base = slugify(name) || "product";
  let slug = base;
  for (let i = 2; i <= 50; i++) {
    const taken = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!taken) break;
    slug = `${base}-${i}`;
  }

  try {
    const product = await prisma.product.create({
      data: {
        slug,
        name,
        subtitle: str("subtitle") || null,
        description,
        category,
        concentration,
        priceCents: Math.round(priceCents),
        compareAtCents:
          Number.isFinite(compareAtCents) && compareAtCents > priceCents
            ? Math.round(compareAtCents)
            : null,
        sizeMl: Math.round(sizeMl),
        stock: Math.round(stock),
        imageKey: str("imageKey") || null,
        notesTop: str("notesTop") || null,
        notesHeart: str("notesHeart") || null,
        notesBase: str("notesBase") || null,
        tags: str("tags") || null,
        isActive: body.isActive !== false,
        isFeatured: body.isFeatured === true,
        isBestSeller: body.isBestSeller === true,
      },
    });
    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ ok: false, message: "Could not create product" }, { status: 500 });
  }
}
