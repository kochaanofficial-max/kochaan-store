import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import type { HomeProduct } from "@/types/home";

export const metadata = { title: "Search" };

const SUGGESTIONS = ["Oud", "Attar", "Rose", "Extrait"] as const;

function haystack(p: {
  name: string;
  subtitle: string | null;
  description: string;
  category: string;
  concentration: string;
  tags: string | null;
  notesTop: string | null;
  notesHeart: string | null;
  notesBase: string | null;
}) {
  return [
    p.name,
    p.subtitle,
    p.description,
    p.category,
    p.concentration,
    p.tags,
    p.notesTop,
    p.notesHeart,
    p.notesBase,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();

  const products = query
    ? await prisma.product.findMany({ where: { isActive: true } })
    : [];

  const results = query ? products.filter((p) => haystack(p).includes(query)) : [];

  const serialize = (p: (typeof products)[number]): HomeProduct => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    sizeMl: p.sizeMl,
    priceCents: p.priceCents,
    compareAtCents: p.compareAtCents,
    stock: p.stock,
    imageKey: p.imageKey,
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:py-16">
      <p className="kicker">Search</p>
      <h1 className="display-lg mt-7">Find a fragrance.</h1>

      <form action="/search" method="get" className="mt-8 flex max-w-xl gap-2">
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Oud, rose, attar, smoky…"
          aria-label="Search fragrances"
          className="field min-w-0 flex-1"
          autoComplete="off"
        />
        <button type="submit" className="btn-gold shrink-0 px-7">
          <SearchIcon className="mr-2 inline size-4" aria-hidden="true" />
          Search
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="font-mono text-[9px] tracking-[0.2em] text-faint uppercase">
          Try
        </span>
        {SUGGESTIONS.map((s) => (
          <Link
            key={s}
            href={`/search?q=${encodeURIComponent(s)}`}
            className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase underline underline-offset-4 transition-colors hover:text-gold"
          >
            {s}
          </Link>
        ))}
      </div>

      {!query ? (
        <p className="mt-12 border-y border-line py-16 text-center text-sm text-muted">
          Type a note, a family or a mood — “smoky”, “rose”, “attar”.
        </p>
      ) : results.length === 0 ? (
        <div className="mt-12 border-y border-line py-16 text-center">
          <p className="text-sm text-muted">
            Nothing matches “{q.trim()}”. Try a family or note instead.
          </p>
          <Link href="/shop" className="btn-gold mt-6">
            Browse the collection
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-10 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            {results.length} result{results.length === 1 ? "" : "s"} for “{q.trim()}”
          </p>
          <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((p) => (
              <ProductCard key={p.id} product={serialize(p)} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
