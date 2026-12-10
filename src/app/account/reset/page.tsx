"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";

export default function ResetPasswordPage() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token");
    setToken(t ?? "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      toast.error("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? "Could not reset the password.");
        return;
      }
      setDone(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow text-center">The Inner Circle</p>
      <h1 className="display-lg mt-6 text-center">New password.</h1>
      <div className="gold-rule mx-auto mt-6 w-24" />

      {done ? (
        <>
          <p className="mt-8 text-center text-sm text-muted">
            Your password is changed. You can sign in with it now.
          </p>
          <Link href="/account" className="btn-gold mt-8 w-full">
            Go to sign in
          </Link>
        </>
      ) : token === "" ? (
        <>
          <p className="mt-8 text-center text-sm text-muted">
            This link has no token. Open the link from the email again, or ask for a
            new one from the sign-in page.
          </p>
          <Link href="/account" className="btn-outline mt-8 w-full">
            Back to sign in
          </Link>
        </>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="eyebrow">New password</span>
            <div className="field mt-2 flex items-center gap-3 !py-0">
              <Lock className="size-4 shrink-0 text-faint" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8+ characters"
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-faint"
              />
            </div>
          </label>

          <label className="block">
            <span className="eyebrow">Repeat password</span>
            <div className="field mt-2 flex items-center gap-3 !py-0">
              <Lock className="size-4 shrink-0 text-faint" />
              <input
                type="password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="8+ characters"
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-faint"
              />
            </div>
          </label>

          <button type="submit" disabled={busy} className="btn-gold w-full">
            {busy ? "Saving…" : "Save password"}
          </button>
        </form>
      )}
    </main>
  );
}
