"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

interface AdminOrder {
  id: string;
  number: string;
  email: string;
  status: OrderStatus;
  totalCents: number;
  carrier?: string | null;
  createdAt: string;
  shipping: string;
  lines: { id: string; qty: number; name: string }[];
  timeline: { status: OrderStatus; note?: string | null; at: string }[];
}

const NEXT: Record<OrderStatus, { to: OrderStatus; label: string } | null> = {
  PENDING: { to: "PAID", label: "Mark paid" },
  PAID: { to: "PREPARING", label: "Send to atelier" },
  PREPARING: { to: "SHIPPED", label: "Mark shipped" },
  SHIPPED: { to: "DELIVERED", label: "Mark delivered" },
  DELIVERED: null,
  CANCELLED: null,
  REFUNDED: null,
};

export function OrderAdminRow({ order }: { order: AdminOrder }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const next = NEXT[order.status];

  async function advance() {
    if (!next) return;
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next.to }),
    });
    const data = await res.json();
    setBusy(false);
    if (data.ok) {
      toast.success(`${order.number} → ${next.to}`);
      router.refresh();
    } else {
      toast.error(data.message ?? "Could not update order");
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="min-w-40 flex-1">
          <p className="text-sm font-bold">{order.number}</p>
          <p className="mt-0.5 text-xs text-white/40">
            {order.email} · {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            {order.carrier === "express" ? " · Express" : " · Standard"}
          </p>
        </div>

        <div className="text-sm text-white/60">{formatPrice(order.totalCents)}</div>

        <StatusBadge status={order.status} />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-bold text-white/60 hover:border-white/30 hover:text-white"
          >
            {open ? "Hide" : "Details"}
          </button>
          {next && (
            <button
              type="button"
              disabled={busy}
              onClick={advance}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
            >
              {busy ? "…" : next.label}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-5 grid gap-6 border-t border-white/10 pt-5 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">Ship to</p>
            <p className="mt-2 text-sm leading-6 text-white/65">{order.shipping}</p>
            <p className="mt-4 text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">
              Items
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-white/70">
              {order.lines.map((l) => (
                <li key={l.id}>
                  {l.qty} × {l.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">Timeline</p>
            <ol className="mt-3 space-y-3">
              {order.timeline.map((t, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="font-semibold text-white/85">
                      {t.status}
                      <span className="ml-2 text-xs font-normal text-white/35">
                        {new Date(t.at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                    {t.note && <p className="text-xs text-white/45">{t.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
