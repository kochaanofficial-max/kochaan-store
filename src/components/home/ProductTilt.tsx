"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { formatPrice } from "@/lib/money";
import { EASE } from "./Reveal";

/** Serializable product slice passed down from the server page. */
export interface HomeProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  category: string;
  sizeMl: number;
  priceCents: number;
  stock: number;
}

/**
 * CSS-3D product card: perspective tilt + glare that follows the cursor,
 * spring-damped via framer-motion motion values. Disabled for reduced motion.
 */
function TiltCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 240, damping: 20 });
  const sry = useSpring(ry, { stiffness: 240, damping: 20 });
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 24 });
  const glareBg = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(240px circle at ${x}% ${y}%, rgba(255,255,255,0.09), transparent 65%)`,
  );

  return (
    <motion.div
      style={{
        rotateX: srx,
        rotateY: sry,
        transformPerspective: 900,
      }}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE }}
      onMouseMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 14);
        rx.set((0.5 - py) * 12);
        glareX.set(px * 100);
        glareY.set(py * 100);
        glareOpacity.set(0.55);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
        glareOpacity.set(0);
      }}
      className={className}
    >
      <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0f] transition-colors duration-300 hover:border-primary/40">
        {/* cursor glare */}
        <motion.div
          aria-hidden
          style={{ opacity: glareOpacity, background: glareBg }}
          className="pointer-events-none absolute inset-0 z-10"
        />
        {children}
      </div>
    </motion.div>
  );
}

/** CSS-drawn bottle illustration — matches the shop grid's visual language. */
function BottleGlyph({ accent = "#d96a2a" }: { accent?: string }) {
  return (
    <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-b from-white/6 to-transparent">
      <div
        className="h-36 w-14 rounded-b-md rounded-t-sm border border-white/15 transition-transform duration-500 group-hover:scale-y-[1.06]"
        style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
      >
        <div
          className="mx-auto mt-20 h-11 w-6 rounded-b-sm"
          style={{ background: accent }}
        />
      </div>
    </div>
  );
}

const ACCENTS = ["#d96a2a", "#b3541e", "#c98a4a", "#8a4a24"];

export function SignatureFour({ products }: { products: HomeProduct[] }) {
  return (
    <section className="relative mx-auto max-w-7xl px-5 py-24 md:py-32">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
            The Collection
          </p>
          <h2 className="font-display mt-4 text-4xl font-semibold md:text-6xl">
            The <span className="text-gradient">Signature Four</span>
          </h2>
        </div>
        <Link
          href="/shop"
          className="group hidden shrink-0 text-sm font-semibold text-primary md:block"
        >
          View all <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p, i) => (
          <TiltCard key={p.id} className="group h-full">
            <Link href={`/product/${p.slug}`} className="block h-full p-5">
              <BottleGlyph accent={ACCENTS[i % ACCENTS.length]} />
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.25em] text-white/35 uppercase">
                    {p.category} · {p.sizeMl} ml
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold">{p.name}</h3>
                  <p className="mt-0.5 text-xs text-white/45">{p.subtitle}</p>
                </div>
                <p className="text-sm font-bold whitespace-nowrap text-primary">
                  {formatPrice(p.priceCents)}
                </p>
              </div>
              {p.stock > 0 && p.stock <= 5 && (
                <p className="mt-3 text-[11px] font-bold text-gold">
                  Only {p.stock} left
                </p>
              )}
            </Link>
          </TiltCard>
        ))}
      </div>

      <Link
        href="/shop"
        className="mt-10 block text-center text-sm font-semibold text-primary md:hidden"
      >
        View all →
      </Link>
    </section>
  );
}

