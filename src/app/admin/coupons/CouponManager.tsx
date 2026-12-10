"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/money";

interface AdminCoupon {
  id: string;
  code: string;
  percentOff: number | null;
  amountOffCents: number | null;
  minSubtotalCents: number;
  maxRedemptions: number | null;
  timesUsed: number;
  expiresAt: string | null;
  isActive: boolean;
  orders: number;
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="eyebrow">{children}</span>
);

function describe(c: AdminCoupon) {
  if (c.percentOff) return `${c.percentOff}% off`;
  if (c.amountOffCents) return `${formatPrice(c.amountOffCents)} off`;
  return "—";
}

export function CouponManager({ coupons }: { coupons: AdminCoupon[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "amount">("percent");
  const [value, setValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("0");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  function reset() {
    setCode("");
    setKind("percent");
    setValue("10");
    setMinSubtotal("0");
    setMaxRedemptions("");
    setExpiresAt("");
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          percentOff: kind === "percent" ? Number(value) : 0,
          amountOffCents: kind === "amount" ? Math.round(Number(value) * 100) : 0,
          minSubtotalCents: Math.round(Number(minSubtotal) * 100),
          maxRedemptions: maxRedemptions ? Number(maxRedemptions) : null,
          expiresAt: expiresAt || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not create the code");
        return;
      }
      toast.success(`${data.coupon.code} created`);
      reset();
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggle(c: AdminCoupon) {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      toast.success(`${c.code} ${c.isActive ? "paused" : "activated"}`);
      router.refresh();
    } else {
      toast.error(data.message ?? "Could not update the code");
    }
  }

  async function remove(c: AdminCoupon) {
    if (!window.confirm(`Delete ${c.code}? Placed orders keep their receipt.`)) return;
    const res = await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      toast.success(`${c.code} deleted`);
      router.refresh();
    } else {
      toast.error(data.message ?? "Could not delete the code");
    }
  }

  return (
    <div className="mt-8">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="btn-gold px-5 py-2.5 text-xs">
          <Plus className="size-4" />
          New code
        </button>
      ) : (
        <form onSubmit={create} className="card p-6">
          <h2 className="font-display text-2xl font-semibold">Create a discount code</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <label className="block">
              <Label>Code</Label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="KOCHAAN10"
                className="field mt-2 font-bold tracking-[0.1em]"
              />
            </label>

            <label className="block">
              <Label>Type</Label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value === "amount" ? "amount" : "percent")}
                className="field mt-2"
              >
                <option value="percent">Percent off</option>
                <option value="amount">Amount off ($)</option>
              </select>
            </label>

            <label className="block">
              <Label>{kind === "percent" ? "Percent off" : "Amount off ($)"}</Label>
              <input
                required
                inputMode="decimal"
                value={value}
                onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ""))}
                className="field mt-2"
              />
            </label>

            <label className="block">
              <Label>Minimum subtotal ($)</Label>
              <input
                inputMode="decimal"
                value={minSubtotal}
                onChange={(e) => setMinSubtotal(e.target.value.replace(/[^\d.]/g, ""))}
                className="field mt-2"
              />
            </label>

            <label className="block">
              <Label>Max redemptions (blank = unlimited)</Label>
              <input
                inputMode="numeric"
                value={maxRedemptions}
                onChange={(e) => setMaxRedemptions(e.target.value.replace(/\D/g, ""))}
                className="field mt-2"
              />
            </label>

            <label className="block">
              <Label>Expires (optional)</Label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="field mt-2"
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="btn-gold px-6 py-2.5 text-xs">
              {busy ? "Creating…" : "Create code"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-outline px-6 py-2.5 text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {coupons.length === 0 && (
          <p className="card p-6 text-sm text-muted">No discount codes yet.</p>
        )}
        {coupons.map((c) => (
          <div
            key={c.id}
            className={`card flex flex-wrap items-center gap-x-5 gap-y-3 p-5 ${
              c.isActive ? "" : "opacity-70"
            }`}
          >
            <div className="min-w-40 flex-1">
              <p className="text-sm font-bold tracking-[0.08em]">
                {c.code}
                {!c.isActive && (
                  <span className="ml-2 rounded-full border border-line bg-sunken px-2 py-0.5 text-[10px] font-bold text-faint uppercase">
                    Paused
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {describe(c)}
                {c.minSubtotalCents > 0 ? ` · from ${formatPrice(c.minSubtotalCents)}` : ""}
                {c.expiresAt
                  ? ` · until ${new Date(c.expiresAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}`
                  : ""}
              </p>
            </div>

            <p className="text-xs text-muted">
              {c.timesUsed}
              {c.maxRedemptions ? ` / ${c.maxRedemptions}` : ""} used
              {c.orders ? ` · ${c.orders} orders` : ""}
            </p>

            <button
              type="button"
              onClick={() => void toggle(c)}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                c.isActive
                  ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300"
                  : "border-line bg-sunken text-muted"
              }`}
            >
              {c.isActive ? "Active" : "Paused"}
            </button>

            <button
              type="button"
              aria-label={`Delete ${c.code}`}
              onClick={() => void remove(c)}
              className="text-faint transition-colors hover:text-red-600 dark:hover:text-red-400"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
