"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageCheck } from "lucide-react";

export function CheckConfirmation() {
  const params = useSearchParams();
  const orderNumber = params.get("order") ?? "";
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (cleared) return;
    void fetch("/api/cart", { method: "DELETE" }).then(() => setCleared(true));
  }, [cleared]);

  return (
    <>
      <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-gold/40 bg-gold-soft">
        <PackageCheck className="size-8 text-gold" />
      </div>
      <h1 className="font-display mt-8 text-4xl font-semibold md:text-5xl">Order confirmed.</h1>
      {orderNumber ? (
        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-muted">
          Order <span className="font-bold text-gold">{orderNumber}</span> is being prepared in
          the atelier. Hand-engraving and wax-sealing take 1–2 business days — a confirmation with
          tracking will reach your inbox shortly.
        </p>
      ) : (
        <p className="mx-auto mt-6 max-w-md text-sm text-muted">
          Your order is being prepared in the atelier.
        </p>
      )}
      <div className="mt-10 flex items-center justify-center gap-4">
        <Link
          href="/orders"
          className="btn-gold"
        >
          Track My Order
        </Link>
        <Link
          href="/shop"
          className="btn-outline"
        >
          Continue Shopping
        </Link>
      </div>
    </>
  );
}
