export const KMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="k-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e8e8ec" />
        <stop offset="0.5" stopColor="#c0c0c4" />
        <stop offset="1" stopColor="#8f8f96" />
      </linearGradient>
      <linearGradient id="k-ember" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f7b477" />
        <stop offset="1" stopColor="#ea6e30" />
      </linearGradient>
    </defs>
    {/* angular K: ember arm + silver diagonal */}
    <path d="M7 5 L13 5 L13 35 L7 35 Z" fill="url(#k-silver)" />
    <path d="M15 20 L26 5 L34 5 L21 21 L34 35 L25 35 Z" fill="url(#k-ember)" />
  </svg>
);

export const Wordmark = ({ compact = false }: { compact?: boolean }) => (
  <span className="flex items-baseline gap-0.5 font-display text-2xl font-semibold tracking-wide">
    <span className="text-white">KOCH</span>
    <KMark className="h-4 w-4 self-center" />
    <span className="text-champagne">AAN</span>
    {!compact && (
      <span className="ml-3 hidden text-[9px] font-bold tracking-[0.3em] text-white/40 uppercase md:block">
        Shop Smart · Live Better
      </span>
    )}
  </span>
);
