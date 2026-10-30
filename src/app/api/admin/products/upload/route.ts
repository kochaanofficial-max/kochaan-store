import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return user?.role === "STAFF" || user?.role === "ADMIN";
}

const MAX_BYTES = 5 * 1024 * 1024; // matches the limit shown in the form
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Stores an admin-supplied product photo under /public/uploads and returns its
 * path, which the product form saves as `imageKey`.
 *
 * Every upload is re-encoded to a max-1400px JPEG so a phone snapshot can't
 * drag the storefront down; if the encoder is unavailable the original bytes
 * are stored unchanged rather than failing the request.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, message: "Choose an image first" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { ok: false, message: "JPEG, PNG, WebP or AVIF images only" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, message: "Image must be under 5 MB" },
      { status: 400 },
    );
  }

  const input = Buffer.from(await file.arrayBuffer());
  let output = input;
  let ext = file.type === "image/png" ? "png" : "jpg";

  try {
    const sharp = (await import("sharp")).default;
    const image = sharp(input).rotate(); // honour EXIF orientation
    output = await image
      .resize({ width: 1400, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    ext = "jpg";
  } catch {
    // keep the original bytes if the encoder is unavailable
  }

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  try {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), output);
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not save the image on this server" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    imageKey: `/uploads/${filename}`,
    bytes: output.length,
  });
}
