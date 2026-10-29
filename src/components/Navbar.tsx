"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { LogoMark } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

interface NavUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
}

/** Serializable product slice handed down from the root layout. */
export interface NavProduct {
  name: string;
  slug: string;
  category: string;
}

interface NavChild {
  label: string;
  href: string;
}

interface NavItem {
  key: string;
  label: string;
  href: string;
  children?: NavChild[];
}

const CATEGORIES = [
  { label: "Oud", href: "/shop?category=Oud" },
  { label: "Rose", href: "/shop?category=Rose" },
  { label: "Attar", href: "/shop?category=Attar" },
  { label: "Extrait", href: "/shop?category=Extrait" },
];

export function Navbar({
  user,
  newArrivals = [],
  bestSellers = [],
}: {
  user: NavUser | null;
  newArrivals?: NavProduct[];
  bestSellers?: NavProduct[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // mobile panel
  const [hover, setHover] = useState<string | null>(null); // desktop dropdown
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const isStaff = user?.role === "STAFF" || user?.role === "ADMIN";

  // Menu matches the reference exactly: chevrons on the first four only.
  const items: NavItem[] = [
    {
      key: "shop",
      label: "Shop",
      href: "/shop",
      children: [{ label: "All Fragrances", href: "/shop" }, ...CATEGORIES],
    },
    {
      key: "new",
      label: "New Arrivals",
      href: "/#new-arrivals",
      children: [
        { label: "View all new arrivals", href: "/shop?sort=new" },
        ...newArrivals.map((p) => ({
          label: p.name,
          href: `/product/${p.slug}`,
        })),
      ],
    },
    {
      key: "best",
      label: "Best Sellers",
      href: "/#best-sellers",
      children: [
        { label: "View all best sellers", href: "/shop?sort=best" },
        ...bestSellers.map((p) => ({
          label: p.name,
          href: `/product/${p.slug}`,
        })),
      ],
    },
    {
      key: "collections",
      label: "Collections",
      href: "/collections",
      children: [
        { label: "All collections", href: "/collections" },
        { label: "The Oud Collection", href: "/collections#oud" },
        { label: "The Rose Collection", href: "/collections#rose" },
        { label: "The Attar Collection", href: "/collections#attar" },
        { label: "The Extrait Collection", href: "/collections#extrait" },
        { label: "Bundles & Sets", href: "/bundles" },
      ],
    },
    { key: "bundles", label: "Bundles", href: "/bundles" },
    { key: "track", label: "Track My Order", href: "/orders" },
  ];

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    setHover(null);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function closeAll() {
    setOpen(false);
    setHover(null);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/92 backdrop-blur-xl">
      {/* announcement */}
      <p className="bg-plaque py-2 text-center text-[10px] font-bold tracking-[0.28em] text-plaque-ink uppercase">
        Complimentary shipping over $150
        <span className="mx-2 text-gold">·</span>
        Code KOCHAAN10
      </p>

      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5">
        <Link
          href="/"
          aria-label="KOCHAAN home"
          className="flex items-center gap-3"
          onClick={closeAll}
        >
          <LogoMark className="h-11" />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-gold-gradient text-xl font-semibold tracking-[0.2em] uppercase">
              Kochaan
            </span>
            <span className="mt-1 text-[8px] font-bold tracking-[0.34em] text-faint uppercase">
              Shop Smart · Live Better
            </span>
          </span>
        </Link>

        {/* desktop menu */}
        <div className="hidden min-w-0 items-center gap-5 xl:flex">
          {items.map((item) => (
            <div
              key={item.key}
              className="relative"
              onMouseEnter={() => setHover(item.key)}
              onMouseLeave={() => setHover(null)}
            >
              <Link
                href={item.href}
                onClick={() => setHover(null)}
                className="group relative flex shrink-0 items-center gap-1.5 py-6 text-[12px] font-extrabold tracking-[0.14em] whitespace-nowrap text-ink/80 uppercase transition-colors hover:text-gold"
              >
                {item.label}
                {item.children && (
                  <ChevronDown
                    className={`size-3.5 transition-transform duration-300 ${
                      hover === item.key ? "rotate-180 text-gold" : ""
                    }`}
                  />
                )}
                <span
                  className={`absolute bottom-4 left-0 h-px bg-gold transition-[width] duration-300 ${
                    hover === item.key ? "w-full" : "w-0"
                  }`}
                />
              </Link>

              {item.children && hover === item.key && (
                <div className="absolute top-full left-1/2 z-50 min-w-60 -translate-x-1/2 border border-line bg-card shadow-[0_24px_60px_-24px_rgb(0_0_0/0.45)]">
                  <ul className="py-2">
                    {item.children.map((c) => (
                      <li key={c.href + c.label}>
                        <Link
                          href={c.href}
                          onClick={() => setHover(null)}
                          className="block px-5 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-muted uppercase transition-colors hover:bg-gold-soft hover:text-gold"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((v) => !v);
              setHover(null);
            }}
            className="flex size-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-gold"
          >
            <Search className="size-[18px]" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="flex size-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-gold"
          >
            <Heart className="size-[18px]" />
          </Link>

          <ThemeToggle />

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {isStaff && (
                <Link
                  href="/admin"
                  className="ml-1 rounded-full border border-gold/50 px-4 py-1.5 text-[11px] font-bold tracking-wide text-gold transition-colors hover:bg-gold-soft"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="ml-1 rounded-full border border-line px-4 py-1.5 text-[11px] font-bold tracking-wide text-ink transition-colors hover:border-gold hover:text-gold"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/account"
              aria-label="Account"
              className="hidden size-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-gold md:flex"
            >
              <User className="size-[18px]" />
            </Link>
          )}

          <Link
            href="/cart"
            aria-label="Cart"
            className="flex size-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-gold"
          >
            <ShoppingBag className="size-[18px]" />
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => {
              setOpen(!open);
              setSearchOpen(false);
            }}
            className="flex size-9 items-center justify-center rounded-full text-ink/70 xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* search drawer */}
      {searchOpen && (
        <div className="border-t border-line bg-surface">
          <form
            onSubmit={submitSearch}
            className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-4"
          >
            <Search className="size-4 shrink-0 text-gold" />
            <input
              ref={searchInput}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oud, attar, rose, extrait…"
              aria-label="Search fragrances"
              className="field min-w-0 flex-1"
            />
            <button type="submit" className="btn-gold shrink-0 px-6 py-2.5 text-[11px]">
              Search
            </button>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
              className="shrink-0 text-faint transition-colors hover:text-gold"
            >
              <X className="size-4" />
            </button>
          </form>
        </div>
      )}

      {/* mobile menu */}
      {open && (
        <div className="max-h-[70vh] overflow-y-auto border-t border-line bg-surface px-5 py-5 xl:hidden">
          {items.map((item) => (
            <div key={item.key} className="border-b border-line py-2">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-2.5 text-sm font-extrabold tracking-[0.12em] text-ink uppercase"
              >
                {item.label}
                {item.children && (
                  <ChevronDown className="size-4 text-faint" aria-hidden="true" />
                )}
              </Link>
              {item.children && (
                <ul className="mb-2 pl-3">
                  {item.children.map((c) => (
                    <li key={c.href + c.label}>
                      <Link
                        href={c.href}
                        onClick={() => setOpen(false)}
                        className="block border-l border-line py-2 pl-4 text-[13px] font-semibold tracking-wide text-muted uppercase transition-colors hover:border-gold hover:text-gold"
                      >
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="btn-outline flex-1 justify-center px-5 py-3 text-xs"
            >
              Wishlist
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="btn-outline flex-1 justify-center px-5 py-3 text-xs"
              >
                Admin
              </Link>
            )}
            {user ? (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-outline flex-1 px-5 py-3 text-xs"
              >
                Sign out
              </button>
            ) : (
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="btn-gold flex-1 px-5 py-3 text-xs"
              >
                Account
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
