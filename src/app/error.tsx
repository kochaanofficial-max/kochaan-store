"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Route-level error boundary: keeps the shell, explains, offers a retry. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-24 lg:py-32">
      <p className="kicker">Something went wrong</p>
      <h1 className="display-hero mt-8 max-w-3xl">The atelier stumbled.</h1>
      <p className="mt-8 max-w-md text-sm leading-8 text-muted">
        An unexpected error occurred. Nothing in your case was lost — try again,
        or head back to the collection.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button type="button" onClick={reset} className="btn-gold">
          Try again
        </button>
        <Link href="/" className="btn-outline">
          Back home
        </Link>
      </div>
    </main>
  );
}
