/**
 * Derives the LOCAL dev schema from the production schema.
 *
 * prisma/schema.prisma        → provider "mysql"  (Hostinger shared hosting)
 * prisma/schema.dev.prisma    → provider "sqlite" (local file:./dev.db)
 *
 * The dev copy is the production schema with the provider switched to sqlite
 * and the MySQL-only native type attributes (@db.Text, …) removed, because
 * sqlite has no native types. Never edit schema.dev.prisma directly — this
 * script regenerates it on every `npm run dev` and `npm run db:push`.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const prodSchemaPath = join(root, "prisma", "schema.prisma");
const devSchemaPath = join(root, "prisma", "schema.dev.prisma");

const prod = readFileSync(prodSchemaPath, "utf8");

const providerMatch = prod.match(/provider\s*=\s*"(mysql|sqlite)"/);
if (!providerMatch) {
  console.error("make-dev-schema: no datasource provider found in schema.prisma");
  process.exit(1);
}
if (providerMatch[1] !== "mysql") {
  console.error(
    `make-dev-schema: schema.prisma provider is "${providerMatch[1]}", expected "mysql".\n` +
      "The production schema must stay on mysql (Hostinger); this script derives the sqlite copy from it."
  );
  process.exit(1);
}

const dev = prod
  .replace(/provider\s*=\s*"(mysql|sqlite)"/, 'provider = "sqlite"')
  // @db.Text (and friends) only exist on MySQL — sqlite rejects native types.
  .replace(/ @db\.[A-Za-z]+(\([^)]*\))?/g, "")
  .replace(
    /^\/\/ Production schema[\s\S]*?\n\n/,
    "// GENERATED FILE — derived from prisma/schema.prisma by scripts/make-dev-schema.mjs.\n" +
      "// Do not edit by hand: changes will be overwritten on the next `npm run dev`.\n\n"
  );

if (!existsSync(dirname(devSchemaPath))) mkdirSync(dirname(devSchemaPath), { recursive: true });
const existing = existsSync(devSchemaPath) ? readFileSync(devSchemaPath, "utf8") : "";
if (existing !== dev) {
  writeFileSync(devSchemaPath, dev);
  console.log("make-dev-schema: wrote prisma/schema.dev.prisma (sqlite)");
}
