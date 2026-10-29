import Image from "next/image";

/**
 * Brand artwork comes from the attached KOCHAAN logo:
 *   /kochaan-mark.png — K + leaves only (navbar, sidebar)
 *   /kochaan-logo.png — full lockup with wordmark (footer, social)
 * Both sit on an opaque black plate. Screen blending drops that plate on the
 * obsidian theme, but on ivory it would erase the gold — so light mode keeps
 * the mark inside a black plaque, which reads as an intentional enamel badge.
 */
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
      style={{ aspectRatio: "57 / 49" }}
      aria-hidden="true"
    >
      <Image
        src="/kochaan-mark.png"
        alt=""
        width={1140}
        height={980}
        className={plaque ? "h-full w-full object-cover" : "h-full w-full object-cover mix-blend-screen"}
        style={{ objectPosition: "center" }}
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
