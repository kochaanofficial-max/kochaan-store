"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "./Reveal";

/**
 * "Three movements" — the fragrance pyramid told as a scroll story.
 * A gradient line draws itself down the section as you scroll; the three
 * note cards (top / heart / base) reveal in sequence with parallax orbs
 * drifting behind them.
 */

const MOVEMENTS = [
  {
    tag: "Top",
    title: "The Opening",
    notes: "Saffron · Birch Tar · Bergamot",
    body: "The first ten minutes — bright, smoked, a little dangerous.",
  },
  {
    tag: "Heart",
    title: "The Turn",
    notes: "Taif Rose · Damask Rose · Papyrus",
    body: "Hours two to six — the rose arrives and the composition softens.",
  },
  {
    tag: "Base",
    title: "The Ember",
    notes: "Laotian Oud · Amber · Madagascan Vanilla",
    body: "What lingers past midnight, on skin and on fabric.",
  },
] as const;

export function NotesSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 55%"],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0.02, 1]);
  const orbAY = useTransform(scrollYProgress, [0, 1], [-60, 90]);
  const orbBY = useTransform(scrollYProgress, [0, 1], [80, -110]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-t border-white/8 bg-[#08080a] py-24 md:py-36"
    >
      {/* parallax ember orbs */}
      <motion.div
        aria-hidden
        style={{ y: orbAY }}
        className="pointer-events-none absolute -top-24 -left-32 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(234,110,48,0.16),transparent_65%)] blur-2xl"
      />
      <motion.div
        aria-hidden
        style={{ y: orbBY }}
        className="pointer-events-none absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(247,180,119,0.1),transparent_65%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-5xl px-5">
        <Reveal className="text-center">
          <p className="text-[10px] font-bold tracking-[0.45em] text-primary uppercase">
            The Architecture
          </p>
          <h2 className="font-display mt-5 text-4xl font-semibold md:text-6xl">
            A fragrance is <span className="text-champagne">three movements</span>
          </h2>
        </Reveal>

        <div className="relative mt-16 md:mt-24">
          {/* the drawn line — fills as you scroll */}
          <div className="absolute top-0 bottom-0 left-4 hidden w-px bg-white/10 md:left-1/2 md:block">
            <motion.div
              style={{ scaleY: lineScale }}
              className="h-full w-full origin-top bg-gradient-to-b from-[#f7b477] via-[#ea6e30] to-transparent"
            />
          </div>

          {MOVEMENTS.map((m, i) => (
            <div
              key={m.tag}
              className={`relative mb-14 flex md:mb-24 ${
                i % 2 === 0
                  ? "md:justify-start md:pr-[calc(50%+2.5rem)]"
                  : "md:justify-end md:pl-[calc(50%+2.5rem)]"
              }`}
            >
              {/* node on the line (desktop) */}
              <span
                aria-hidden
                className="absolute top-8 left-[calc(50%-5px)] hidden h-3 w-3 rounded-full border border-primary/60 bg-[#0a0a0b] md:block"
              />
              <Reveal delay={0.05} y={36} className="w-full max-w-md">
                <div className="tilt-card group rounded-2xl border border-white/10 bg-[#0d0d0f] p-7 transition-colors hover:border-primary/40 md:p-9">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-semibold text-primary">
                      0{i + 1}
                    </span>
                    <span className="h-px flex-1 bg-white/10" />
                    <span className="text-[10px] font-bold tracking-[0.35em] text-white/40 uppercase">
                      {m.tag} notes
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-3xl font-semibold md:text-4xl">
                    {m.title}
                  </h3>
                  <p className="mt-3 text-sm font-semibold tracking-wide text-champagne">
                    {m.notes}
                  </p>
                  <p className="mt-4 text-sm leading-7 text-white/55">{m.body}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
