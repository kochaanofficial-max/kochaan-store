import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { markOrderPaid } from "@/lib/fulfillment";

/**
 * DEV-ONLY mock payment. It is switched off when a real Stripe key is
 * configured AND always in production, so a missing key can never let a
 * visitor mark an order paid for free.
 */
function mockAllowed(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  return !key || key.includes("placeholder");
}
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  if (!mockAllowed()) return NextResponse.json({ ok: false }, { status: 404 });

  const { orderId } = await params;
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return NextResponse.json({ ok: false }, { status: 404 });

  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 14px;color:#888">${label}</td><td style="padding:4px 14px"><b>${value}</b></td></tr>`;

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>KOCHAAN · Mock Payment</title>
<style>
 body{background:#0a0a0b;color:#f3ede6;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
 .card{background:#0d0d0f;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:32px;width:100%;max-width:420px}
 h1{font-size:20px;margin:0 0 4px} p.sub{color:#888;font-size:13px;margin:0 0 20px}
 table{width:100%;border-collapse:collapse;font-size:14px;margin-bottom:8px}
 button{width:100%;margin-top:20px;background:#d9b45c;color:#14100a;border:0;border-radius:999px;padding:14px;font-weight:700;font-size:14px;cursor:pointer}
 button:hover{filter:brightness(1.1)}
 .note{margin-top:14px;color:#666;font-size:11px;text-align:center}
</style></head>
<body><div class="card">
 <h1>Mock payment — ${order.number}</h1>
 <p class="sub">Dev-only page. Replace with Stripe Checkout by adding your real key.</p>
 <table>
  ${row("Total", "$" + (order.totalCents / 100).toFixed(2))}
  ${row("Ship to", `${order.shippingName}, ${order.shippingCity}`)}
 </table>
 <form method="POST" action="/api/dev-pay/${order.id}">
  <button type="submit">Pay (simulate)</button>
 </form>
 <p class="note">No real charge occurs.</p>
</div></body></html>`;

  return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  if (!mockAllowed()) return NextResponse.json({ ok: false }, { status: 404 });
  const { orderId } = await params;
  try {
    await markOrderPaid(orderId);
    return NextResponse.redirect(
      new URL(`/checkout/success?order=${(await prisma.order.findUnique({ where: { id: orderId } }))?.number}`, _req.url),
      303,
    );
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
