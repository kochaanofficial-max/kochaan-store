"use client";

import { lazy, Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useReducedMotion, useScroll } from "framer-motion";
import { ArrowDown } from "lucide-react";

const HeroScene = lazy(() =>
  import("@/three/HeroScene").then((m) => ({ default: m.HeroScene })),
);

/**
 * Apple-style scroll story: a tall section with a sticky full-viewport stage.
 * Scroll progress (0–1) drives the 3D scene (bottle turn, camera dolly, ember
 * shader warmth) and three typographic acts that crossfade over it.
 *
 * Act opacity/y are written imperatively from a single progress subscription
 * instead of style-linked MotionValues — framer v12 routes those through WAAPI
 * keyframe animations that went stale under rapid scroll retargeting.
 */

/* piecewise-linear interpolation with clamped ends */
function interp(p: number, stops: readonly number[], values: readonly number[]): number {
  if (p <= stops[0]) return values[0];
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i]) {
      const t = (p - stops[i - 1]) / (stops[i] - stops[i - 1]);
      return values[i - 1] + (values[i] - values[i - 1]) * t;
    }
  }
  return values[values.length - 1];
}

const ACT_RANGES = {
  a1: { o: [0, 0.13, 0.24], ov: [1, 1, 0], y: [0, 0.24], yv: [0, -70] },
  a2: { o: [0.32, 0.42, 0.56, 0.66], ov: [0, 1, 1, 0], y: [0.32, 0.66], yv: [60, -60] },
  a3: { o: [0.74, 0.85, 1], ov: [0, 1, 1], y: [0.74, 1], yv: [70, 0] },
  hint: { o: [0, 0.04], ov: [1, 0], y: null, yv: null },
} as const;

export function HeroStory() {
  const sectionRef = useRef<HTMLElement>(null);
  /** Plain 0–1 mirror of the scroll progress for the WebGL scene (useFrame reads .current). */
  const progRef = useRef(0);
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const apply = (p: number) => {
      progRef.current = p; // camera dolly / ember warmth follow the same progress
      const write = (
        el: HTMLDivElement | null,
        r: (typeof ACT_RANGES)[keyof typeof ACT_RANGES],
      ) => {
        if (!el) return;
        el.style.opacity = String(interp(p, r.o, r.ov));
        if (r.y && r.yv) el.style.transform = `translateY(${interp(p, r.y, r.yv)}px)`;
      };
      write(act1Ref.current, ACT_RANGES.a1);
      write(act2Ref.current, ACT_RANGES.a2);
      write(act3Ref.current, ACT_RANGES.a3);
      write(hintRef.current, ACT_RANGES.hint);
    };

    apply(scrollYProgress.get()); // sync on mount (e.g. restored scroll)
    return scrollYProgress.on("change", apply);
  }, [scrollYProgress]);

  return (
    <section
      ref={sectionRef}
      aria-label="KOCHAAN — the collection story"
      className="relative h-[280vh] md:h-[340vh]"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* WebGL stage: ember shader + scroll-driven decanter */}
        <Suspense
          fallback={
            <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_65%,rgba(234,110,48,0.16),transparent_75%)]" />
          }
        >
          <HeroScene
            className="absolute inset-0"
            progressRef={progRef}
            reduced={reduced}
          />
        </Suspense>

        {/* vignette + bottom fade into the next section */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_45%,rgba(0,0,0,0.55)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0a0a0b]" />

        {/* ── Act I — arrival */}
        <div
          ref={act1Ref}
          style={{ opacity: 1, willChange: "opacity, transform" }}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pt-16 text-center"
        >
          <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
            Hand-filled · Numbered editions
          </p>
          <h1 className="font-display mt-6 max-w-3xl text-6xl leading-[1.02] font-semibold text-balance md:text-8xl">
            Wear <span className="text-champagne">ambition.</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/55 md:text-base">
            Rare ouds, rose attars and signature extraits — composed in the atelier, sealed in wax,
            delivered to your door.
          </p>
          <div className="pointer-events-auto mt-10 flex items-center gap-4">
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

        {/* ── Act II — the craft */}
        <div
          ref={act2Ref}
          style={{ opacity: 0, willChange: "opacity, transform" }}
          className="pointer-events-none absolute inset-0 flex items-center px-6 md:px-[8vw]"
        >
          <div className="max-w-md">
            <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
              The Maison
            </p>
            <h2 className="font-display mt-5 text-4xl leading-[1.05] font-semibold md:text-6xl">
              Composed slowly. <span className="text-gradient">Worn proudly.</span>
            </h2>
            <p className="mt-6 text-sm leading-7 text-white/55">
              Oud distilled in Southeast Asia. Roses from the fields of Taif. Every flacon is filled,
              wax-sealed and numbered by hand — then left to marry for months before it earns the K.
            </p>
          </div>
        </div>

        {/* ── Act III — the notes */}
        <div
          ref={act3Ref}
          style={{ opacity: 0, willChange: "opacity, transform" }}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pt-16 text-center"
        >
          <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
            Three movements
          </p>
          <h2 className="font-display mt-6 text-[13vw] leading-[0.95] font-semibold sm:text-6xl md:text-8xl">
            Saffron. <span className="text-champagne">Taif Rose.</span>{" "}
            <span className="text-gradient">Laotian Oud.</span>
          </h2>
          <p className="mt-8 max-w-md text-sm leading-7 text-white/55">
            One composition, worn twelve hours — it opens bright, turns to rose, and settles into
            embers.
          </p>
          <div className="pointer-events-auto mt-10">
            <Link
              href="/shop"
              className="sheen rounded-full bg-primary px-9 py-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              Find your signature
            </Link>
          </div>
        </div>

        {/* scroll hint — CSS bounce animates transform only; opacity owned by the handler */}
        <div
          ref={hintRef}
          style={{ opacity: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="scroll-hint flex flex-col items-center gap-2">
            <span className="text-[10px] tracking-[0.4em] text-white/40 uppercase">
              Scroll to explore
            </span>
            <ArrowDown className="size-4 text-primary" />
          </div>
        </div>
      </div>
    </section>
  );
}
