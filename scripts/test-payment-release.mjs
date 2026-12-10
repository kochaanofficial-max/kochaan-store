/**
 * Payment + release check for the reservation model.
 *
 *   node scripts/test-payment-release.mjs http://127.0.0.1:3123 devsecret-test
 *
 * 1. reserves one unit by checking out
 * 2. pays the mock order → stock must NOT drop a second time
 * 3. reserves another unit, backdates it, sweeps it → stock must come back
 * Test orders are removed and the stock is restored at the end.
 */
import { PrismaClient } from "@prisma/client";

const base = process.argv[2] ?? "http://127.0.0.1:3123";
const secret = process.argv[3] ?? "devsecret-test";
const prisma = new PrismaClient();
const slug = "dark-storm";
const originalStock = 14;

const product = await prisma.product.findUnique({ where: { slug } });
if (!product) throw new Error("product not found");
await prisma.product.update({ where: { id: product.id }, data: { stock: 2 } });

const email = "reserve-test@example.com";
const cookie = `kch_cart=${encodeURIComponent(
  JSON.stringify([{ productId: product.id, qty: 1 }]),
)}`;
const address = {
  email,
  fullName: "Reserve Test",
  line1: "1 Test Street",
  city: "Toronto",
  postal: "M5V 1A1",
  country: "CA",
  carrier: "standard",
};

async function checkout() {
  const res = await fetch(`${base}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(address),
  });
  return res.json();
}

const stockNow = async () =>
  (await prisma.product.findUnique({ where: { id: product.id } })).stock;

// 1 — reserve
const a = await checkout();
const orderA = await prisma.order.findFirst({ where: { number: a.orderNumber } });
console.log("1. reserved:", a.orderNumber, "| stock:", await stockNow(), "(expect 1)");

// 2 — pay the mock order
await fetch(`${base}/api/dev-pay/${orderA.id}`, { method: "POST", redirect: "manual" });
const paid = await prisma.order.findUnique({ where: { id: orderA.id } });
console.log(
  "2. paid:",
  paid.status,
  "| stock:",
  await stockNow(),
  "(expect PAID, stock 1 — not 0)",
);

// 3 — reserve again, age it, sweep it
const b = await checkout();
const orderB = await prisma.order.findFirst({ where: { number: b.orderNumber } });
await prisma.order.update({
  where: { id: orderB.id },
  data: { createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000) },
});
console.log("3. reserved:", b.orderNumber, "| stock:", await stockNow(), "(expect 0)");

const sweep = await fetch(`${base}/api/cron/expire-holds`, {
  headers: { "x-cron-secret": secret },
}).then((r) => r.json());
const orderBAfter = await prisma.order.findUnique({ where: { id: orderB.id } });
console.log(
  "4. sweep:",
  JSON.stringify(sweep),
  "| orderB:",
  orderBAfter.status,
  "| stock:",
  await stockNow(),
  "(expect released 1, CANCELLED, stock 1)",
);

// 5 — unauthorised sweep must be refused
const bad = await fetch(`${base}/api/cron/expire-holds`);
console.log("5. sweep without secret:", bad.status, "(expect 401)");

const ok =
  paid.status === "PAID" &&
  orderBAfter.status === "CANCELLED" &&
  sweep.released === 1 &&
  (await stockNow()) === 1 &&
  bad.status === 401;
console.log(ok ? "PASS: payment and release are correct" : "FAIL: see values above");

// cleanup
for (const order of [orderA, orderB]) {
  await prisma.orderEvent.deleteMany({ where: { orderId: order.id } });
  await prisma.orderLine.deleteMany({ where: { orderId: order.id } });
  await prisma.order.delete({ where: { id: order.id } });
}
await prisma.product.update({ where: { id: product.id }, data: { stock: originalStock } });
await prisma.$disconnect();
