"use client";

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
  return i === -1 ? 1 : i; // PAID counts as index 1
}

export default function OrdersPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState(false);
  const autoLoaded = useRef(false);

  // signed-in users get their orders automatically
  useEffect(() => {
    if (autoLoaded.current) return;
    autoLoaded.current = true;
    (async () => {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        if (data.orders?.length) setOrders(data.orders);
      } catch {
        /* ignore */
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
      <h1 className="font-display text-4xl font-semibold md:text-5xl">My Orders</h1>
      <p className="mt-3 text-sm text-white/45">
        Enter the email you used at checkout to track your orders.
      </p>

      <form onSubmit={lookup} className="mt-8 flex max-w-md gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="min-w-0 flex-1 rounded-lg border border-white/12 bg-white/4 px-3.5 py-3 text-sm outline-none placeholder:text-white/25 focus:border-primary/50"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? "…" : "Find"}
        </button>
      </form>

      {orders !== null && (
        <div className="mt-12 space-y-6">
          {orders.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-8 text-center text-sm text-white/45">
              No orders found for that email.
            </p>
          )}
          {orders.map((o) => {
            const idx = statusIndex(o.status);
            const cancelled = idx === -2;
            return (
              <div key={o.id} className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold">{o.number}</p>
                    <p className="text-xs text-white/40">
                      {new Date(o.createdAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                      · {o.carrier === "express" ? "Express Courier" : "Signature Standard"}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-semibold text-primary">
                    {formatPrice(o.totalCents)}
                  </p>
                </div>

                {/* timeline */}
                {cancelled ? (
                  <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300">
                    {o.status === "REFUNDED" ? "Refunded" : "Cancelled"}
                  </p>
                ) : (
                  <div className="mt-6 flex items-center gap-2">
                    {STEPS.map((s, i) => (
                      <div key={s.key} className="flex flex-1 items-center gap-2">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                            i <= idx
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-white/15 text-white/30"
                          }`}
                        >
                          {i <= idx ? "✓" : i + 1}
                        </span>
                        <span className={`text-[10px] font-bold tracking-wider uppercase ${i <= idx ? "text-white" : "text-white/30"}`}>
                          {s.label}
                        </span>
                        {i < STEPS.length - 1 && (
                          <span className={`h-px flex-1 ${i < idx ? "bg-primary" : "bg-white/10"}`} />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* lines */}
                <ul className="mt-6 space-y-2 border-t border-white/8 pt-5 text-sm">
                  {o.lines.map((l) => (
                    <li key={l.id} className="flex justify-between text-white/70">
                      <span>
                        {l.qty} × {l.product?.name ?? "Fragrance"}
                        {l.engraving && <span className="text-primary"> · “{l.engraving}”</span>}
                      </span>
                      <span className="tabular-nums text-white/50">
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
