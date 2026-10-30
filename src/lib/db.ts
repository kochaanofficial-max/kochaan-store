import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * The deployed site runs inside workerd, which cannot spawn Prisma's binary
 * query engine, so there we talk to Postgres through the pg driver adapter.
 *
 * Runtime detection: Cloudflare documents `navigator.userAgent ===
 * "Cloudflare-Workers"` for exactly this, and `caches` exists in workerd but
 * not in Node. The adapter is only taken when DATABASE_URL really is
 * Postgres, so local dev (file:./dev.db) keeps using the standard client.
 */
const onWorkers =
  (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") ||
  typeof (globalThis as { caches?: unknown }).caches !== "undefined";

const isPostgresUrl = /^postgres(ql)?:\/\//.test(process.env.DATABASE_URL ?? "");

const LOGS: Prisma.LogLevel[] =
  process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"];

function createClient(): PrismaClient {
  if (onWorkers && isPostgresUrl) {
    // maxUses: 1 retires each connection after its query — a pool kept across
    // requests would hand out sockets that died between requests.
    return new PrismaClient({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
        maxUses: 1,
      }),
      log: LOGS,
    });
  }

  return new PrismaClient({ log: LOGS });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
