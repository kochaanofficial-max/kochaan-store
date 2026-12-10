"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

interface DetailOrder {
  id: string;
  number: string;
  status: OrderStatus;
  email: string;
  customer: string | null;
  totalCents: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  couponCode: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  createdAt: string;
  shipping: {
    name: string;
    line1: string;
    city: string;
    postal: string;
    country: string;
    phone: string | null;
  };
  lines: {
    id: string;
    qty: number;
    name: string;
    slug: string | null;
    sizeMl: number | null;
    unitPriceCents: number;
    engraving: string | null;
  }[];
  timeline: { status: OrderStatus; note: string | null; at: string }[];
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

const CAN_CANCEL: OrderStatus[] = ["PENDING", "PAID", "PREPARING"];
const CAN_REFUND: OrderStatus[] = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"];

const pad = (n: number) => String(n).padStart(2, "0");

function longDate(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function OrderDetail({ order }: { order: DetailOrder }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [carrier, setCarrier] = useState(order.carrier ?? "standard");
  const [note, setNote] = useState("");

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
    <div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Order</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">
            {order.number}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Placed {longDate(order.createdAt)} · {order.email}
            {order.customer ? ` · ${order.customer}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          {next && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void patch({ status: next.to }, `${order.number} → ${next.to}`)}
              className="btn-gold rounded-full px-5 py-2 text-xs"
            >
              {next.label}
            </button>
          )}
          {CAN_CANCEL.includes(order.status) && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!window.confirm(`Cancel ${order.number} and return stock to the shelf?`)) return;
                void patch(
                  { status: "CANCELLED", note: "Cancelled in the backoffice" },
                  `${order.number} cancelled`,
                );
              }}
              className="rounded-full border border-line px-5 py-2 text-xs font-bold text-muted transition-colors hover:border-red-600 hover:text-red-600"
            >
              Cancel order
            </button>
          )}
          {CAN_REFUND.includes(order.status) && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!window.confirm(`Refund ${order.number} and return stock to the shelf?`)) return;
                void patch(
                  { status: "REFUNDED", note: "Refunded in the backoffice" },
                  `${order.number} refunded`,
                );
              }}
              className="rounded-full border border-line px-5 py-2 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
            >
              Refund
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.lines.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    {l.slug ? (
                      <Link
                        href={`/product/${l.slug}`}
                        className="text-sm font-bold hover:text-gold"
                      >
                        {l.name}
                      </Link>
                    ) : (
                      <p className="text-sm font-bold">{l.name}</p>
                    )}
                    <p className="text-xs text-faint">
                      {l.sizeMl ? `${l.sizeMl} ml · ` : ""}
                      {formatPrice(l.unitPriceCents)} each
                      {l.engraving ? ` · engraved “${l.engraving}”` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-5 text-sm">
                    <span className="text-faint">× {l.qty}</span>
                    <span className="font-bold tabular-nums">
                      {formatPrice(l.unitPriceCents * l.qty)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotalCents)}</dd>
              </div>
              {order.discountCents > 0 && (
                <div className="flex justify-between text-gold">
                  <dt>Discount {order.couponCode ? `(${order.couponCode})` : ""}</dt>
                  <dd className="tabular-nums">−{formatPrice(order.discountCents)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular-nums">{formatPrice(order.shippingCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tax</dt>
                <dd className="tabular-nums">{formatPrice(order.taxCents)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd className="tabular-nums text-gold">{formatPrice(order.totalCents)}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Fulfilment</h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="block">
                <span className="eyebrow">Tracking number</span>
                <input
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  placeholder="e.g. 1Z999AA10123456784"
                  className="field mt-2"
                />
              </label>
              <label className="block">
                <span className="eyebrow">Carrier</span>
                <select
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  className="field mt-2"
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express</option>
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void patch(
                    { trackingNumber: tracking, carrier },
                    "Fulfilment details saved",
                  )
                }
                className="btn-outline self-end px-5 py-2.5 text-xs"
              >
                Save tracking
              </button>
            </div>

            <label className="mt-5 block">
              <span className="eyebrow">Internal note</span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Added to the order timeline, not emailed to the customer"
                className="field mt-2 resize-y"
              />
            </label>
            <button
              type="button"
              disabled={busy || !note.trim()}
              onClick={() => {
                void patch({ status: order.status, note }, "Note added to the timeline");
                setNote("");
              }}
              className="btn-outline mt-3 px-5 py-2.5 text-xs"
            >
              Add note
            </button>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Ship to</h2>
            <address className="mt-3 text-sm leading-7 text-muted not-italic">
              {order.shipping.name}
              <br />
              {order.shipping.line1}
              <br />
              {order.shipping.city} {order.shipping.postal}
              <br />
              {order.shipping.country}
              {order.shipping.phone && (
                <>
                  <br />
                  {order.shipping.phone}
                </>
              )}
            </address>
            <a
              href={`mailto:${order.email}?subject=${encodeURIComponent(
                `Your KOCHAAN order ${order.number}`,
              )}`}
              className="btn-outline mt-4 w-full px-5 py-2.5 text-xs"
            >
              Email the customer
            </a>
          </section>

          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Timeline</h2>
            <ol className="mt-4 space-y-4">
              {order.timeline.map((t, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                  <div>
                    <p className="text-sm font-semibold">
                      {t.status}
                      <span className="ml-2 text-[11px] font-normal text-faint">
                        {longDate(t.at)}
                      </span>
                    </p>
                    {t.note && <p className="text-xs text-muted">{t.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
