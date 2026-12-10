import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { getResend, fromAddress } from "@/lib/email/client";
import { originFromRequest } from "@/lib/origin";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const HOUR = 60 * 60 * 1000;

/**
 * Requests a password-reset link.
 *
 * Always answers `{ ok: true }`: whether the address exists must not be
 * observable, otherwise the form becomes an account-enumeration oracle.
 * A real mail is only produced for an existing account with a password.
 */
export async function POST(req: Request) {
  if (!rateLimit(`forgot:${clientKey(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: true });
  }

  let email = "";
  try {
    const body = (await req.json()) as { email?: string };
    email = (body.email ?? "").trim().toLowerCase();
  } catch {
    return NextResponse.json({ ok: true });
  }
  if (!email) return NextResponse.json({ ok: true });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user?.passwordHash) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");

      await prisma.passwordReset.create({
        data: { email, tokenHash, expiresAt: new Date(Date.now() + HOUR) },
      });

      const link = `${originFromRequest(req)}/account/reset?token=${token}`;
      const resend = getResend();

      if (!resend) {
        console.log(`[email:dev] password reset for ${email}: ${link}`);
      } else {
        const { error } = await resend.emails.send({
          from: fromAddress(),
          to: [email],
          subject: "Reset your KOCHAAN password",
          html: resetHtml(link),
        });
        if (error) console.error("[email] password reset failed:", error);
      }
    }
  } catch (err) {
    // A missing table or database hiccup must not leak through the form.
    console.error("[auth] forgot-password error:", err);
  }

  return NextResponse.json({ ok: true });
}

function resetHtml(link: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0a0a0b;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0b;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:520px;background:#0d0d0f;border:1px solid rgba(255,255,255,.1);border-radius:16px" cellpadding="0" cellspacing="0">
        <tr><td style="padding:32px">
          <div style="font-size:20px;font-weight:800;letter-spacing:.12em;color:#f3ede6">KOCH<span style="color:#d9b45c">AAN</span></div>
          <h1 style="color:#f3ede6;font-size:19px;font-weight:700;margin:26px 0 8px">Reset your password</h1>
          <p style="color:#8a8a8f;font-size:14px;line-height:1.6;margin:0 0 22px">
            Use the button below to choose a new password. The link works once and expires in one hour.
          </p>
          <a href="${link}" style="display:inline-block;background:#d9b45c;color:#14100a;text-decoration:none;font-weight:700;font-size:14px;padding:13px 22px;border-radius:999px">
            Choose a new password
          </a>
          <p style="color:#6b6b70;font-size:12px;line-height:1.6;margin:24px 0 0">
            If you did not ask for this, you can ignore the message — your password stays the same.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
