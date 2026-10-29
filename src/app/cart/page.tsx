"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { Product } from "@prisma/client";
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD_CENTS,
  shippingCentsFor,
  TAX_RATE,
} from "@/lib/money";
import { fetchCart } from "@/lib/cart";
import { ProductImage } from "@/components/ProductCard";

interface Line {
  productId: string;
  qty: number;
  engraving?: string;
  product: Product;
}

export default function CartPage() {
  const [lines, setLines] = useState<Line[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const data = await fetchCart();
      if (alive) setLines(data.lines);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const reload = useCallback(async () => {
    const data = await fetchCart();
    setLines(data.lines);
  }, []);

  async function update(productId: string, qty: number) {
    if (qty <= 0) return remove(productId);
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty, mode: "set" }),
    });
    void reload();
  }

  async function remove(productId: string) {
    const updated = (lines ?? []).filter((l) => l.productId !== productId);
    await fetch("/api/cart", { method: "DELETE" });
    await Promise.all(
      updated.map((l) =>
        fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: l.productId, qty: l.qty, mode: "set" }),
        }),
      ),
    );
    toast.success("Removed");
    void reload();
  }

  const subtotal = (lines ?? []).reduce((s, l) => s + l.product.priceCents * l.qty, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shipping = lines && subtotal > 0 ? shippingCentsFor(subtotal, "standard") : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;

  if (lines === null) {
    return <main className="mx-auto max-w-5xl px-5 py-24 text-muted">Opening your case…</main>;
  }

  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-24 text-center">
        <p className="eyebrow">Your case</p>
        <h1 className="font-display mt-5 text-4xl font-semibold">Nothing chosen yet</h1>
        <p className="mt-3 text-sm text-muted">
          Browse the collection and add a composition to begin.
        </p>
        <Link href="/shop" className="btn-gold mt-8">
          Browse the Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <p className="eyebrow">Your case</p>
      <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">Shopping Bag</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-4">
          {lines.map((l) => (
            <li
              key={l.productId + (l.engraving ?? "")}
              className="card flex items-center gap-5 p-5"
            >
              <ProductImage
                imageKey={l.product.imageKey}
                alt={l.product.name}
                sizes="96px"
                className="h-24 w-20 shrink-0 rounded-[3px] border border-line"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product/${l.product.slug}`}
                  className="text-sm font-bold hover:text-gold"
                >
                  {l.product.name}
                </Link>
                <p className="text-xs text-faint">
                  {l.product.sizeMl} ml · {l.product.concentration}
                  {l.engraving && <span className="text-gold"> · “{l.engraving}”</span>}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => update(l.productId, l.qty - 1)}
                    className="flex size-7 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums">{l.qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => update(l.productId, l.qty + 1)}
                    className="flex size-7 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold"
                  >
                    <Plus className="size-3" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => remove(l.productId)}
                    className="ml-2 text-faint transition-colors hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm font-bold whitespace-nowrap tabular-nums">
                {formatPrice(l.product.priceCents * l.qty)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="card h-fit p-7 lg:sticky lg:top-40">
          <h2 className="font-display text-xl font-semibold">Summary</h2>
          <div className="gold-rule my-4 w-full" />
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd className="tabular-nums">
                {freeShipping ? (
                  <span className="text-gold">Complimentary</span>
                ) : (
                  formatPrice(shipping)
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Estimated tax</dt>
              <dd className="tabular-nums">{formatPrice(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums text-gold">{formatPrice(total)}</dd>
            </div>
          </dl>
          {!freeShipping && (
            <p className="mt-4 text-xs text-muted">
              Add {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS - subtotal)} more for complimentary
              shipping.
            </p>
          )}
          <Link href="/checkout" className="btn-gold mt-6 w-full">
            Proceed to Checkout
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-xs font-semibold text-muted hover:text-gold"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
