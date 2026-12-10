import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/** Completes a password reset with a single-use token from the email link. */
export async function POST(req: Request) {
  if (!rateLimit(`reset:${clientKey(req)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const { token, password } = (await req.json()) as {
    token?: string;
    password?: string;
  };

  if (!token || !password || password.length < 8) {
    return NextResponse.json(
      { ok: false, message: "Enter a password with at least 8 characters." },
      { status: 400 },
    );
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash } });

  if (!row || row.usedAt || row.expiresAt <= new Date()) {
    return NextResponse.json(
      { ok: false, message: "This link is no longer valid. Request a new one." },
      { status: 400 },
    );
  }

  await prisma.user.update({
    where: { email: row.email },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });

  await prisma.passwordReset.update({
    where: { id: row.id },
    data: { usedAt: new Date() },
  });

  // Any other outstanding links for this address stop working too.
  await prisma.passwordReset.updateMany({
    where: { email: row.email, usedAt: null },
    data: { usedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
