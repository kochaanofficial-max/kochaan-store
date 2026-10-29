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
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="font-display mt-6 text-4xl font-semibold md:text-5xl">
        The atelier <span className="text-gold-gradient">stumbled</span>
      </h1>
      <p className="mt-5 text-sm leading-8 text-muted">
        An unexpected error occurred. Nothing in your bag was lost — retry, or head back to
        the collection.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-4">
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
