import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

const CATEGORIES = ["Oud", "Rose", "Attar", "Extrait"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const data: Record<string, unknown> = {};

  const str = (k: string) =>
    typeof body[k] === "string" ? String(body[k]).trim() : undefined;

  // ── text + editorial fields
  const name = str("name");
  if (name !== undefined) {
    if (!name) {
      return NextResponse.json({ ok: false, message: "Name is required" }, { status: 400 });
    }
    data.name = name;
  }

  const description = str("description");
  if (description !== undefined) {
    if (!description) {
      return NextResponse.json(
        { ok: false, message: "Description is required" },
        { status: 400 },
      );
    }
    data.description = description;
  }

  const category = str("category");
  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) {
      return NextResponse.json({ ok: false, message: "Choose a category" }, { status: 400 });
    }
    data.category = category;
  }

  const concentration = str("concentration");
  if (concentration !== undefined) {
    if (!concentration) {
      return NextResponse.json(
        { ok: false, message: "Concentration is required" },
        { status: 400 },
      );
    }
    data.concentration = concentration;
  }

  for (const key of ["subtitle", "imageKey", "notesTop", "notesHeart", "notesBase", "tags"]) {
    if (typeof body[key] === "string") {
      data[key] = String(body[key]).trim() || null;
    }
  }

  // ── money + stock (minor units only)
  if (typeof body.priceCents === "number") {
    if (!Number.isFinite(body.priceCents) || body.priceCents <= 0) {
      return NextResponse.json({ ok: false, message: "Price must be positive" }, { status: 400 });
    }
    data.priceCents = Math.round(body.priceCents);
  }

  if (typeof body.compareAtCents === "number") {
    const n = Math.round(body.compareAtCents);
    data.compareAtCents = n > 0 ? n : null;
  }

  if (typeof body.sizeMl === "number") {
    if (!Number.isFinite(body.sizeMl) || body.sizeMl <= 0) {
      return NextResponse.json({ ok: false, message: "Size must be positive" }, { status: 400 });
    }
    data.sizeMl = Math.round(body.sizeMl);
  }

  if (typeof body.stock === "number") {
    if (!Number.isFinite(body.stock) || body.stock < 0) {
      return NextResponse.json({ ok: false, message: "Stock cannot be negative" }, { status: 400 });
    }
    data.stock = Math.floor(body.stock);
  }

  for (const key of ["isActive", "isFeatured", "isBestSeller"]) {
    if (typeof body[key] === "boolean") data[key] = body[key];
  }

  // ── slug: readable, de-duplicated against every other product
  const slugInput = str("slug");
  if (slugInput !== undefined) {
    const base = slugify(slugInput) || "product";
    let slug = base;
    for (let i = 2; i <= 50; i++) {
      const taken = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
      if (!taken || taken.id === id) break;
      slug = `${base}-${i}`;
    }
    data.slug = slug;
  }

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

/**
 * Deleting a product that has already been sold would orphan order history, so
 * that case is refused — hide it instead. Reviews and wishlist rows cascade.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const sold = await prisma.orderLine.count({ where: { productId: id } });
  if (sold > 0) {
    return NextResponse.json(
      { ok: false, message: `Sold ${sold} times — hide it instead of deleting` },
      { status: 409 },
    );
  }

  try {
    await prisma.$transaction([
      prisma.wishlist.deleteMany({ where: { productId: id } }),
      prisma.review.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown product" }, { status: 404 });
  }
}
