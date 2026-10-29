"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Lock, Mail, User as UserIcon } from "lucide-react";

type Mode = "signin" | "register";

export default function AccountPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const callbackUrl = useRef("/");

  useEffect(() => {
    // Deep-link target, e.g. /account?callbackUrl=/admin set by requireStaff().
    const raw = new URLSearchParams(window.location.search).get("callbackUrl");
    // Only same-origin paths: reject absolute URLs, protocol-relative "//…"
    // and backslash tricks, so a crafted link can't bounce to another site.
    if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")) {
      callbackUrl.current = raw;
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.message ?? "Registration failed");
          return;
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        toast.error(
          mode === "signin" ? "Wrong email or password" : "Could not create account",
        );
        return;
      }

      toast.success(mode === "signin" ? "Welcome back." : "Welcome to the maison.");
      router.push(callbackUrl.current);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow text-center">The Inner Circle</p>
      <h1 className="font-display mt-5 text-4xl font-semibold text-center">
        {mode === "signin" ? "Sign in" : "Create account"}
      </h1>
      <div className="gold-rule mx-auto mt-6 w-24" />
      <p className="mt-5 text-center text-sm text-muted">
        Sync your case, wishlist and orders across devices.
      </p>

      <div className="mt-9 flex rounded-full border border-line p-1">
        {(["signin", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full py-2.5 text-xs font-bold transition-colors ${
              mode === m ? "bg-gold text-gold-fg" : "text-muted hover:text-ink"
            }`}
          >
            {m === "signin" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === "register" && (
          <label className="block">
            <span className="eyebrow">Name</span>
            <div className="field mt-2 flex items-center gap-3 !py-0">
              <UserIcon className="size-4 shrink-0 text-faint" />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ayesha Khan"
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-faint"
              />
            </div>
          </label>
        )}

        <label className="block">
          <span className="eyebrow">Email</span>
          <div className="field mt-2 flex items-center gap-3 !py-0">
            <Mail className="size-4 shrink-0 text-faint" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-faint"
            />
          </div>
        </label>

        <label className="block">
          <span className="eyebrow">Password</span>
          <div className="field mt-2 flex items-center gap-3 !py-0">
            <Lock className="size-4 shrink-0 text-faint" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "8+ characters" : "••••••••"}
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-faint"
            />
          </div>
        </label>

        <button type="submit" disabled={busy} className="btn-gold w-full">
          {busy ? "One moment…" : mode === "signin" ? "Sign In" : "Create My Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-faint">
        {mode === "signin" ? "No account yet?" : "Already a member?"}{" "}
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "register" : "signin")}
          className="font-bold text-gold hover:underline"
        >
          {mode === "signin" ? "Create one" : "Sign in instead"}
        </button>
      </p>
    </main>
  );
}
