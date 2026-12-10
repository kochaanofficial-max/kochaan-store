import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/site";
import { LogoFull } from "./Brand";
import { NewsletterForm } from "./NewsletterForm";

const COLUMNS = [
  {
    title: "Index",
    links: [
      { href: "/shop", label: "All fragrances" },
      { href: "/shop?category=Oud", label: "Oud" },
      { href: "/shop?category=Rose", label: "Rose" },
      { href: "/shop?category=Attar", label: "Attar" },
      { href: "/shop?category=Extrait", label: "Extrait" },
      { href: "/collections", label: "Collections" },
      { href: "/bundles", label: "Bundles & sets" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/orders", label: "Track my order" },
      { href: "/about#shipping", label: "Shipping & returns" },
      { href: "/about#contact", label: "Contact" },
      { href: `mailto:${SUPPORT_EMAIL}`, label: "Email us" },
      { href: "/about#faq", label: "FAQs" },
    ],
  },
  {
    title: "The maison",
    links: [
      { href: "/about", label: "About us" },
      { href: "/collections", label: "Collections" },
      { href: "/account", label: "My account" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/orders", label: "Order history" },
    ],
  },
] as const;

const PAYMENTS = ["Visa", "Mastercard", "Amex", "Apple Pay", "Stripe"];

const LEGAL = [
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      {/* private list */}
      <div className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="eyebrow">The private list</p>
            <h2 className="display-lg mt-5">Ten percent, on the house.</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              New releases, atelier notes and private offers. No more than two
              letters a month.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      {/* index columns */}
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <LogoFull className="w-32" />
          <p className="mt-6 max-w-xs text-sm leading-7 text-muted">
            Rare ouds, Taif rose attars and signature extraits — distilled
            slowly, filled and numbered by hand.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-5 inline-block font-mono text-[10px] tracking-[0.14em] text-gold uppercase underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            {SUPPORT_EMAIL}
          </a>
          <p className="mt-6 font-mono text-[9px] tracking-[0.24em] text-faint uppercase">
            Lahore · est. in small batches
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="eyebrow">{col.title}</p>
            <ul className="mt-5 space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted transition-colors hover:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* watermark wordmark */}
      <div className="border-t border-line">
        <p
          aria-hidden="true"
          className="font-display mx-auto max-w-7xl overflow-hidden px-5 py-6 text-center leading-none font-medium tracking-[0.02em] text-ink opacity-[0.08] select-none dark:opacity-[0.12]"
          style={{ fontSize: "clamp(3.2rem, 16vw, 12rem)" }}
        >
          KOCHAAN
        </p>
      </div>

      {/* bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 md:flex-row">
          <p className="font-mono text-[9px] tracking-[0.14em] text-faint uppercase">
            © {new Date().getFullYear()} KOCHAAN · Parfume ·{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="transition-colors hover:text-gold"
            >
              {SUPPORT_EMAIL}
            </a>
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {LEGAL.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="font-mono text-[9px] tracking-[0.14em] text-faint uppercase transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {PAYMENTS.map((p) => (
              <span
                key={p}
                className="font-mono text-[9px] tracking-[0.14em] text-faint uppercase"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
