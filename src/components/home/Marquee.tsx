const WORDS = [
  "Oud",
  "Taif Rose",
  "Attar",
  "Extrait",
  "Saffron",
  "Sandalwood",
  "Amber",
  "Musk",
  "Bergamot",
  "Leather",
] as const;

/**
 * Infinite brand marquee — pure CSS (no JS animation), duplicated track so
 * the loop is seamless. Pauses under prefers-reduced-motion (globals.css).
 * Server component: renders fine without client JS.
 */
export function Marquee() {
  const track = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {WORDS.map((w) => (
        <span
          key={w}
          className="flex items-center gap-10 text-sm font-semibold tracking-[0.35em] whitespace-nowrap text-white/25 uppercase"
        >
          {w}
          <span className="size-1 rounded-full bg-primary/60" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden border-y border-white/8 bg-[#0a0a0b] py-5">
      <div className="flex w-max marquee-wrap">
        {track}
        {track}
      </div>
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0a0a0b] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0a0a0b] to-transparent" />
    </div>
  );
}
