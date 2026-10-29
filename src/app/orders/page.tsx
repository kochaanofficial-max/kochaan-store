"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import type { OrderStatus } from "@prisma/client";

interface OrderEvent {
  status: OrderStatus;
  note?: string | null;
  createdAt: string;
}
interface Order {
  id: string;
  number: string;
  email: string;
  status: OrderStatus;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  carrier?: string | null;
  createdAt: string;
  lines: {
    id: string;
    qty: number;
    unitPriceCents: number;
    engraving?: string | null;
    product?: { name: string; sizeMl: number } | null;
  }[];
  timeline: OrderEvent[];
}

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "PENDING", label: "Placed" },
  { key: "PAID", label: "Paid" },
  { key: "PREPARING", label: "In atelier" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
];

function statusIndex(status: OrderStatus) {
  const i = STEPS.findIndex((s) => s.key === status);
  if (status === "CANCELLED" || status === "REFUNDED") return -2;
  return i === -1 ? 1 : i;
}

export default function OrdersPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const autoLoaded = useRef(false);

  useEffect(() => {
    if (autoLoaded.current) return;
    autoLoaded.current = true;
    (async () => {
      try {
        // Signed-in customers always see their own orders — the email lookup
        // below is the guest path. Without this split the form accepted an
        // address and then silently ignored it, returning "No orders found".
        const session = await fetch("/api/auth/session").then((r) => r.json());
        const inSession = Boolean(session?.user?.email);
        setSignedIn(inSession);
        if (!inSession) return;

        const data = await fetch("/api/orders").then((r) => r.json());
        setOrders(Array.isArray(data?.orders) ? data.orders : []);
      } catch {
        setSignedIn(false);
      }
    })();
  }, []);

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    const res = await fetch(`/api/orders?email=${encodeURIComponent(email.trim())}`);
    const data = await res.json();
    setOrders(data.orders ?? []);
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <p className="eyebrow">Track</p>
      <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">My Orders</h1>
      <p className="mt-3 text-sm text-muted">
        {signedIn
          ? "Every order placed on this account, newest first."
          : "Enter the email you used at checkout to track your orders."}
      </p>

      {!signedIn && (
        <form onSubmit={lookup} className="mt-8 flex max-w-md gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="field min-w-0 flex-1"
          />
          <button type="submit" disabled={busy} className="btn-gold shrink-0 px-7">
            {busy ? "…" : "Find"}
          </button>
        </form>
      )}

      {orders !== null && (
        <div className="mt-12 space-y-6">
          {orders.length === 0 && (
            <div className="card p-9 text-center">
              <p className="text-sm text-muted">
                {signedIn
                  ? "No orders yet — your history will appear here after checkout."
                  : "No orders found for that email."}
              </p>
              <Link href="/shop" className="btn-gold mt-6 inline-flex px-6 py-3 text-xs">
                Browse the collection
              </Link>
            </div>
          )}
          {orders.map((o) => {
            const idx = statusIndex(o.status);
            const cancelled = idx === -2;
            return (
              <div key={o.id} className="card p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold">{o.number}</p>
                    <p className="text-xs text-faint">
                      {new Date(o.createdAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                      · {o.carrier === "express" ? "Express Courier" : "Signature Standard"}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-semibold text-gold">
                    {formatPrice(o.totalCents)}
                  </p>
                </div>

                {cancelled ? (
                  <p className="mt-5 rounded-[3px] border border-red-600/30 bg-red-600/10 px-4 py-2.5 text-xs font-bold text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300">
                    {o.status === "REFUNDED" ? "Refunded" : "Cancelled"}
                  </p>
                ) : (
                  <div className="mt-7 flex items-center gap-2">
                    {STEPS.map((s, i) => (
                      <div key={s.key} className="flex flex-1 items-center gap-2">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                            i <= idx
                              ? "border-gold bg-gold text-gold-fg"
                              : "border-line text-faint"
                          }`}
                        >
                          {i <= idx ? "✓" : i + 1}
                        </span>
                        <span
                          className={`text-[10px] font-bold tracking-wider uppercase ${
                            i <= idx ? "text-ink" : "text-faint"
                          }`}
                        >
                          {s.label}
                        </span>
                        {i < STEPS.length - 1 && (
                          <span className={`h-px flex-1 ${i < idx ? "bg-gold" : "bg-line"}`} />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
                  {o.lines.map((l) => (
                    <li key={l.id} className="flex justify-between text-muted">
                      <span>
                        {l.qty} × {l.product?.name ?? "Fragrance"}
                        {l.engraving && <span className="text-gold"> · “{l.engraving}”</span>}
                      </span>
                      <span className="tabular-nums text-faint">
                        {formatPrice(l.unitPriceCents * l.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
