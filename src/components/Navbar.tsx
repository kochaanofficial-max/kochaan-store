"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { Heart, Menu, Search, X } from "lucide-react";
import { Wordmark } from "./Brand";

interface NavUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
}

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=Oud", label: "Oud" },
  { href: "/shop?category=Attar", label: "Attars" },
  { href: "/about", label: "The Atelier" },
];

export function Navbar({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#0a0a0b]/85 backdrop-blur-xl">
      <p className="border-b border-white/5 bg-primary/10 py-1.5 text-center text-[10px] font-bold tracking-[0.25em] text-primary uppercase">
        Complimentary shipping over $150 · Code KOCHAAN10
      </p>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link href="/" aria-label="KOCHAAN home">
          <Wordmark />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-sm font-semibold text-white/70 transition-colors hover:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            aria-label="Search"
            className="rounded-full p-2 text-white/70 transition-colors hover:text-primary"
          >
            <Search className="size-5" />
          </button>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="rounded-full p-2 text-white/70 transition-colors hover:text-primary"
          >
            <Heart className="size-5" />
          </Link>
          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              {(user.role === "STAFF" || user.role === "ADMIN") && (
                <Link
                  href="/admin"
                  className="rounded-full border border-primary/50 px-4 py-1.5 text-xs font-bold text-primary hover:bg-primary/10"
                >
                  Admin
                </Link>
              )}
              <span className="max-w-36 truncate text-xs text-white/55" title={user.email ?? undefined}>
                {user.name ?? user.email}
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:border-primary/60 hover:text-primary"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/account"
              className="hidden rounded-full border border-white/15 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:border-primary/60 hover:text-primary md:block"
            >
              Account
            </Link>
          )}
          <button
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            className="rounded-full p-2 text-white/70 md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/8 bg-[#0a0a0b] px-5 py-4 md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-2.5 text-sm font-semibold text-white/75"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/wishlist"
            onClick={() => setOpen(false)}
            className="block py-2.5 text-sm font-semibold text-white/75"
          >
            Wishlist
          </Link>
          {user?.role && (user.role === "STAFF" || user.role === "ADMIN") && (
            <Link href="/admin" className="block py-2.5 text-sm font-semibold text-primary">
              Admin
            </Link>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="block py-2.5 text-left text-sm font-semibold text-primary"
            >
              Sign out {user.email}
            </button>
          ) : (
            <Link href="/account" className="block py-2.5 text-sm font-semibold text-primary">
              Account
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
