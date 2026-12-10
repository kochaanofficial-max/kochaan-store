import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`register:${clientKey(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const { name, email, password } = (await req.json()) as {
    name?: string;
    email?: string;
    password?: string;
  };

  const cleanEmail = email?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return NextResponse.json({ ok: false, message: "Enter a valid email" }, { status: 400 });
  }
  if (!password || password.length < 8) {
    return NextResponse.json(
      { ok: false, message: "Password must be at least 8 characters" },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (existing) {
    return NextResponse.json(
      { ok: false, message: "An account with this email already exists" },
      { status: 409 },
    );
  }

  const user = await prisma.user.create({
    data: {
      email: cleanEmail,
      name: name?.trim() || null,
      passwordHash: await bcrypt.hash(password, 12),
    },
  });

  return NextResponse.json({ ok: true, id: user.id });
}
