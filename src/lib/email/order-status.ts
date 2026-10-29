import { formatPrice } from "@/lib/money";
import type { OrderStatus } from "@prisma/client";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Headline + one-line copy per status the backoffice can move an order to. */
const COPY: Record<OrderStatus, { title: string; line: string }> = {
  PENDING: { title: "Order received.", line: "We are holding your pieces while payment completes." },
  PAID: { title: "Payment confirmed.", line: "Your order is confirmed and reserved." },
  PREPARING: { title: "In the atelier.", line: "Your pieces are being filled, numbered and wax-sealed." },
  SHIPPED: { title: "On its way.", line: "Your order has left the atelier — the courier has it now." },
  DELIVERED: { title: "Delivered.", line: "Your order has arrived. We hope it becomes a favourite." },
  CANCELLED: { title: "Order cancelled.", line: "This order has been cancelled. Nothing was charged." },
  REFUNDED: { title: "Refund issued.", line: "Your refund has been processed to the original payment method." },
};

export interface StatusEmailData {
  orderNumber: string;
  email: string;
  shippingName: string;
  status: OrderStatus;
  totalCents: number;
  lines: { name: string; qty: number }[];
}

/**
 * KOCHAAN status-update email — same dark shell as the confirmation, but the
 * headline follows the order's new status. Rendered as a self-contained HTML
 * string so it can be handed straight to Resend.
 */
export function orderStatusHtml(d: StatusEmailData): string {
  const copy = COPY[d.status] ?? COPY.PENDING;
  const first = d.shippingName.split(" ")[0] || d.shippingName;

  const items = d.lines
    .map(
      (l) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07);color:#f3ede6;font-size:13px">
            ${l.qty} × ${esc(l.name)}
          </td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0b;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0b;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:520px;background:#0d0d0f;border:1px solid rgba(255,255,255,.1);border-radius:16px" cellpadding="0" cellspacing="0">
        <tr><td style="padding:32px">
          <div style="font-size:22px;font-weight:800;letter-spacing:.12em;color:#f3ede6">KOCH<span style="color:#d9b45c">AAN</span></div>
          <div style="color:#6b6b70;font-size:12px;letter-spacing:.18em;margin-top:4px">SHOP SMART · LIVE BETTER</div>

          <div style="margin-top:26px;display:inline-block;padding:5px 12px;border:1px solid rgba(217,180,92,.4);border-radius:999px;color:#d9b45c;font-size:11px;letter-spacing:.16em">${esc(d.status)}</div>

          <h1 style="color:#f3ede6;font-size:19px;font-weight:700;margin:16px 0 6px">${esc(copy.title)}</h1>
          <p style="color:#8a8a8f;font-size:14px;line-height:1.6;margin:0">${esc(copy.line)}</p>

          <p style="color:#d9b45c;font-size:13px;font-weight:600;margin:18px 0 0">Order ${esc(d.orderNumber)}</p>
          <p style="color:#6b6b70;font-size:12px;margin:4px 0 0">Sent to ${esc(d.email)}</p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px">${items}</table>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
            <tr>
              <td style="padding-top:12px;border-top:1px solid rgba(255,255,255,.07);color:#8a8a8f;font-size:13px">Order total</td>
              <td style="padding-top:12px;border-top:1px solid rgba(255,255,255,.07);text-align:right;color:#f3ede6;font-size:14px;font-weight:700">${formatPrice(d.totalCents)}</td>
            </tr>
          </table>

          <p style="color:#5a5a5f;font-size:11px;text-align:center;margin:26px 0 0">Questions? Reply to this email — a real person from the atelier will answer.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
