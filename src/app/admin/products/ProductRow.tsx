"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { formatPrice } from "@/lib/money";
import { ProductImage } from "@/components/ProductCard";

interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  imageKey: string | null;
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
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <ProductImage
          imageKey={product.imageKey}
          alt={product.name}
          sizes="72px"
          className="size-16 shrink-0 rounded-[3px] border border-line"
        />

        <div className="min-w-48 flex-1">
          <p className="text-sm font-bold">
            {product.name}
            {!product.isActive && (
              <span className="ml-2 rounded-full border border-red-600/40 bg-red-600/10 px-2 py-0.5 text-[10px] font-bold text-red-700 uppercase dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-300">
                Hidden
              </span>
            )}
            {product.isFeatured && (
              <span className="ml-2 rounded-full border border-gold/50 bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold uppercase">
                Featured
              </span>
            )}
            {product.isBestSeller && (
              <span className="ml-2 rounded-full border border-gold/50 bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold uppercase">
                Best seller
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {product.category} · {product.sold} sold · {product.reviews} reviews
          </p>
        </div>

        <label className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-wider text-faint uppercase">Price $</span>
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
            aria-label={`Price for ${product.name}`}
            className="field w-24 !px-2.5 !py-1.5"
          />
        </label>

        <label className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-wider text-faint uppercase">Stock</span>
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
            aria-label={`Stock for ${product.name}`}
            className={`field w-20 !px-2.5 !py-1.5 ${
              product.stock === 0
                ? "!border-red-600 text-red-700 dark:!border-red-400 dark:text-red-300"
                : ""
            }`}
          />
        </label>

        <button
          type="button"
          disabled={busy}
          onClick={() => void save({ isActive: !product.isActive }, "visibility")}
          className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
            product.isActive
              ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300"
              : "border-line bg-sunken text-muted"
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
              ? "border-gold/50 bg-gold-soft text-gold"
              : "border-line bg-sunken text-muted"
          }`}
        >
          {product.isFeatured ? "Featured ✓" : "Feature"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void save({ isBestSeller: !product.isBestSeller }, "best-seller")}
          className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
            product.isBestSeller
              ? "border-gold/50 bg-gold-soft text-gold"
              : "border-line bg-sunken text-muted"
          }`}
        >
          {product.isBestSeller ? "Best ✓" : "Best"}
        </button>

        <Link
          href={`/admin/products/${product.id}`}
          className="flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
        >
          <Pencil className="size-3.5" />
          Edit
        </Link>

        <span className="text-xs font-bold">{formatPrice(product.priceCents)}</span>
      </div>
    </div>
  );
}
