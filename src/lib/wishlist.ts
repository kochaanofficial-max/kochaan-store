/** Toggles a product in the signed-in user's wishlist. Returns the new saved state. */
export async function toggleWishlist(productId: string) {
  const res = await fetch("/api/wishlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });
  const data = await res.json();
  return { ok: res.ok && data.ok, saved: Boolean(data.saved), message: data.message as string | undefined };
}
