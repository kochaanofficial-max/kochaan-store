"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

interface AdminReview {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  verified: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

export function ReviewModeration({ review }: { review: AdminReview }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !review.verified }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        toast.success(review.verified ? "Verification removed" : "Review verified");
        router.refresh();
      } else {
        toast.error(data.message ?? "Could not update the review");
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete this review from ${review.author}?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        toast.success("Review deleted");
        router.refresh();
      } else {
        toast.error(data.message ?? "Could not delete the review");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-gold">{"★".repeat(review.rating)}</p>
          {review.title && <p className="mt-2 text-sm font-bold">{review.title}</p>}
          <p className="mt-1.5 text-sm leading-7 text-muted">{review.body}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-faint">
            — {review.author} ·{" "}
            <Link
              href={`/product/${review.product.slug}`}
              className="font-semibold text-muted hover:text-gold"
            >
              {review.product.name}
            </Link>{" "}
            ·{" "}
            {new Date(review.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            {review.verified && (
              <span className="rounded-full border border-gold/50 px-2 py-0.5 text-[10px] font-bold text-gold">
                ✓ Verified
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggle()}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              review.verified
                ? "border-gold/50 bg-gold-soft text-gold"
                : "border-line bg-sunken text-muted hover:border-gold hover:text-gold"
            }`}
          >
            {review.verified ? "Verified ✓" : "Verify"}
          </button>
          <button
            type="button"
            disabled={busy}
            aria-label="Delete review"
            onClick={() => void remove()}
            className="text-faint transition-colors hover:text-red-600 dark:hover:text-red-400"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
