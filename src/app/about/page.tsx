import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { ProductCard } from "@/components/ProductCard";

export const metadata = { title: "The Atelier" };

const VALUES = [
  {
    title: "Sourced at origin",
    body: "Oud distilled with partners in Southeast Asia; Taif rose bought at harvest, not on the spot market.",
  },
  {
    title: "Filled by hand",
    body: "Each flacon is filled, weighed, wax-sealed and numbered in the atelier — never on a line.",
  },
  {
    title: "Left to marry",
    body: "Compositions rest for months before they earn the K. Nothing ships young.",
  },
] as const;

export default async function AboutPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { isFeatured: "desc" },
    take: 3,
  });

  return (
    <main>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 70% at 30% 30%, var(--gold-soft), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-5 py-24 text-center">
          <p className="eyebrow">The Atelier</p>
          <h1 className="font-display mt-6 text-4xl leading-[1.05] font-semibold md:text-6xl">
            Composed slowly. <span className="text-gold-gradient">Worn proudly.</span>
          </h1>
          <div className="gold-rule mx-auto mt-8 w-40" />
          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-muted">
            KOCHAAN sources oud directly from distillers in Southeast Asia and roses from the
            fields of Taif. Every flacon is filled, sealed and numbered by hand before it
            reaches you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <div key={v.title} className="card p-8">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-gold">0{i + 1}</span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <h2 className="font-display mt-5 text-2xl font-semibold">{v.title}</h2>
              <p className="mt-3 text-sm leading-8 text-muted">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {products.length > 0 && (
        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-20">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">From the house</p>
                <h2 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
                  Begin here
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden shrink-0 text-[13px] font-bold tracking-[0.1em] text-gold uppercase md:block"
              >
                Shop all →
              </Link>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Shipping, FAQ, Contact ───────────────────── */}
      <section id="shipping" className="scroll-mt-32 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="eyebrow">Shipping & Returns</p>
          <h2 className="font-display mt-4 text-3xl font-semibold md:text-5xl">
            Sent like it matters
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Signature Standard",
                body: "3–5 business days, fully tracked. Complimentary on orders over $150, otherwise $12.",
              },
              {
                title: "Express Courier",
                body: "1–2 business days, priority handling and insurance for $25. Order by 2pm for same-day dispatch.",
              },
              {
                title: "Returns",
                body: "30 days on unopened flacons in original packaging. Email us and we send a prepaid label.",
              },
            ].map((v) => (
              <div key={v.title} className="card p-7">
                <h3 className="font-display text-xl font-semibold">{v.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-32 border-t border-line bg-surface">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <p className="eyebrow">FAQs</p>
          <h2 className="font-display mt-4 text-3xl font-semibold md:text-5xl">
            Asked often
          </h2>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {[
              {
                q: "Are the fragrances authentic?",
                a: "Every flacon is filled in our atelier from materials we distil or buy at harvest — no third-party bulk, no shortcuts.",
              },
              {
                q: "What does “numbered edition” mean?",
                a: "Each batch is filled, weighed, wax-sealed and numbered by hand. Once a batch is gone, that number never returns.",
              },
              {
                q: "How do I track my order?",
                a: "Use Track My Order in the menu with the email you checked out with — no account required.",
              },
              {
                q: "Do you ship internationally?",
                a: "Yes. Duties are calculated at checkout so nothing is collected on delivery.",
              },
            ].map((f) => (
              <div key={f.q} className="py-6">
                <dt className="text-sm font-bold">{f.q}</dt>
                <dd className="mt-2 text-sm leading-7 text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="contact" className="scroll-mt-32 border-t border-line">
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="eyebrow">Contact</p>
          <h2 className="font-display mt-4 text-3xl font-semibold md:text-5xl">
            Speak to the house
          </h2>
          <p className="mt-5 text-sm leading-8 text-muted">
            Questions on a composition, a gift or an order — write to us and a perfumer, not
            a bot, will answer within one business day.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="mailto:care@kochaan.com" className="btn-gold">
              care@kochaan.com
            </a>
            <Link href="/orders" className="btn-outline">
              Track an order
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="eyebrow">Total value of the house</p>
        <p className="font-display mt-5 text-3xl font-semibold text-gold">
          {formatPrice(products.reduce((s, p) => s + p.priceCents, 0))}
        </p>
        <Link href="/shop" className="btn-gold mt-9">
          Shop the Collection
        </Link>
      </section>
    </main>
  );
}
