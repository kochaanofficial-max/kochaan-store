"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { Product } from "@prisma/client";
import { formatPrice, FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_FLAT_CENTS, TAX_RATE } from "@/lib/money";
import { fetchCart } from "@/lib/cart";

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
    // simplest approach: rebuild cart without the line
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

  const subtotal =
    (lines ?? []).reduce((s, l) => s + l.product.priceCents * l.qty, 0) ?? 0;
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shipping = lines && subtotal > 0 ? (freeShipping ? 0 : SHIPPING_FLAT_CENTS) : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal - 0 + shipping + tax;

  if (lines === null) {
    return <main className="mx-auto max-w-5xl px-5 py-24 text-white/50">Opening your case…</main>;
  }

  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold">Your case is empty</h1>
        <p className="mt-3 text-sm text-white/45">Nothing has been chosen yet.</p>
        <Link
          href="/shop"
          className="sheen mt-8 inline-block rounded-full bg-primary px-8 py-3.5 text-sm font-bold text-primary-foreground"
        >
          Browse the Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">Your Case</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-4">
          {lines.map((l) => (
            <li
              key={l.productId + (l.engraving ?? "")}
              className="flex items-center gap-5 rounded-2xl border border-white/10 bg-[#0d0d0f] p-5"
            >
              <div
                className="flex h-20 w-14 shrink-0 items-end justify-center rounded-md border border-white/10"
                style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
              >
                <div className="mb-1.5 h-9 w-4 rounded-b-sm" style={{ background: "#d96a2a" }} />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${l.product.slug}`} className="text-sm font-bold hover:text-primary">
                  {l.product.name}
                </Link>
                <p className="text-xs text-white/35">
                  {l.product.sizeMl} ml · {l.product.concentration}
                  {l.engraving && <span className="text-primary"> · “{l.engraving}”</span>}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    aria-label="Decrease quantity"
                    onClick={() => update(l.productId, l.qty - 1)}
                    className="rounded-full border border-white/15 p-1 text-white/60 hover:border-primary hover:text-primary"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                  <button
                    aria-label="Increase quantity"
                    onClick={() => update(l.productId, l.qty + 1)}
                    className="rounded-full border border-white/15 p-1 text-white/60 hover:border-primary hover:text-primary"
                  >
                    <Plus className="size-3" />
                  </button>
                  <button
                    aria-label="Remove item"
                    onClick={() => remove(l.productId)}
                    className="ml-2 text-white/30 hover:text-red-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm font-bold whitespace-nowrap text-white/85">
                {formatPrice(l.product.priceCents * l.qty)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-white/10 bg-[#0d0d0f] p-7 lg:sticky lg:top-32">
          <h2 className="font-display text-xl font-semibold">Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/50">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Shipping</dt>
              <dd className="tabular-nums">
                {freeShipping ? <span className="text-primary">Complimentary</span> : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Estimated tax</dt>
              <dd className="tabular-nums">{formatPrice(tax)}</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-white/10 pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums text-primary">{formatPrice(total)}</dd>
            </div>
          </dl>
          {!freeShipping && (
            <p className="mt-4 text-xs text-white/40">
              Add {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS - subtotal)} more for complimentary
              shipping.
            </p>
          )}
          <Link
            href="/checkout"
            className="sheen mt-6 block rounded-full bg-primary py-4 text-center text-sm font-bold text-primary-foreground"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </main>
  );
}
