export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 15000; // $150
export const SHIPPING_FLAT_CENTS = 1200; // $12
export const EXPRESS_SURCHARGE_CENTS = 2500; // +$25
export const TAX_RATE = 0.08;

export interface CartLine {
  productId: string;
  qty: number;
  engraving?: string;
}

export function subtotalOf(lines: CartLine[], unitPrice: (id: string) => number) {
  return lines.reduce((sum, l) => sum + unitPrice(l.productId) * l.qty, 0);
}
