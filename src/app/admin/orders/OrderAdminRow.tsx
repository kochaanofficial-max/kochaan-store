"use client";

import Link from "next/link";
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
  trackingNumber?: string | null;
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
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="min-w-40 flex-1">
          <p className="text-sm font-bold">{order.number}</p>
          <p className="mt-0.5 text-xs text-muted">
            {order.email} ·{" "}
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
            {order.trackingNumber ? ` · ${order.trackingNumber}` : ""}
          </p>
        </div>

        <div className="text-sm">{formatPrice(order.totalCents)}</div>

        <StatusBadge status={order.status} />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
          >
            {open ? "Hide" : "Details"}
          </button>
          <Link
            href={`/admin/orders/${order.id}`}
            className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
          >
            Open →
          </Link>
          {next && (
            <button
              type="button"
              disabled={busy}
              onClick={advance}
              className="btn-gold rounded-full px-4 py-1.5 text-xs"
            >
              {busy ? "…" : next.label}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-5 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
          <div>
            <p className="eyebrow">Ship to</p>
            <p className="mt-2 text-sm leading-7 text-muted">{order.shipping}</p>
            <p className="eyebrow mt-4">Items</p>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {order.lines.map((l) => (
                <li key={l.id}>
                  {l.qty} × {l.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Timeline</p>
            <ol className="mt-3 space-y-3">
              {order.timeline.map((t, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-gold" />
                  <div>
                    <p className="font-semibold">
                      {t.status}
                      <span className="ml-2 text-xs font-normal text-faint">
                        {new Date(t.at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                    {t.note && <p className="text-xs text-muted">{t.note}</p>}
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
