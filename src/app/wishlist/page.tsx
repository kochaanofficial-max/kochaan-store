import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { WishlistButton } from "@/components/WishlistButton";
import { ProductCard } from "@/components/ProductCard";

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
      <p className="eyebrow">Saved</p>
      <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
        Your <span className="text-gold-gradient">Wishlist</span>
      </h1>
      <p className="mt-3 text-sm text-muted">
        {items.length} saved composition{items.length === 1 ? "" : "s"}
      </p>

      {items.length === 0 ? (
        <div className="card mt-14 p-14 text-center">
          <p className="text-sm text-muted">
            Nothing saved yet. Tap the heart on any fragrance to keep it here.
          </p>
          <Link href="/shop" className="btn-gold mt-7">
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <div key={p.id} className="relative">
              <ProductCard product={p} />
              <div className="absolute top-4 right-4 z-20">
                <WishlistButton
                  productId={p.id}
                  initialSaved
                  signedIn
                  className="size-9 bg-card backdrop-blur"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <p className="mt-8 text-xs text-faint">
          Total value ·{" "}
          <span className="font-bold text-gold">
            {formatPrice(items.reduce((s, p) => s + p.priceCents, 0))}
          </span>
        </p>
      )}
    </main>
  );
}
