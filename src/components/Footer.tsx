import Link from "next/link";
import { Instagram, Facebook, Twitter } from "lucide-react";
import { LogoFull } from "./Brand";
import { NewsletterForm } from "./NewsletterForm";

const COLUMNS = [
  {
    title: "Quick Shop",
    links: [
      { href: "/shop", label: "All Fragrances" },
      { href: "/shop?category=Oud", label: "Oud" },
      { href: "/shop?category=Attar", label: "Attars" },
      { href: "/shop?category=Extrait", label: "Extraits" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { href: "/orders", label: "Track My Order" },
      { href: "/about#shipping", label: "Shipping & Returns" },
      { href: "/about#contact", label: "Contact Us" },
      { href: "/about#faq", label: "FAQs" },
    ],
  },
  {
    title: "Know More",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/account", label: "My Account" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/orders", label: "Order History" },
    ],
  },
] as const;

const PAYMENTS = ["VISA", "Mastercard", "Amex", "Apple Pay", "PayPal", "Stripe"];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      {/* newsletter */}
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-14 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold md:text-4xl">
              Subscribe to get <span className="text-gold-gradient">10% off</span>
            </h2>
            <p className="mt-2 text-sm text-muted">
              New releases, atelier notes and private offers — no noise.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      {/* columns */}
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <LogoFull className="w-32" />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
            Rare ouds, Taif rose attars and signature extraits — hand-filled, wax-sealed and
            numbered before they reach you.
          </p>
          <div className="mt-6 flex gap-3">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex size-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="eyebrow">{col.title}</p>
            <ul className="mt-5 space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted transition-colors hover:text-gold"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-6 md:flex-row">
          <p className="text-xs text-faint">
            © {new Date().getFullYear()} KOCHAAN · Shop Smart. Live Better.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PAYMENTS.map((p) => (
              <span
                key={p}
                className="rounded-[2px] border border-line px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-faint uppercase"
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
