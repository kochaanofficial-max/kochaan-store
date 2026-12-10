"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { toast } from "sonner";
import { Heart, Lock, Mail, Package, ShieldCheck, Sparkles, User as UserIcon } from "lucide-react";

type Mode = "signin" | "register" | "forgot";

interface SessionUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // undefined = still checking, null = signed out, object = signed in
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const [orderCount, setOrderCount] = useState<number | null>(null);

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

  // The navbar passes the session down from the layout, but this client page
  // renders on its own — so ask NextAuth directly and show the dashboard when
  // there is a session instead of a sign-in form the customer can't use.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (!alive) return;
        const u = (data?.user ?? null) as SessionUser | null;
        setUser(u?.email ? u : null);
        if (u?.email) {
          const orders = await fetch("/api/orders").then((r) => r.json());
          if (alive) setOrderCount(Array.isArray(orders?.orders) ? orders.orders.length : 0);
        }
      } catch {
        if (alive) setUser(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        await fetch("/api/auth/forgot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        // Same answer whether the address exists or not.
        toast.success("If that email has an account, a reset link is on its way.");
        setMode("signin");
        return;
      }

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

  async function handleSignOut() {
    await signOut({ callbackUrl: "/" });
  }

  // ── still checking the session
  if (user === undefined) {
    return (
      <main className="mx-auto max-w-md px-5 py-20">
        <p className="text-center text-sm text-muted">Checking your session…</p>
      </main>
    );
  }

  // ── signed in: dashboard
  if (user) {
    const isStaff = user.role === "STAFF" || user.role === "ADMIN";
    const firstName = (user.name ?? user.email ?? "").split(" ")[0] || "there";

    return (
      <main className="mx-auto max-w-4xl px-5 py-16">
        <p className="eyebrow">The Inner Circle</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h1 className="display-lg">Welcome back, {firstName}.</h1>
          <button
            type="button"
            onClick={handleSignOut}
            className="btn-outline px-5 py-2.5 text-xs"
          >
            Sign out
          </button>
        </div>
        <div className="gold-rule mt-6 w-24" />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Link href="/orders" className="card card-hover group p-7">
            <div className="flex items-center gap-3">
              <Package className="size-5 text-gold" />
              <p className="font-display text-xl font-semibold">Orders</p>
            </div>
            <p className="font-display mt-5 text-4xl font-semibold text-gold">
              {orderCount === null ? "—" : orderCount}
            </p>
            <p className="mt-1 text-xs font-bold tracking-[0.18em] text-faint uppercase">
              {orderCount === 1 ? "Order placed" : "Orders placed"}
            </p>
            <p className="mt-5 text-sm text-muted transition-colors group-hover:text-gold">
              Track, review and reorder →
            </p>
          </Link>

          <Link href="/wishlist" className="card card-hover p-7">
            <div className="flex items-center gap-3">
              <Heart className="size-5 text-gold" />
              <p className="font-display text-xl font-semibold">Wishlist</p>
            </div>
            <p className="mt-5 text-sm leading-7 text-muted">
              Everything you have saved, ready to move into your case.
            </p>
            <p className="mt-5 text-sm text-muted">Open your wishlist →</p>
          </Link>

          <Link href="/shop" className="card card-hover p-7">
            <div className="flex items-center gap-3">
              <Sparkles className="size-5 text-gold" />
              <p className="font-display text-xl font-semibold">The Collection</p>
            </div>
            <p className="mt-5 text-sm leading-7 text-muted">
              New arrivals, best sellers and the full atelier line-up.
            </p>
            <p className="mt-5 text-sm text-muted">Browse the collection →</p>
          </Link>
        </div>

        <section className="card mt-8 p-7">
          <p className="eyebrow">Profile</p>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex flex-wrap justify-between gap-3 border-b border-line pb-4">
              <dt className="text-muted">Name</dt>
              <dd className="font-bold">{user.name || "—"}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-3 border-b border-line pb-4">
              <dt className="text-muted">Email</dt>
              <dd className="font-bold break-all">{user.email}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-3">
              <dt className="text-muted">Membership</dt>
              <dd className="font-bold text-gold">
                {isStaff ? "Maison staff" : "Inner Circle member"}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/orders" className="btn-gold px-6 py-3 text-xs">
              Order history
            </Link>
            <Link href="/wishlist" className="btn-outline px-6 py-3 text-xs">
              Wishlist
            </Link>
            {isStaff && (
              <Link href="/admin" className="btn-outline px-6 py-3 text-xs">
                <ShieldCheck className="size-4" />
                Admin
              </Link>
            )}
          </div>
        </section>
      </main>
    );
  }

  // ── signed out: auth forms
  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow text-center">The Inner Circle</p>
      <h1 className="display-lg mt-6 text-center">
        {mode === "signin"
          ? "Sign in."
          : mode === "register"
            ? "Create an account."
            : "Reset your password."}
      </h1>
      <div className="gold-rule mx-auto mt-6 w-24" />
      <p className="mt-5 text-center text-sm text-muted">
        {mode === "forgot"
          ? "Enter your email and we will send a link to set a new password."
          : "Sync your case, wishlist and orders across devices."}
      </p>

      <div className="mt-9 flex gap-8 border-b border-line">
        {(["signin", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`-mb-px border-b pb-3 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
              mode === m
                ? "border-ink text-ink"
                : "border-transparent text-faint hover:text-ink"
            }`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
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

        {mode !== "forgot" && (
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
        )}

        <button type="submit" disabled={busy} className="btn-gold w-full">
          {busy
            ? "One moment…"
            : mode === "signin"
              ? "Sign In"
              : mode === "register"
                ? "Create My Account"
                : "Send reset link"}
        </button>
      </form>

      {mode === "signin" && (
        <p className="mt-4 text-center text-xs text-faint">
          <button
            type="button"
            onClick={() => setMode("forgot")}
            className="text-muted underline underline-offset-4 transition-colors hover:text-gold"
          >
            Forgot your password?
          </button>
        </p>
      )}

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
