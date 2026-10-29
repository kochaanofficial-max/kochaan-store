"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addToCart } from "@/lib/cart";

/** Adds every product in a curated set to the bag, then opens it. */
export function AddSetButton({
  productIds,
  disabled = false,
}: {
  productIds: string[];
  disabled?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function add() {
    if (busy || productIds.length === 0) return;
    setBusy(true);
    try {
      const results = await Promise.all(productIds.map((id) => addToCart(id)));
      const failed = results.filter((r) => r?.ok === false);
      if (failed.length > 0) {
        toast.error("Could not add the full set — please try again.");
      } else {
        toast.success("Set added to your bag");
        router.push("/cart");
        return;
      }
    } catch {
      toast.error("Could not add the full set — please try again.");
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={add}
      disabled={busy || disabled}
      className="btn-gold mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? "Adding…" : "Add set to bag"}
    </button>
  );
}
