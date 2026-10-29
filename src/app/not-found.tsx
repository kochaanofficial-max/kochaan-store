import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-24 text-center">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 40%, var(--gold-soft), transparent 70%)",
        }}
      />
      <div className="relative">
        <p className="eyebrow">404</p>
        <h1 className="font-display mt-6 text-5xl font-semibold md:text-7xl">
          This page has <span className="text-gold-gradient">evaporated</span>
        </h1>
        <div className="gold-rule mx-auto mt-8 w-40" />
        <p className="mx-auto mt-6 max-w-md text-sm leading-8 text-muted">
          The link is old or the composition was retired. The collection, however, is
          waiting.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-gold">
            Back home
          </Link>
          <Link href="/shop" className="btn-outline">
            Shop the collection
          </Link>
        </div>
      </div>
    </main>
  );
}
