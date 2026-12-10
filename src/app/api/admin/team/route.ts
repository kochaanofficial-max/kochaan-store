import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { currentStaff } from "@/lib/admin";
import { prisma } from "@/lib/db";

const ROLES: Role[] = ["CUSTOMER", "STAFF", "ADMIN"];

export async function PATCH(req: Request) {
  const me = await currentStaff();
  if (!me) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }
  if (me.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, message: "Only an owner can change roles" },
      { status: 403 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    userId?: unknown;
    email?: unknown;
    role?: unknown;
  };

  const role = String(body.role ?? "") as Role;
  if (!ROLES.includes(role)) {
    return NextResponse.json({ ok: false, message: "Unknown role" }, { status: 400 });
  }

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!userId && !email) {
    return NextResponse.json(
      { ok: false, message: "Send an account id or an email" },
      { status: 400 },
    );
  }

  const target = userId
    ? await prisma.user.findUnique({ where: { id: userId } })
    : await prisma.user.findUnique({ where: { email } });

  if (!target) {
    return NextResponse.json(
      { ok: false, message: "No account with that email" },
      { status: 404 },
    );
  }

  if (target.id === me.id) {
    return NextResponse.json(
      { ok: false, message: "You cannot change your own role" },
      { status: 400 },
    );
  }

  if (target.role === role) {
    return NextResponse.json({ ok: true, user: target });
  }

  // Never leave the maison without an owner.
  if (target.role === "ADMIN" && role !== "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) {
      return NextResponse.json(
        { ok: false, message: "At least one owner must remain" },
        { status: 409 },
      );
    }
  }

  const user = await prisma.user.update({ where: { id: target.id }, data: { role } });
  return NextResponse.json({ ok: true, user });
}
