import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/**
 * Returns the signed-in STAFF/ADMIN user, or null. API routes use this so the
 * role check lives in one place instead of a copy in every handler.
 */
export async function currentStaff() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) return null;
  return user;
}

export async function isStaffSession(): Promise<boolean> {
  return Boolean(await currentStaff());
}

/** Server-side guard: only STAFF/ADMIN sessions may enter /admin. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) redirect("/account?callbackUrl=/admin");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) {
    redirect("/?denied=staff-only");
  }
  return user;
}
