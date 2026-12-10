/**
 * Sets the password of an existing account (the admin account by default).
 *
 *   node scripts/set-admin-password.mjs "NewPassword1!"
 *   ADMIN_EMAIL=you@shop.com node scripts/set-admin-password.mjs "NewPassword1!"
 *
 * Reads DATABASE_URL from .env, so the same command works on the Hostinger
 * terminal after the environment file is in place. Nothing is printed except
 * the account it changed — never the password.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const password = process.argv[2];
const email = (process.env.ADMIN_EMAIL ?? "kochaan.admin@example.com").toLowerCase();

if (!password || password.length < 10) {
  console.error("Usage: node scripts/set-admin-password.mjs \"At-least-10-chars\"");
  process.exit(1);
}

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash(password, 12);
const user = await prisma.user.update({
  where: { email },
  data: { passwordHash, role: "ADMIN" },
});
console.log(`Password updated for ${user.email} (role ${user.role}).`);
await prisma.$disconnect();
