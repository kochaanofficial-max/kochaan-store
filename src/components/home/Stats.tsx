"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";
import { Reveal } from "./Reveal";

/**
 * Count-up stat: animates 0→value once the block scrolls into view.
 * rAF-driven with the shared ease-out; stays on the final number under
 * prefers-reduced-motion.
 */

const STATS = [
  { value: 4, suffix: "", label: "Signature compositions" },
  { value: 100, suffix: "%", label: "Hand-filled & numbered" },
  { value: 48, suffix: "h", label: "Atelier dispatch" },
  { value: 12, suffix: "h+", label: "Longevity on skin" },
] as const;

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!inView || reduced) {
      if (inView) setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const DURATION = 1400;
    const step = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      // same ease-out family as EASE
      const eased = 1 - Math.pow(1 - t, 3);
      setN(Math.round(eased * to));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-y border-white/8 bg-[#08080a] py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-5 md:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="text-center">
            <p className="font-display text-5xl font-semibold text-champagne md:text-6xl">
              <CountUp to={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-3 text-[11px] font-bold tracking-[0.3em] text-white/40 uppercase">
              {s.label}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
