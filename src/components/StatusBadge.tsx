export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "PAID" || status === "DELIVERED"
      ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300"
      : status === "PENDING"
        ? "border-line bg-sunken text-muted"
        : status === "CANCELLED" || status === "REFUNDED"
          ? "border-red-600/40 bg-red-600/10 text-red-700 dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-300"
          : "border-gold/50 bg-gold-soft text-gold";
  return (
    <span
      className={`mt-1 inline-block border px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase ${tone}`}
    >
      {status}
    </span>
  );
}
