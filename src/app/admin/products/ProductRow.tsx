"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatPrice } from "@/lib/money";

interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  reviews: number;
  sold: number;
}

async function patch(id: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/admin/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export function ProductRow({ product }: { product: AdminProduct }) {
  const router = useRouter();
  const [stock, setStock] = useState(String(product.stock));
  const [price, setPrice] = useState((product.priceCents / 100).toFixed(0));
  const [busy, setBusy] = useState(false);

  async function save(fields: Record<string, unknown>, label: string) {
    setBusy(true);
    const data = await patch(product.id, fields);
    setBusy(false);
    if (data.ok) {
      toast.success(`${product.name}: ${label} updated`);
      router.refresh();
    } else {
      toast.error(data.message ?? "Update failed");
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {/* name + meta */}
        <div className="min-w-48 flex-1">
          <p className="text-sm font-bold">
            {product.name}
            {!product.isActive && (
              <span className="ml-2 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-300 uppercase">
                Hidden
              </span>
            )}
            {product.isFeatured && (
              <span className="ml-2 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary uppercase">
                Featured
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-white/40">
            {product.category} · {product.sold} sold · {product.reviews} reviews
          </p>
        </div>

        {/* price */}
        <label className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Price $</span>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            onBlur={() => {
              const cents = Number(price) * 100;
              if (cents !== product.priceCents && cents > 0) {
                void save({ priceCents: cents }, "price");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            inputMode="numeric"
            className="w-20 rounded-lg border border-white/12 bg-white/4 px-2.5 py-1.5 text-sm outline-none focus:border-primary/50"
          />
        </label>

        {/* stock */}
        <label className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Stock</span>
          <input
            value={stock}
            onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
            onBlur={() => {
              const n = Number(stock);
              if (n !== product.stock && !Number.isNaN(n) && n >= 0) {
                void save({ stock: n }, "stock");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            inputMode="numeric"
            className={`w-16 rounded-lg border bg-white/4 px-2.5 py-1.5 text-sm outline-none focus:border-primary/50 ${
              product.stock === 0 ? "border-red-500/60 text-red-300" : "border-white/12"
            }`}
          />
        </label>

        {/* toggles */}
        <button
          type="button"
          disabled={busy}
          onClick={() => void save({ isActive: !product.isActive }, "visibility")}
          className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
            product.isActive
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-white/20 bg-white/5 text-white/50"
          }`}
        >
          {product.isActive ? "Live" : "Hidden"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void save({ isFeatured: !product.isFeatured }, "featured")}
          className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
            product.isFeatured
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-white/20 bg-white/5 text-white/50"
          }`}
        >
          {product.isFeatured ? "Featured ✓" : "Feature"}
        </button>

        <span className="text-xs font-bold text-white/60">{formatPrice(product.priceCents)}</span>
      </div>
    </div>
  );
}
