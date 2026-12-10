import { NextResponse } from "next/server";
import { expireStaleReservations } from "@/lib/fulfillment";

/**
 * Frees stock from abandoned checkouts. Call it every 10 minutes from the
 * Hostinger hPanel cron job:
 *
 *   curl -s -H "x-cron-secret: YOUR_SECRET" https://yourdomain.com/api/cron/expire-holds
 *
 * The same sweep also runs at the start of every checkout, so this endpoint is
 * a safety net rather than the only path. It is protected by CRON_SECRET so a
 * stranger cannot make the site run it in a loop.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  if (!secret || req.headers.get("x-cron-secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const released = await expireStaleReservations();
  return NextResponse.json({ ok: true, released });
}
