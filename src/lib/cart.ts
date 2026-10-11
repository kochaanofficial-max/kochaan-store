export async function addToCart(productId: string, qty = 1) {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, qty }),
  });
  return res.json();
}

export async function fetchCart() {
  const res = await fetch("/api/cart");
  return res.json();
}

export async function clearCart() {
  const res = await fetch("/api/cart", { method: "DELETE" });
  return res.json();
}
