import { NextResponse } from "next/server";
import { isStaffSession } from "@/lib/admin";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { verified?: boolean };

  if (typeof body.verified !== "boolean") {
    return NextResponse.json({ ok: false, message: "Nothing to update" }, { status: 400 });
  }

  try {
    const review = await prisma.review.update({
      where: { id },
      data: { verified: body.verified },
    });
    return NextResponse.json({ ok: true, review });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown review" }, { status: 404 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isStaffSession())) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  try {
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Unknown review" }, { status: 404 });
  }
}
