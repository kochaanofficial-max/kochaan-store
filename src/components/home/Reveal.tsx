"use client";

import { motion } from "framer-motion";

/** Shared easing — matches the intro sequence's cubic-bezier. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * whileInView reveal wrapper: fade + rise, once per mount.
 * `delay` staggers siblings within the same viewport batch.
 */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.85, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
