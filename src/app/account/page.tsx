"use client";

import { useState } from "react";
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
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <p className="text-center text-[10px] font-bold tracking-[0.4em] text-primary uppercase">
        The Inner Circle
      </p>
      <h1 className="font-display mt-4 text-center text-4xl font-semibold">
        {mode === "signin" ? "Sign in" : "Create account"}
      </h1>
      <p className="mt-3 text-center text-sm text-white/45">
        Sync your case, wishlist and orders across devices.
      </p>

      {/* mode switch */}
      <div className="mt-8 flex rounded-full border border-white/12 p-1">
        {(["signin", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full py-2.5 text-xs font-bold transition-colors ${
              mode === m ? "bg-primary text-primary-foreground" : "text-white/50 hover:text-white"
            }`}
          >
            {m === "signin" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === "register" && (
          <label className="block">
            <span className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">
              Name
            </span>
            <div className="mt-2 flex items-center rounded-lg border border-white/12 bg-white/4 focus-within:border-primary/50">
              <UserIcon className="ml-3.5 size-4 text-white/30" />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ayesha Khan"
                className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-white/25"
              />
            </div>
          </label>
        )}

        <label className="block">
          <span className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">
            Email
          </span>
          <div className="mt-2 flex items-center rounded-lg border border-white/12 bg-white/4 focus-within:border-primary/50">
            <Mail className="ml-3.5 size-4 text-white/30" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-white/25"
            />
          </div>
        </label>

        <label className="block">
          <span className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">
            Password
          </span>
          <div className="mt-2 flex items-center rounded-lg border border-white/12 bg-white/4 focus-within:border-primary/50">
            <Lock className="ml-3.5 size-4 text-white/30" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "8+ characters" : "••••••••"}
              className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-white/25"
            />
          </div>
        </label>

        <button
          type="submit"
          disabled={busy}
          className="sheen w-full rounded-full bg-primary py-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
        >
          {busy
            ? "One moment…"
            : mode === "signin"
              ? "Sign In"
              : "Create My Account"}
        </button>
      </form>
    </main>
  );
}
