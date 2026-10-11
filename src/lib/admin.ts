import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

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
