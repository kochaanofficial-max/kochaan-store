import { formatPrice } from "@/lib/money";

interface ConfirmationData {
  orderNumber: string;
  email: string;
  shippingName: string;
  shippingLine1: string;
  shippingCity: string;
  shippingPostal: string;
  shippingCountry: string;
  carrier?: string | null;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  couponCode?: string | null;
  lines: { name: string; qty: number; unitPriceCents: number; engraving?: string | null }[];
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Renders the KOCHAAN order-confirmation email as a self-contained HTML string (dark, inline-styled). */
export function orderConfirmationHtml(d: ConfirmationData): string {
  const lineRow = (l: ConfirmationData["lines"][number]) => `
    <tr>
      <td style="padding:14px 0;border-bottom:1px solid rgba(255,255,255,.07)">
        <div style="color:#f3ede6;font-weight:600;font-size:14px">${esc(l.name)}</div>
        ${l.engraving ? `<div style="color:#ea6e30;font-size:12px;margin-top:3px">Engraved: “${esc(l.engraving)}”</div>` : ""}
        <div style="color:#8a8a8f;font-size:12px;margin-top:3px">Qty ${l.qty} · ${formatPrice(l.unitPriceCents)} each</div>
      </td>
      <td style="padding:14px 0;text-align:right;color:#f3ede6;font-weight:600;font-size:14px;vertical-align:top">
        ${formatPrice(l.unitPriceCents * l.qty)}
      </td>
    </tr>`;

  const sumRow = (label: string, value: string, opts?: { accent?: boolean; strong?: boolean }) => `
    <tr>
      <td style="padding:6px 0;color:${opts?.accent ? "#ea6e30" : "#8a8a8f"};font-size:13px${opts?.strong ? ";font-weight:700" : ""}">${label}</td>
      <td style="padding:6px 0;text-align:right;color:${opts?.accent ? "#ea6e30" : "#f3ede6"};font-size:13px${opts?.strong ? ";font-weight:700" : ""}">${value}</td>
    </tr>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0b;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0b;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:520px;background:#0d0d0f;border:1px solid rgba(255,255,255,.1);border-radius:16px" cellpadding="0" cellspacing="0">
        <tr><td style="padding:32px">
          <div style="font-size:22px;font-weight:800;letter-spacing:.12em;color:#f3ede6">KOCH<span style="color:#ea6e30">AAN</span></div>
          <div style="color:#6b6b70;font-size:12px;letter-spacing:.18em;margin-top:4px">SHOP SMART · LIVE BETTER</div>

          <h1 style="color:#f3ede6;font-size:19px;font-weight:700;margin:28px 0 4px">Thank you, ${esc(d.shippingName.split(" ")[0])}.</h1>
          <p style="color:#8a8a8f;font-size:14px;line-height:1.5;margin:0 0 6px">Your order is confirmed and reserved. We'll notify you the moment it leaves the atelier.</p>
          <p style="color:#ea6e30;font-size:13px;font-weight:600;margin:0 0 4px">Order ${esc(d.orderNumber)}</p>
          <p style="color:#6b6b70;font-size:12px;margin:0">A confirmation was sent to ${esc(d.email)}</p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px">
            ${d.lines.map(lineRow).join("")}
          </table>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px">
            ${sumRow("Subtotal", formatPrice(d.subtotalCents))}
            ${d.discountCents > 0 ? sumRow(`Discount${d.couponCode ? ` (${esc(d.couponCode)})` : ""}`, "−" + formatPrice(d.discountCents), { accent: true }) : ""}
            ${sumRow("Shipping", d.shippingCents > 0 ? formatPrice(d.shippingCents) : "Free")}
            ${sumRow("Tax", formatPrice(d.taxCents))}
            <tr><td style="padding-top:14px;border-top:1px solid rgba(255,255,255,.07)"></td><td style="padding-top:14px;border-top:1px solid rgba(255,255,255,.07)"></td></tr>
            ${sumRow("Total", formatPrice(d.totalCents), { strong: true })}
          </table>

          <div style="margin-top:26px;padding:16px;background:#141416;border-radius:12px">
            <div style="color:#6b6b70;font-size:11px;letter-spacing:.16em;margin-bottom:8px">SHIPPING TO</div>
            <div style="color:#f3ede6;font-size:13px;line-height:1.6">
              ${esc(d.shippingName)}<br>
              ${esc(d.shippingLine1)}<br>
              ${esc(d.shippingCity)} ${esc(d.shippingPostal)}<br>
              ${esc(d.shippingCountry)}
            </div>
            ${d.carrier ? `<div style="color:#8a8a8f;font-size:12px;margin-top:8px">${d.carrier === "express" ? "Express shipping" : "Standard shipping"}</div>` : ""}
          </div>

          <p style="color:#5a5a5f;font-size:11px;text-align:center;margin:26px 0 0">Questions? Reply to this email — a real person from the atelier will answer.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
