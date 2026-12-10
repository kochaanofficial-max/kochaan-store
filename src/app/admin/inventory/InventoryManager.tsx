"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatPrice } from "@/lib/money";

interface StockProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  stock: number;
  priceCents: number;
  isActive: boolean;
}

const LOW_STOCK = 5;

export function InventoryManager({ products }: { products: StockProduct[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulk, setBulk] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q),
    );
  }, [products, query]);

  const allShownSelected = shown.length > 0 && shown.every((p) => selected.has(p.id));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allShownSelected) {
        for (const p of shown) next.delete(p.id);
      } else {
        for (const p of shown) next.add(p.id);
      }
      return next;
    });
  }

  async function save(updates: { id: string; stock: number }[], label: string) {
    if (updates.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not update stock");
        return;
      }
      toast.success(label);
      setDrafts({});
      setSelected(new Set());
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function saveRow(product: StockProduct) {
    const raw = drafts[product.id];
    const value = raw === undefined ? product.stock : Number(raw);
    if (!Number.isInteger(value) || value < 0) {
      toast.error("Stock must be a whole number, 0 or more");
      return;
    }
    if (value === product.stock) {
      toast("Stock unchanged");
      return;
    }
    void save([{ id: product.id, stock: value }], `${product.name}: ${value} in stock`);
  }

  function applyBulk() {
    const value = Number(bulk);
    if (!Number.isInteger(value) || value < 0) {
      toast.error("Bulk stock must be a whole number, 0 or more");
      return;
    }
    if (selected.size === 0) {
      toast.error("Select at least one product first");
      return;
    }
    const updates = [...selected].map((id) => ({ id, stock: value }));
    void save(updates, `${updates.length} products set to ${value} in stock`);
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter shown products…"
          aria-label="Filter products"
          className="field min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={toggleAll}
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
        >
          {allShownSelected ? "Clear shown" : "Select shown"}
        </button>
        <div className="flex items-center gap-2">
          <input
            value={bulk}
            onChange={(e) => setBulk(e.target.value.replace(/\D/g, ""))}
            placeholder="Stock"
            inputMode="numeric"
            aria-label="Bulk stock value"
            className="field w-24 !px-2.5 !py-1.5"
          />
          <button
            type="button"
            disabled={busy}
            onClick={applyBulk}
            className="btn-gold rounded-full px-4 py-2 text-xs"
          >
            Set selected
          </button>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="card p-6 text-sm text-muted">No products match this view.</p>
      )}

      {shown.map((p) => {
        const value = drafts[p.id] ?? String(p.stock);
        const isOut = p.stock === 0;
        const isLow = p.stock > 0 && p.stock <= LOW_STOCK;

        return (
          <div key={p.id} className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
            <input
              type="checkbox"
              checked={selected.has(p.id)}
              onChange={() => toggle(p.id)}
              aria-label={`Select ${p.name}`}
              className="size-4 shrink-0"
            />

            <div className="min-w-48 flex-1">
              <p className="text-sm font-bold">
                {p.name}
                {!p.isActive && (
                  <span className="ml-2 rounded-full border border-line bg-sunken px-2 py-0.5 text-[10px] font-bold text-muted uppercase">
                    Hidden
                  </span>
                )}
                {isOut && (
                  <span className="ml-2 rounded-full border border-red-600/40 bg-red-600/10 px-2 py-0.5 text-[10px] font-bold text-red-700 uppercase dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-300">
                    Sold out
                  </span>
                )}
                {isLow && (
                  <span className="ml-2 rounded-full border border-gold/50 bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold uppercase">
                    Low
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {p.category} · {formatPrice(p.priceCents)} ·{" "}
                {formatPrice(p.stock * p.priceCents)} at retail
              </p>
            </div>

            <label className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider text-faint uppercase">
                Stock
              </span>
              <input
                value={value}
                onChange={(e) =>
                  setDrafts((prev) => ({
                    ...prev,
                    [p.id]: e.target.value.replace(/\D/g, ""),
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveRow(p);
                }}
                inputMode="numeric"
                aria-label={`Stock for ${p.name}`}
                className={`field w-20 !px-2.5 !py-1.5 ${
                  isOut
                    ? "!border-red-600 text-red-700 dark:!border-red-400 dark:text-red-300"
                    : ""
                }`}
              />
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={() => saveRow(p)}
              className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
            >
              Save
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void save([{ id: p.id, stock: p.stock + 10 }], `${p.name}: restocked +10`)
              }
              className="rounded-full border border-gold/50 bg-gold-soft px-4 py-1.5 text-xs font-bold text-gold transition-colors hover:border-gold"
            >
              +10
            </button>
          </div>
        );
      })}
    </div>
  );
}
