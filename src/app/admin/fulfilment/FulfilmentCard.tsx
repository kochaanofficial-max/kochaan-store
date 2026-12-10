"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

interface FulfilmentOrder {
  id: string;
  number: string;
  status: OrderStatus;
  email: string;
  totalCents: number;
  carrier: string | null;
  trackingNumber: string | null;
  createdAt: string;
  shipping: string;
  lines: { id: string; qty: number; name: string }[];
}

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  PAID: { to: "PREPARING", label: "Move to atelier" },
  PREPARING: { to: "SHIPPED", label: "Mark shipped" },
  SHIPPED: { to: "DELIVERED", label: "Mark delivered" },
};

export function FulfilmentCard({ order }: { order: FulfilmentOrder }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [carrier, setCarrier] = useState(order.carrier ?? "standard");

  const next = NEXT[order.status];

  async function patch(body: Record<string, unknown>, label: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not update order");
        return;
      }
      toast.success(label);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{order.number}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {order.email} ·{" "}
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold">{formatPrice(order.totalCents)}</p>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <p className="mt-3 text-xs text-muted">{order.shipping}</p>

      <ul className="mt-2 space-y-1 text-xs text-muted">
        {order.lines.map((l) => (
          <li key={l.id}>
            {l.qty} × {l.name}
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="Tracking number"
          aria-label={`Tracking for ${order.number}`}
          className="field !px-3 !py-2 text-xs"
        />
        <select
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          aria-label={`Carrier for ${order.number}`}
          className="field !px-3 !py-2 text-xs"
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
        <button
          type="button"
          disabled={busy}
          onClick={() => void patch({ trackingNumber: tracking, carrier }, "Tracking saved")}
          className="btn-outline px-4 py-2 text-xs"
        >
          Save
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {next && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void patch({ status: next.to }, `${order.number} → ${next.to}`)}
            className="btn-gold rounded-full px-4 py-2 text-xs"
          >
            {next.label}
          </button>
        )}
        <Link
          href={`/admin/orders/${order.id}`}
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
        >
          Open order →
        </Link>
      </div>
    </div>
  );
}
