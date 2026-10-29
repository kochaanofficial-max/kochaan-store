import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/money";
import type { Product } from "@prisma/client";

/**
 * CSS-drawn bottle used only when a product has no photography yet.
 * Built from tokens so it flips with the theme instead of hardcoding a
 * near-black gradient that would disappear on the ivory background.
 */
export function BottleGlyph({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(180deg, var(--sunken) 0%, var(--card) 100%)",
      }}
    >
      {/* soft gold pool of light under the bottle */}
      <div
        className="pointer-events-none absolute bottom-0 h-24 w-40 blur-2xl"
        style={{ background: "var(--gold-soft)" }}
      />
      <div className="relative mb-6">
        {/* cap */}
        <div
          className="mx-auto h-6 w-7 rounded-t-[2px]"
          style={{
            background:
              "linear-gradient(160deg, var(--gold-grad-2), var(--gold-grad-1) 55%, var(--gold-grad-3))",
          }}
        />
        {/* neck */}
        <div className="mx-auto h-3 w-4" style={{ background: "var(--line-strong)" }} />
        {/* body */}
        <div
          className="h-32 w-16 rounded-b-[6px] border"
          style={{
            borderColor: "var(--line-strong)",
            background:
              "linear-gradient(160deg, var(--surface) 0%, var(--sunken) 60%, var(--card) 100%)",
          }}
        >
          {/* label plate */}
          <div
            className="mx-auto mt-8 h-9 w-9 rounded-full"
            style={{
              background:
                "linear-gradient(140deg, var(--gold-grad-2), var(--gold-grad-1) 50%, var(--gold-grad-3))",
              opacity: 0.9,
            }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Real product photography (public/products/*.jpg) with the drawn bottle as
 * a graceful fallback, so every surface — card, PDP, cart, wishlist, admin —
 * shows the same shot for a given product.
 */
export function ProductImage({
  imageKey,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: {
  imageKey?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!imageKey) return <BottleGlyph className={className} />;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={imageKey}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}

export type CardProduct = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "subtitle"
  | "category"
  | "sizeMl"
  | "priceCents"
  | "compareAtCents"
  | "stock"
  | "imageKey"
>;

/**
 * Catalog card matching the reference layout: image, vendor line, title,
 * price, then a full-width action that surfaces sold-out state.
 */
export function ProductCard({ product }: { product: CardProduct }) {
  const soldOut = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 5;

  return (
    <div className="card card-hover group flex h-full flex-col">
      <Link href={`/product/${product.slug}`} className="relative block">
        {product.compareAtCents && product.compareAtCents > product.priceCents && (
          <span
            className="absolute top-3 left-3 z-10 px-2 py-1 text-[9px] font-bold tracking-[0.16em] uppercase"
            style={{
              background: "var(--gold)",
              color: "var(--gold-fg)",
            }}
          >
            Sale
          </span>
        )}
        {soldOut && (
          <span className="absolute top-3 left-3 z-10 border border-line bg-card px-2 py-1 text-[9px] font-bold tracking-[0.16em] text-faint uppercase">
            Sold out
          </span>
        )}
        <ProductImage
          imageKey={product.imageKey}
          alt={product.name}
          className="h-64 w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-bold tracking-[0.22em] text-faint uppercase">
          KOCHAAN · {product.category}
        </p>
        <h3 className="font-display mt-2 text-xl font-semibold">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-gold">
            {product.name}
          </Link>
        </h3>
        {product.subtitle && (
          <p className="mt-1 text-xs text-muted">{product.subtitle}</p>
        )}

        <div className="mt-3 flex items-baseline gap-2">
          <p className="text-sm font-bold text-gold">{formatPrice(product.priceCents)}</p>
          {product.compareAtCents && product.compareAtCents > product.priceCents && (
            <p className="text-xs text-faint line-through">
              {formatPrice(product.compareAtCents)}
            </p>
          )}
          <span className="ml-auto text-[10px] text-faint">{product.sizeMl} ml</span>
        </div>

        {low && (
          <p className="mt-2 text-[11px] font-bold text-gold">
            Only {product.stock} left
          </p>
        )}

        <Link
          href={`/product/${product.slug}`}
          className={`mt-5 block w-full py-3 text-center text-[11px] font-bold tracking-[0.18em] uppercase transition-colors ${
            soldOut
              ? "cursor-not-allowed border border-line text-faint"
              : "btn-gold"
          }`}
        >
          {soldOut ? "Sold Out" : "Add to Cart"}
        </Link>
      </div>
    </div>
  );
}
