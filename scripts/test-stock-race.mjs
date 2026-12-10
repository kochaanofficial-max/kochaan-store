/**
 * Concurrency check for the stock reservation.
 *
 *   node scripts/test-stock-race.mjs http://127.0.0.1:3124
 *
 * Sets a product's stock to 1, fires two checkouts for that last unit at the
 * same moment, and reports the outcome. Expected: exactly one order is
 * created, the other is refused with 409, and stock ends at 0.
 * Test orders are removed again at the end.
 */
import { PrismaClient } from "@prisma/client";

const base = process.argv[2] ?? "http://127.0.0.1:3124";
const prisma = new PrismaClient();
const slug = "royal-legend";
const originalStock = 6;

const product = await prisma.product.findUnique({ where: { slug } });
if (!product) throw new Error("product not found");

await prisma.product.update({ where: { id: product.id }, data: { stock: 1 } });

const cookie = `kch_cart=${encodeURIComponent(
  JSON.stringify([{ productId: product.id, qty: 1 }]),
)}`;

const body = {
  email: "race-test@example.com",
  fullName: "Race Test",
  line1: "1 Test Street",
  city: "Toronto",
  postal: "M5V 1A1",
  country: "CA",
  carrier: "standard",
};

const fire = () =>
  fetch(`${base}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  }).then(async (r) => ({ status: r.status, json: await r.json() }));

const results = await Promise.all([fire(), fire()]);
console.log("responses:", JSON.stringify(results, null, 2));

const after = await prisma.product.findUnique({ where: { id: product.id } });
const orders = await prisma.order.findMany({
  where: { email: body.email },
  include: { lines: true },
});
console.log("stock after:", after.stock, "| orders created:", orders.length);

const ok = results.filter((r) => r.status === 200).length;
const refused = results.filter((r) => r.status === 409).length;
console.log(
  ok === 1 && refused === 1 && after.stock === 0 && orders.length === 1
    ? "PASS: no oversell"
    : "FAIL: check the output above",
);

// clean up: release the reservation, then remove the test order
for (const order of orders) {
  if (order.stockReserved) {
    await prisma.product.update({
      where: { id: particleId(order) },
      data: { stock: { increment: 1 } },
    });
  }
  await prisma.orderEvent.deleteMany({ where: { orderId: order.id } });
  await prisma.orderLine.deleteMany({ where: { orderId: order.id } });
  await prisma.order.delete({ where: { id: order.id } });
}
await prisma.product.update({ where: { id: product.id }, data: { stock: originalStock } });
await prisma.$disconnect();

function particleId(order) {
  return order.lines[0].productId;
}
