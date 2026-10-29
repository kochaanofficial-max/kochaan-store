import Image from "next/image";

/**
 * Brand artwork comes from the attached KOCHAAN logo (one export, alpha-cut):
 *   /kochaan-nav.png   — full lockup: K + KOCHAAN wordmark, transparent (navbar)
 *   /kochaan-mark.png  — K only, a clean box that stops before the wordmark (sidebar)
 *   /kochaan-logo.png  — full lockup, transparent (footer, social)
 * Each file carries its own transparency, so the gold shows on any theme without
 * a black plate. LogoMark keeps `plaque` for surfaces that still want one.
 */

/** Full K + KOCHAAN lockup on a transparent background — height-driven, uncropped. */
export function LogoLockup({ className = "h-12" }: { className?: string }) {
  return (
    <Image
      src="/kochaan-nav.png"
      alt="KOCHAAN"
      width={720}
      height={455}
      priority
      className={`w-auto ${className}`}
    />
  );
}

export function LogoMark({
  className = "h-10",
  plaque = true,
}: {
  className?: string;
  /** Force the black plate on/off. Auto: plate only in light mode. */
  plaque?: boolean;
}) {
  return (
    <span
      className={[
        "relative block overflow-hidden",
        plaque ? "rounded-[3px] bg-black" : "",
        className,
      ].join(" ")}
    >
      <Image
        src="/kochaan-mark.png"
        alt=""
        width={720}
        height={340}
        // Contain, never cover: the K keeps its full silhouette at any height.
        className="h-full w-auto object-contain"
      />
    </span>
  );
}

/** Full lockup (K mark + KOCHAAN wordmark) — always presented on a dark plate. */
export function LogoFull({ className }: { className?: string }) {
  return (
    <span
      className={`relative block overflow-hidden rounded-[3px] bg-black ${className ?? ""}`}
      aria-hidden="true"
    >
      <Image
        src="/kochaan-logo.png"
        alt="KOCHAAN"
        width={1400}
        height={933}
        className="h-auto w-full"
      />
    </span>
  );
}

/** Gold serif wordmark for headings. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-display text-gold-gradient text-2xl font-semibold tracking-[0.14em] uppercase ${className}`}
    >
      Kochaan
    </span>
  );
}
