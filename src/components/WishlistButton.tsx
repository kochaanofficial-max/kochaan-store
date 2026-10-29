"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/lib/wishlist";

export function WishlistButton({
  productId,
  initialSaved,
  signedIn,
  className = "",
}: {
  productId: string;
  initialSaved: boolean;
  signedIn: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function onClick() {
    if (!signedIn) {
      toast.info("Sign in to save items to your wishlist");
      router.push("/account");
      return;
    }
    const prev = saved;
    setSaved(!prev); // optimistic
    setBusy(true);
    const res = await toggleWishlist(productId);
    setBusy(false);
    if (res.ok) {
      setSaved(res.saved);
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
    } else {
      setSaved(prev); // roll back
      toast.error(res.message ?? "Could not update wishlist");
    }
  }

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      disabled={busy}
      onClick={onClick}
      className={`flex size-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold ${className}`}
    >
      <Heart className={`size-5 ${saved ? "fill-gold text-gold" : ""}`} />
    </button>
  );
}
