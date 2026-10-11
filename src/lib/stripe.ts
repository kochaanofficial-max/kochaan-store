import Stripe from "stripe";

let stripe: Stripe | null = null;

/**
 * Returns the Stripe client, or null when no real key is configured
 * (local dev without Stripe => a mock payment route simulates the webhook).
 */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (!key || key.includes("placeholder")) return null;
  if (!stripe) stripe = new Stripe(key);
  return stripe;
}
