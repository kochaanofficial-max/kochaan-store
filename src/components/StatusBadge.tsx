export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "PAID" || status === "DELIVERED"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : status === "PENDING"
        ? "border-white/20 bg-white/5 text-white/60"
        : status === "CANCELLED" || status === "REFUNDED"
          ? "border-red-500/40 bg-red-500/10 text-red-300"
          : "border-primary/40 bg-primary/10 text-primary";
  return (
    <span
      className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${tone}`}
    >
      {status}
    </span>
  );
}
