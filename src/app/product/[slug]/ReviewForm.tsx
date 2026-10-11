"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";

export function ReviewForm({
  productId,
  productName,
  signedIn,
  alreadyReviewed,
  verifiedBuyer,
}: {
  productId: string;
  productName: string;
  signedIn: boolean;
  alreadyReviewed: boolean;
  verifiedBuyer: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-6 text-sm text-white/55">
        <a href="/account" className="font-bold text-primary hover:underline">
          Sign in
        </a>{" "}
        to share your experience with {productName}.
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, title, body }),
    });
    setBusy(false);
    const data = await res.json();
    if (res.ok && data.ok) {
      toast.success(alreadyReviewed ? "Review updated" : "Thank you for your review");
      setBody("");
      setTitle("");
      router.refresh();
    } else {
      toast.error(data.message ?? "Could not save review");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-white/10 bg-[#0d0d0f] p-6"
    >
      <p className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">
        {alreadyReviewed ? "Update your review" : "Write a review"}
      </p>

      <div className="mt-4 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(n)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={`size-6 ${
                n <= (hover || rating) ? "fill-gold text-gold" : "text-white/25"
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-xs text-white/45">{rating} / 5</span>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (optional)"
        className="mt-4 w-full rounded-xl border border-white/12 bg-[#0a0a0b] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        minLength={10}
        rows={4}
        placeholder="How does it wear? Longevity, sillage, the occasions it suits…"
        className="mt-3 w-full rounded-xl border border-white/12 bg-[#0a0a0b] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-primary/60 focus:outline-none"
      />

      {verifiedBuyer && (
        <p className="mt-3 text-xs font-bold text-primary">
          ✓ Verified purchase — your review will be badged
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-50"
      >
        {busy ? "Saving…" : alreadyReviewed ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
