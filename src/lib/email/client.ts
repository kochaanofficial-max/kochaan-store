import { Resend } from "resend";

let resend: Resend | null = null;

/**
 * Returns the Resend client, or null when no real key is configured.
 * Mirrors getStripe(): local dev without a key => emails are logged, never sent.
 */
export function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY ?? "";
  if (!key || key.includes("placeholder")) return null;
  if (!resend) resend = new Resend(key);
  return resend;
}

/** Sender address. Resend requires a verified domain; onboarding@resend.dev is the sandbox-verified default. */
export function fromAddress(): string {
  return process.env.EMAIL_FROM ?? "KOCHAAN <onboarding@resend.dev>";
}
