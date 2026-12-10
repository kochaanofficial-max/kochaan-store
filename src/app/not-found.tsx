import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-24 lg:py-32">
      <p className="kicker">404 — Page</p>
      <h1 className="display-hero mt-8 max-w-3xl">This page has evaporated.</h1>
      <p className="mt-8 max-w-md text-sm leading-8 text-muted">
        The link is old or the composition was retired. The collection,
        however, is waiting.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
        <Link href="/" className="link-cta">
          Back home →
        </Link>
        <Link href="/shop" className="link-cta text-muted">
          Shop the collection →
        </Link>
      </div>
    </main>
  );
}
