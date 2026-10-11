import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { WishlistButton } from "@/components/WishlistButton";

export const metadata = { title: "Your Wishlist" };

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/account?callbackUrl=/wishlist");

  const rows = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { product: true },
  });
  const items = rows.map((r) => r.product).filter((p) => p.isActive);

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        Your <span className="text-gradient">Wishlist</span>
      </h1>
      <p className="mt-3 text-sm text-white/45">
        {items.length} saved composition{items.length === 1 ? "" : "s"}
      </p>

      {items.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-white/10 bg-[#0d0d0f] p-12 text-center">
          <p className="text-sm text-white/55">
            Nothing saved yet. Tap the ♡ on any fragrance to keep it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-primary px-8 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="card-lift group rounded-2xl border border-white/10 bg-[#0d0d0f] p-6"
            >
              <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-b from-white/6 to-transparent">
                <div
                  className="h-36 w-14 rounded-b-md rounded-t-sm border border-white/15"
                  style={{ background: "linear-gradient(160deg,#1c1c1f,#0a0a0b)" }}
                >
                  <div className="mx-auto mt-20 h-11 w-6 rounded-b-sm" style={{ background: "#d96a2a" }} />
                </div>
              </div>
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.25em] text-white/35 uppercase">
                    {p.category} · {p.sizeMl} ml
                  </p>
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-display mt-1 text-xl font-semibold hover:text-primary"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-white/45">{p.subtitle}</p>
                </div>
                <WishlistButton productId={p.id} initialSaved signedIn className="shrink-0" />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-bold text-primary">{formatPrice(p.priceCents)}</p>
                {p.stock === 0 ? (
                  <span className="text-[11px] font-bold text-red-400">Sold out</span>
                ) : (
                  <Link
                    href={`/product/${p.slug}`}
                    className="rounded-full border border-white/15 px-4 py-1.5 text-[11px] font-bold text-white/70 transition-colors hover:border-primary/60 hover:text-primary"
                  >
                    View
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
