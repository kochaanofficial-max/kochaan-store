"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@prisma/client";
import { addToCart } from "@/lib/cart";

export function AddToCart({
  product,
  soldOut,
}: {
  product: Pick<Product, "id" | "name" | "priceCents">;
  soldOut: boolean;
}) {
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={soldOut || busy}
      onClick={async () => {
        setBusy(true);
        const res = await addToCart(product.id, 1);
        setBusy(false);
        if (res.ok) toast.success(`${product.name} · added to your case`);
        else toast.error(res.message ?? "Could not add to cart");
      }}
      className="btn-gold flex-1"
    >
      <ShoppingCart className="size-4" />
      {soldOut ? "Sold out" : busy ? "Adding…" : "Add to Case"}
    </button>
  );
}
