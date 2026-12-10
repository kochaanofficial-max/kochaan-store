export function formatPrice(cents: number): string {
  // Whole-dollar prices stay clean ($289); anything with cents shows both
  // digits ($642.60, never $642.6) so the amount shown equals the amount paid.
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 15000; // $150
export const SHIPPING_FLAT_CENTS = 1200; // $12
export const EXPRESS_SURCHARGE_CENTS = 2500; // +$25
export const TAX_RATE = 0.08;

export type Carrier = "standard" | "express";

/**
 * Single source of truth for shipping. The checkout summary and
 * /api/checkout both call this, so the price a customer sees is always the
 * price they are charged.
 *
 * Standard: complimentary over the threshold, otherwise the flat rate.
 * Express: always flat rate + surcharge (never free — it is a paid upgrade).
 */
export function shippingCentsFor(amountAfterDiscount: number, carrier: Carrier): number {
  if (carrier === "express") return SHIPPING_FLAT_CENTS + EXPRESS_SURCHARGE_CENTS;
  return amountAfterDiscount >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
}

export interface CartLine {
  productId: string;
  qty: number;
  engraving?: string;
}

export function subtotalOf(lines: CartLine[], unitPrice: (id: string) => number) {
  return lines.reduce((sum, l) => sum + unitPrice(l.productId) * l.qty, 0);
}
