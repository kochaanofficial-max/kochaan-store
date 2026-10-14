"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "./Reveal";

/**
 * Closing call-to-action: parallax gradient orb + ring geometry behind a
 * display headline. The orb drifts upward slightly slower than the page.
 */
export function CtaSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const orbY = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const ringScale = useTransform(scrollYProgress, [0, 1], [0.92, 1.08]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden px-5 py-28 text-center md:py-40"
    >
      {/* parallax orb */}
      <motion.div
        aria-hidden
        style={{ y: orbY }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(234,110,48,0.14),transparent_65%)] blur-2xl"
      />
      {/* expanding rings */}
      <motion.div
        aria-hidden
        style={{ scale: ringScale }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/6"
      />
      <motion.div
        aria-hidden
        style={{ scale: ringScale }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[56rem] w-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/4"
      />

      <Reveal className="relative">
        <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
          Your signature awaits
        </p>
        <h2 className="font-display mx-auto mt-6 max-w-3xl text-5xl leading-[1.03] font-semibold text-balance md:text-7xl">
          Find the one you'll be <span className="text-champagne">known for.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/55">
          Four compositions. Numbered flacons. Complimentary shipping over $150.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/shop"
            className="sheen rounded-full bg-primary px-10 py-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            Shop the Collection
          </Link>
          <Link
            href="/about"
            className="rounded-full border border-white/15 px-10 py-4 text-sm font-bold text-white/80 transition-colors hover:border-primary/60 hover:text-primary"
          >
            Visit the Atelier
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
