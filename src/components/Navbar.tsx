"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { LogoLockup } from "./Brand";
import { ProductImage } from "./ProductCard";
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
  imageKey?: string | null;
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

const FAMILIES = [
  { label: "Oud", href: "/shop?category=Oud" },
  { label: "Rose", href: "/shop?category=Rose" },
  { label: "Attar", href: "/shop?category=Attar" },
  { label: "Extrait", href: "/shop?category=Extrait" },
];

const GENDER_LINKS = [
  { label: "For Women", href: "/shop?for=women" },
  { label: "Unisex", href: "/shop?for=unisex" },
  { label: "For Men", href: "/shop?for=men" },
];

/**
 * Reference layout: a thin shipping line, then the gold lockup on the left,
 * the house links beside it and the icon row on the right. The bar follows the
 * theme — bone in light mode, carbon in dark mode — through the site tokens.
 */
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
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // mobile panel
  const [hover, setHover] = useState<string | null>(null); // desktop dropdown
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const isStaff = user?.role === "STAFF" || user?.role === "ADMIN";

  const items: NavItem[] = [
    {
      key: "shop",
      label: "Shop",
      href: "/shop",
      children: [
        { label: "All fragrances", href: "/shop" },
        ...GENDER_LINKS,
        ...FAMILIES,
      ],
    },
    {
      key: "new",
      label: "New arrivals",
      href: "/shop?sort=new",
      children: [
        { label: "All new arrivals", href: "/shop?sort=new" },
        ...FAMILIES.map((f) => ({ label: f.label, href: `${f.href}&sort=new` })),
      ],
    },
    {
      key: "best",
      label: "Best sellers",
      href: "/shop?sort=best",
      children: [
        { label: "All best sellers", href: "/shop?sort=best" },
        ...FAMILIES.map((f) => ({ label: f.label, href: `${f.href}&sort=best` })),
      ],
    },
    {
      key: "collections",
      label: "Collections",
      href: "/collections",
      children: [
        { label: "All collections", href: "/collections" },
        { label: "The Oud collection", href: "/collections#oud" },
        { label: "The Rose collection", href: "/collections#rose" },
        { label: "The Attar collection", href: "/collections#attar" },
        { label: "The Extrait collection", href: "/collections#extrait" },
      ],
    },
    { key: "bundles", label: "Bundles", href: "/bundles" },
    { key: "track", label: "Track my order", href: "/orders" },
  ];

  const featuredFor = (key: string): NavProduct[] =>
    key === "shop" || key === "new"
      ? newArrivals.slice(0, 2)
      : key === "collections" || key === "best"
        ? bestSellers.slice(0, 2)
        : [];

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keep the badge current on navigation and on any cart mutation.
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch("/api/cart")
        .then((r) => r.json())
        .then((data) => {
          if (!alive) return;
          const lines = Array.isArray(data.lines) ? data.lines : [];
          setCartCount(
            lines.reduce(
              (sum: number, l: { qty?: number }) => sum + (l.qty ?? 0),
              0,
            ),
          );
        })
        .catch(() => {});
    };
    load();
    window.addEventListener("kch:cart", load);
    return () => {
      alive = false;
      window.removeEventListener("kch:cart", load);
    };
  }, [pathname]);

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
    <header
      className={`sticky top-0 z-50 border-b border-line bg-background/95 text-ink backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "shadow-[0_18px_34px_-30px_rgba(0,0,0,0.5)]" : ""
      }`}
    >
      {/* utility strip */}
      <div className="border-b border-line">
        <div className="relative mx-auto flex h-9 max-w-[1440px] items-center justify-center px-5">
          <p className="text-center font-mono text-[8.5px] font-medium tracking-[0.16em] text-faint uppercase sm:text-[9px] sm:tracking-[0.24em]">
            Complimentary shipping over $150
            <span className="mx-2 hidden text-line-strong sm:inline">·</span>
            <span className="block sm:inline">Code KOCHAAN10</span>
          </p>

          {(isStaff || user) && (
            <div className="absolute right-5 hidden items-center gap-5 sm:flex">
              {isStaff && (
                <Link
                  href="/admin"
                  className="font-mono text-[9px] tracking-[0.2em] text-gold uppercase transition-opacity hover:opacity-70"
                >
                  Admin
                </Link>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="font-mono text-[9px] tracking-[0.2em] text-faint uppercase transition-colors hover:text-gold"
                >
                  Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* masthead */}
      <div className="mx-auto flex h-20 max-w-[1440px] items-center gap-6 px-5 lg:h-24 lg:gap-12">
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setSearchOpen(false);
          }}
          className="-ml-2 flex size-10 shrink-0 items-center justify-center text-ink/80 transition-colors hover:text-gold xl:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link
          href="/"
          aria-label="KOCHAAN home"
          className="shrink-0"
          onClick={closeAll}
        >
          <LogoLockup className="h-14 lg:h-16" />
        </Link>

        <nav className="hidden items-center gap-7 xl:flex">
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
                className="group flex items-center gap-1.5 py-6 font-mono text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-ink/80 uppercase transition-colors hover:text-gold"
              >
                {item.label}
                {item.children && (
                  <ChevronDown
                    className={`size-3 transition-transform duration-300 ${
                      hover === item.key ? "rotate-180 text-gold" : ""
                    }`}
                  />
                )}
              </Link>

              {item.children && hover === item.key && (
                <div className="absolute top-full left-0 z-50 border border-line bg-background shadow-[0_24px_50px_-32px_rgba(0,0,0,0.55)]">
                  <div
                    className={`grid ${
                      featuredFor(item.key).length > 0
                        ? "grid-cols-[minmax(210px,230px)_minmax(230px,260px)]"
                        : "grid-cols-1"
                    }`}
                  >
                    <ul className="p-1.5">
                      {item.children.map((c) => (
                        <li key={c.href + c.label}>
                          <Link
                            href={c.href}
                            onClick={() => setHover(null)}
                            className="flex items-center justify-between gap-8 px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap text-muted uppercase transition-colors hover:bg-sunken hover:text-ink"
                          >
                            {c.label}
                            <span className="text-faint">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>

                    {featuredFor(item.key).length > 0 && (
                      <div className="border-l border-line bg-surface p-4">
                        <p className="font-mono text-[9px] tracking-[0.24em] text-faint uppercase">
                          {item.key === "best" || item.key === "collections"
                            ? "Most worn"
                            : "New to the house"}
                        </p>
                        {featuredFor(item.key).map((p) => (
                          <Link
                            key={p.slug}
                            href={`/product/${p.slug}`}
                            onClick={() => setHover(null)}
                            className="group mt-3 flex items-center gap-3 first:mt-4"
                          >
                            <ProductImage
                              imageKey={p.imageKey ?? null}
                              alt={p.name}
                              sizes="52px"
                              className="h-14 w-11 shrink-0 border border-line"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium transition-colors group-hover:text-gold">
                                {p.name}
                              </p>
                              <p className="mt-0.5 font-mono text-[9px] tracking-[0.16em] text-faint uppercase">
                                {p.category}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 lg:gap-1.5">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((v) => !v);
              setHover(null);
            }}
            className="flex size-10 items-center justify-center text-ink/75 transition-colors hover:text-gold"
          >
            <Search className="size-[18px]" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="hidden size-10 items-center justify-center text-ink/75 transition-colors hover:text-gold sm:flex"
          >
            <Heart className="size-[18px]" />
          </Link>

          <ThemeToggle className="size-9 rounded-full" />

          <Link
            href="/account"
            aria-label="Account"
            className="hidden size-10 items-center justify-center text-ink/75 transition-colors hover:text-gold sm:flex"
          >
            <User className="size-[18px]" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="relative flex size-10 items-center justify-center text-ink/75 transition-colors hover:text-gold"
          >
            <ShoppingBag className="size-[18px]" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center bg-gold px-1 font-mono text-[9px] text-gold-fg">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* search drawer */}
      {searchOpen && (
        <div className="border-t border-line bg-surface">
          <form
            onSubmit={submitSearch}
            className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 py-4"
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
            <button type="submit" className="btn-gold shrink-0 px-6 py-2.5 text-[10px]">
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

      {/* mobile panel */}
      {open && (
        <div className="max-h-[70vh] overflow-y-auto border-t border-line bg-surface px-5 py-4 xl:hidden">
          {items.map((item) => (
            <div key={item.key} className="border-b border-line py-2">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-2.5 font-mono text-xs tracking-[0.18em] text-ink uppercase"
              >
                {item.label}
                {item.children && (
                  <ChevronDown className="size-4 text-faint" aria-hidden="true" />
                )}
              </Link>
              {item.children && (
                <ul className="mb-2">
                  {item.children.map((c) => (
                    <li key={c.href + c.label}>
                      <Link
                        href={c.href}
                        onClick={() => setOpen(false)}
                        className="block border-l border-line py-2 pl-4 font-mono text-[11px] tracking-[0.12em] text-muted uppercase transition-colors hover:border-gold hover:text-gold"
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
              className="btn-outline flex-1 px-5 py-3 text-[10px]"
            >
              Wishlist
            </Link>
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="btn-outline flex-1 px-5 py-3 text-[10px]"
            >
              {user ? "My account" : "Account"}
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="btn-gold flex-1 px-5 py-3 text-[10px]"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
