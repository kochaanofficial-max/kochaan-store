"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@prisma/client";
import { addToCart } from "@/lib/cart";

export function AddToCart({
  product,
  stock,
  soldOut,
}: {
  product: Pick<Product, "id" | "name" | "priceCents">;
  stock: number;
  soldOut: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const max = Math.max(1, stock);
  const [qty, setQty] = useState(1);

  return (
    <div className="flex flex-1 items-center gap-3">
      <div className="flex shrink-0 items-center rounded-[3px] border border-line">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={qty <= 1 || soldOut || busy}
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="flex size-10 items-center justify-center text-muted transition-colors hover:text-gold disabled:opacity-40"
        >
          <Minus className="size-3.5" />
        </button>
        <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={qty >= max || soldOut || busy}
          onClick={() => setQty((q) => Math.min(max, q + 1))}
          className="flex size-10 items-center justify-center text-muted transition-colors hover:text-gold disabled:opacity-40"
        >
          <Plus className="size-3.5" />
        </button>
      </div>

      <button
        type="button"
        disabled={soldOut || busy}
        onClick={async () => {
          setBusy(true);
          const res = await addToCart(product.id, qty);
          setBusy(false);
          if (res.ok) {
            toast.success(
              `${product.name} · ${qty} added to your case`,
            );
          } else {
            toast.error(res.message ?? "Could not add to cart");
          }
        }}
        className="btn-gold flex-1"
      >
        <ShoppingCart className="size-4" />
        {soldOut ? "Sold out" : busy ? "Adding…" : "Add to Case"}
      </button>
    </div>
  );
}
