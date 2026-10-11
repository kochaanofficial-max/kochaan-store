"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lazy3D } from "@/components/Lazy3D";

const BRAND = "KOCHAAN";
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Keeps `fn` in a ref that is only mutated inside an effect (the React-recommended
 * "latest ref" pattern), so `finish` can call the newest `onFinish` without
 * depending on it — which keeps the callback stable and avoids re-running the
 * auto-advance timer. Mutating a ref during render is not allowed.
 */
function useLatest<T>(fn: T) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  return ref;
}

/** Ember particle field on 2D canvas — the "film" imagery. */
function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; hue: number };
    const spawn = (): P => ({
      x: (Math.random() * 0.7 + 0.15) * canvas.width,
      y: canvas.height * (1.05 + Math.random() * 0.2),
      vx: (Math.random() - 0.5) * 0.12 * dpr,
      vy: -(0.35 + Math.random() * 0.85) * dpr,
      r: (0.8 + Math.random() * 2.1) * dpr,
      a: 0.25 + Math.random() * 0.6,
      hue: 18 + Math.random() * 18,
    });
    const particles: P[] = Array.from({ length: 90 }, spawn);

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx + Math.sin(p.y * 0.002 + p.a * 10) * 0.18 * dpr;
        p.y += p.vy;
        if (p.y < -20) Object.assign(p, spawn());
        const flicker = 0.75 + Math.sin(Date.now() * 0.004 + p.a * 40) * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 92%, 58%, ${p.a * flicker})`;
        ctx.shadowColor = `hsla(${p.hue}, 95%, 55%, 0.9)`;
        ctx.shadowBlur = 12 * dpr;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}

/** Full-screen preloader: 00→100 counter with brand mark. */
function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const DURATION = 2100;
    const step = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      /* ease-out so it lingers near the end */
      const eased = 1 - Math.pow(1 - t, 2.2);
      setCount(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(step);
      else setTimeout(onDone, 420);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      exit={{ opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.7, ease: EASE }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#050505]"
    >
      <motion.svg
        viewBox="0 0 64 64"
        className="size-14"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <defs>
          <linearGradient id="pl-s" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f5f5f4" />
            <stop offset="1" stopColor="#78716c" />
          </linearGradient>
          <linearGradient id="pl-o" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbbf77" />
            <stop offset="1" stopColor="#b34a1e" />
          </linearGradient>
        </defs>
        <path d="M18 12 L31 12 L26 52 L13 52 Z" fill="url(#pl-s)" />
        <path d="M33 12 L47 12 L34 30 L27 24 Z" fill="url(#pl-s)" />
        <path d="M35 29 L49 52 L35 52 L27 36 Z" fill="url(#pl-o)" />
      </motion.svg>
      <div className="mt-8 text-[11px] tracking-[0.55em] text-white/40 uppercase">
        The House of KOCHAAN
      </div>
      <div className="font-display mt-4 text-5xl text-champagne tabular-nums">
        {String(count).padStart(3, "0")}
      </div>
      <div className="mt-6 h-px w-44 overflow-hidden bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#f7b477] to-[#ea6e30] transition-[width] duration-100"
          style={{ width: `${count}%` }}
        />
      </div>
    </motion.div>
  );
}

export function IntroSequence({ onFinish }: { onFinish: () => void }) {
  const [phase, setPhase] = useState<"preloader" | "film">("preloader");
  const [exiting, setExiting] = useState(false);
  const finishRef = useLatest(onFinish);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    setTimeout(() => finishRef.current(), 850);
    // finishRef is a stable ref object from useLatest.
  }, [finishRef]);

  useEffect(() => {
    if (phase !== "film") return;
    const timer = setTimeout(finish, 7000);
    return () => clearTimeout(timer);
  }, [phase, finish]);

  const letters = BRAND.split("");

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] overflow-hidden bg-black"
          exit={{ opacity: 0, filter: "blur(12px)" }}
          transition={{ duration: 0.85, ease: EASE }}
        >
          {phase === "preloader" && <Preloader onDone={() => setPhase("film")} />}

          {phase === "film" && (
            <>
              {/* scene 1 — the 3D decanter under studio light */}
              <Lazy3D
                className="absolute inset-0"
                interactive={false}
                autoRotate
                zoom={4.4}
                bloomIntensity={1.15}
                withSparkles={false}
                config={{
                  bottleColor: "#1c1c1f",
                  liquidColor: "#ea6e30",
                  capColor: "#c8c8cc",
                  accentColor: "#f7b477",
                }}
              />
              <EmberCanvas />
              <div className="intro-grain" />
              {/* vignette to pull focus center */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_35%,rgba(0,0,0,0.88)_100%)]" />

              {/* scene 2 — typography reveal */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.9, ease: EASE }}
                  className="mb-4 text-[10px] tracking-[0.6em] text-white/45 uppercase"
                >
                  The House of
                </motion.p>
                <h1
                  aria-label={BRAND}
                  style={{ perspective: "600px" }}
                  className="font-display flex text-[15vw] leading-none font-semibold text-white sm:text-[10vw] lg:text-[8rem]"
                >
                  {letters.map((ch, i) => (
                    <span
                      key={`${ch}-${i}`}
                      className="intro-letter"
                      style={{
                        animationDelay: `${0.7 + i * 0.075}s`,
                        textShadow: "0 0 40px rgba(234,110,48,0.45)",
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </h1>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1.5, duration: 1.0, ease: EASE }}
                  className="mt-6 h-px w-56 origin-center bg-gradient-to-r from-transparent via-[#ea6e30] to-transparent"
                />
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.8, duration: 0.9, ease: EASE }}
                  className="mt-5 text-[11px] tracking-[0.4em] text-champagne uppercase"
                >
                  Shop Smart · Live Better
                </motion.p>
              </div>

              {/* skip affordance */}
              <motion.button
                type="button"
                onClick={finish}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.0, duration: 0.6 }}
                className="absolute right-6 bottom-6 z-20 rounded-full border border-white/15 px-5 py-2.5 text-[11px] tracking-[0.2em] text-white/60 uppercase transition-colors hover:border-primary/60 hover:text-primary"
              >
                Skip intro
              </motion.button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
