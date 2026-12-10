/**
 * Any cart mutation dispatches `kch:cart` on window; the navbar badge listens
 * for it, so the count is right without a page reload.
 */
function announce() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("kch:cart"));
}

export async function addToCart(productId: string, qty = 1, engraving?: string) {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, qty, engraving }),
  });
  announce();
  return res.json();
}

export async function fetchCart() {
  const res = await fetch("/api/cart");
  return res.json();
}

export async function clearCart() {
  const res = await fetch("/api/cart", { method: "DELETE" });
  announce();
  return res.json();
}

export async function setCartQty(productId: string, qty: number) {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, qty, mode: "set" }),
  });
  announce();
  return res.json();
}
