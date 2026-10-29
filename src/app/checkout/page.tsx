"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CreditCard, Lock, MapPin, Truck } from "lucide-react";
import type { Product } from "@prisma/client";
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_FLAT_CENTS,
  shippingCentsFor,
  TAX_RATE,
} from "@/lib/money";
import { fetchCart } from "@/lib/cart";

interface Line {
  productId: string;
  qty: number;
  engraving?: string;
  product: Product;
}

interface FieldDef {
  key: string;
  label: string;
  ph: string;
  span?: boolean;
  type?: string;
  optional?: boolean;
}

const FIELDS: FieldDef[] = [
  { key: "fullName", label: "Full name", ph: "Ayesha Khan", span: true },
  { key: "email", label: "Email", ph: "you@email.com", type: "email" },
  { key: "phone", label: "Phone", ph: "+1 555 010 2030", type: "tel", optional: true },
  { key: "line1", label: "Street address", ph: "14 Amber Lane, Apt 3", span: true },
  { key: "city", label: "City", ph: "New York" },
  { key: "postal", label: "Postal code", ph: "10001" },
  { key: "country", label: "Country", ph: "United States" },
];

export default function CheckoutPage() {
  const [lines, setLines] = useState<Line[] | null>(null);
  const [addr, setAddr] = useState<Record<string, string>>({ country: "United States" });
  const [carrier, setCarrier] = useState<"standard" | "express">("standard");
  const [coupon, setCoupon] = useState("");
  const [couponInfo, setCouponInfo] = useState<{ code: string; percentOff: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    // Stripe redirects back here with ?cancelled=1 when the customer backs out.
    if (new URLSearchParams(window.location.search).get("cancelled")) setCancelled(true);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const data = await fetchCart();
      if (alive) setLines(data.lines);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const subtotal = (lines ?? []).reduce((s, l) => s + l.product.priceCents * l.qty, 0);
  const discount = couponInfo ? Math.round((subtotal * couponInfo.percentOff) / 100) : 0;
  const freeStd = subtotal - discount >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shipping = shippingCentsFor(subtotal - discount, carrier);
  const tax = Math.round((subtotal - discount) * TAX_RATE);
  const total = subtotal - discount + shipping + tax;

  async function applyCoupon() {
    if (!coupon.trim()) return;
    const res = await fetch(
      `/api/coupon?code=${encodeURIComponent(coupon.trim())}&subtotal=${subtotal}`,
    );
    const data = await res.json();
    if (data.ok) {
      setCouponInfo({ code: data.code, percentOff: data.percentOff ?? 0 });
      toast.success(`${data.code} applied — ${data.percentOff}% off`);
    } else {
      setCouponInfo(null);
      toast.error(data.message ?? "Invalid code");
    }
  }

  async function submit() {
    for (const f of FIELDS) {
      if (!f.optional && !addr[f.key]?.trim()) {
        toast.error(`Please fill in ${f.label}`);
        return;
      }
    }
    setBusy(true);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...addr, carrier, couponCode: couponInfo?.code }),
    });
    const data = await res.json();
    setBusy(false);
    if (data.ok && data.url) {
      window.location.href = data.url;
    } else {
      toast.error(data.message ?? "Checkout failed");
    }
  }

  if (lines === null) {
    return <main className="mx-auto max-w-5xl px-5 py-24 text-muted">Preparing checkout…</main>;
  }

  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold">Your case is empty</h1>
        <Link href="/shop" className="btn-gold mt-7">
          Browse the collection
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <p className="eyebrow">Secure</p>
      <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">Checkout</h1>

      {cancelled && (
        <div className="mt-6 flex items-start justify-between gap-4 rounded-[3px] border border-gold/40 bg-gold-soft px-5 py-4">
          <p className="text-sm text-ink">
            <span className="font-bold text-gold">Payment was cancelled.</span>{" "}
            Your card was not charged and your case is still here whenever you are ready.
          </p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setCancelled(false)}
            className="text-faint transition-colors hover:text-gold"
          >
            ✕
          </button>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="card p-7">
            <div className="flex items-center gap-3">
              <MapPin className="size-5 text-gold" />
              <h2 className="font-display text-2xl font-semibold">Where should it sail?</h2>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <label key={f.key} className={f.span ? "sm:col-span-2" : ""}>
                  <span className="eyebrow">
                    {f.label}
                    {f.optional && <span className="ml-2 text-faint">optional</span>}
                  </span>
                  <input
                    type={f.type ?? "text"}
                    value={addr[f.key] ?? ""}
                    onChange={(e) => setAddr({ ...addr, [f.key]: e.target.value })}
                    placeholder={f.ph}
                    className="field mt-2"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="card p-7">
            <div className="flex items-center gap-3">
              <Truck className="size-5 text-gold" />
              <h2 className="font-display text-2xl font-semibold">Choose your courier</h2>
            </div>
            <div className="mt-6 space-y-3">
              {[
                {
                  k: "standard" as const,
                  title: "Signature Standard",
                  body: "5–7 business days · wax-sealed case",
                  price: freeStd ? "Complimentary" : formatPrice(SHIPPING_FLAT_CENTS),
                },
                {
                  k: "express" as const,
                  title: "Express Courier",
                  body: "2–3 business days · priority + SMS tracking",
                  price: formatPrice(shippingCentsFor(subtotal - discount, "express")),
                },
              ].map((o) => (
                <button
                  key={o.k}
                  type="button"
                  onClick={() => setCarrier(o.k)}
                  className={`flex w-full items-center gap-4 rounded-[3px] border p-5 text-left transition-colors ${
                    carrier === o.k
                      ? "border-gold bg-gold-soft"
                      : "border-line hover:border-line-strong"
                  }`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-bold">{o.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{o.body}</p>
                  </div>
                  <span
                    className={`text-sm font-bold ${carrier === o.k ? "text-gold" : "text-muted"}`}
                  >
                    {o.price}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="card flex items-center gap-4 p-7">
            <CreditCard className="size-6 text-gold" />
            <div>
              <p className="text-sm font-bold">Card payment</p>
              <p className="mt-0.5 text-xs text-muted">
                You'll be taken to Stripe's secure page. Card details never touch our servers.
              </p>
            </div>
          </section>
        </div>

        <aside className="card h-fit p-7 lg:sticky lg:top-40">
          <h2 className="font-display text-xl font-semibold">Order Summary</h2>
          <div className="gold-rule my-4 w-full" />
          <ul className="max-h-56 space-y-3 overflow-y-auto pr-1">
            {(lines ?? []).map((l) => (
              <li
                key={l.productId + (l.engraving ?? "")}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-muted">
                  {l.qty} × {l.product.name}
                </span>
                <span className="tabular-nums text-faint">
                  {formatPrice(l.product.priceCents * l.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex gap-2">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              placeholder="Promo code"
              className="field min-w-0 flex-1"
            />
            <button type="button" onClick={applyCoupon} className="btn-outline px-5 py-3 text-xs">
              Apply
            </button>
          </div>
          {couponInfo && (
            <p className="mt-2 text-xs text-gold">
              {couponInfo.code} — {couponInfo.percentOff}% off
            </p>
          )}

          <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-gold">
                <dt>Discount</dt>
                <dd className="tabular-nums">−{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd className="tabular-nums">
                {shipping === 0 ? (
                  <span className="text-gold">Complimentary</span>
                ) : (
                  formatPrice(shipping)
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax</dt>
              <dd className="tabular-nums">{formatPrice(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums text-gold">{formatPrice(total)}</dd>
            </div>
          </dl>

          <button type="button" disabled={busy} onClick={submit} className="btn-gold mt-6 w-full">
            <Lock className="size-4" />
            {busy ? "Preparing…" : `Pay ${formatPrice(total)}`}
          </button>
          <p className="mt-3 text-center text-[11px] text-faint">
            256-bit encrypted · demo charges only until live keys are set
          </p>
        </aside>
      </div>
    </main>
  );
}
