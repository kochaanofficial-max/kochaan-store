import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { Lazy3D } from "@/components/Lazy3D";

export default async function Home() {
  const featured = await prisma.product.findMany({
    where: { isFeatured: true, isActive: true },
    take: 4,
    orderBy: { priceCents: "desc" },
  });

  return (
    <main>
      {/* ── hero */}
      <section className="aurora relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:py-28">
          <div className="text-center md:text-left">
            <p className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">
              Hand-filled · Numbered editions
            </p>
            <h1 className="font-display mx-auto mt-6 max-w-3xl text-5xl leading-[1.05] font-semibold md:text-7xl">
              Wear <span className="text-champagne">ambition.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/55">
              Rare ouds, rose attars and signature extraits — composed in the atelier, sealed in wax,
              delivered to your door.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4 md:justify-start">
              <Link
                href="/shop"
                className="sheen rounded-full bg-primary px-9 py-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
              >
                Enter the Collection
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-white/15 px-9 py-4 text-sm font-bold text-white/80 transition-colors hover:border-primary/60 hover:text-primary"
              >
                The Atelier
              </Link>
            </div>
          </div>
          <div className="relative h-[420px] md:h-[560px]">
            <Lazy3D
              className="absolute inset-0"
              interactive
              autoRotate
              zoom={4.6}
              bloomIntensity={0.9}
              withSparkles
              config={{
                bottleColor: "#1c1c1f",
                liquidColor: "#ea6e30",
                capColor: "#c8c8cc",
                accentColor: "#f7b477",
              }}
            />
            <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.3em] text-white/30 uppercase">
              Drag to rotate
            </p>
          </div>
        </div>
      </section>

      {/* ── featured */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">
            The <span className="text-gradient">Signature Four</span>
          </h2>
          <Link href="/shop" className="text-sm font-semibold text-primary hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="card-lift group rounded-2xl border border-white/10 bg-[#0d0d0f] p-6"
            >
              <div className="flex h-44 items-center justify-center rounded-xl bg-gradient-to-b from-white/6 to-transparent">
                <div
                  className="h-32 w-12 rounded-b-md rounded-t-sm border border-white/15"
                  style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
                >
                  <div className="mx-auto mt-16 h-10 w-5 rounded-b-sm" style={{ background: "#d96a2a" }} />
                </div>
              </div>
              <p className="mt-5 text-[10px] font-bold tracking-[0.25em] text-white/35 uppercase">
                {p.category} · {p.sizeMl} ml
              </p>
              <h3 className="font-display mt-1 text-xl font-semibold">{p.name}</h3>
              <p className="text-xs text-white/45">{p.subtitle}</p>
              <p className="mt-3 text-sm font-bold text-primary">{formatPrice(p.priceCents)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── story */}
      <section className="border-t border-white/8 bg-[#08080a]">
        <div className="mx-auto max-w-3xl px-5 py-24 text-center">
          <p className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">The Maison</p>
          <h2 className="font-display mt-5 text-3xl font-semibold md:text-5xl">
            Composed slowly. <span className="text-champagne">Worn proudly.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/55">
            Every KOCHAAN flacon is filled, sealed and numbered by hand. We source oud directly from
            distillers in Southeast Asia and roses from the fields of Taif — no intermediaries, no
            compromise.
          </p>
        </div>
      </section>
    </main>
  );
}
