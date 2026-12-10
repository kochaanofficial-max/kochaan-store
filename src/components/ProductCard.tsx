import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/money";
import type { Product } from "@prisma/client";

/**
 * CSS-drawn bottle used only when a product has no photography yet.
 * Built from tokens so it flips with the theme.
 */
export function BottleGlyph({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden ${className}`}
      style={{
        background: "linear-gradient(180deg, var(--sunken) 0%, var(--card) 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute bottom-0 h-24 w-40 blur-2xl"
        style={{ background: "var(--gold-soft)" }}
      />
      <div className="relative mb-6">
        <div
          className="mx-auto h-6 w-7 rounded-t-[1px]"
          style={{
            background:
              "linear-gradient(160deg, var(--gold-grad-2), var(--gold-grad-1) 55%, var(--gold-grad-3))",
          }}
        />
        <div className="mx-auto h-3 w-4" style={{ background: "var(--line-strong)" }} />
        <div
          className="h-32 w-16 rounded-b-[2px] border"
          style={{
            borderColor: "var(--line-strong)",
            background:
              "linear-gradient(160deg, var(--surface) 0%, var(--sunken) 60%, var(--card) 100%)",
          }}
        >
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
 * Real product photography with the drawn bottle as a graceful fallback,
 * so every surface shows the same shot for a given product.
 */
export function ProductImage({
  imageKey,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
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
 * Catalogue entry: a framed plate with a caption band, then a hairline
 * meta row — name, price and edition line. No shadow, no pills.
 */
export function ProductCard({ product }: { product: CardProduct }) {
  const soldOut = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 5;
  const onSale =
    Boolean(product.compareAtCents) && product.compareAtCents! > product.priceCents;

  return (
    <article className="group">
      <Link href={`/product/${product.slug}`} aria-label={product.name} className="block">
        <div className="relative overflow-hidden border border-line bg-sunken">
          <ProductImage
            imageKey={product.imageKey}
            alt={product.name}
            className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]"
          />

          <span className="absolute top-0 left-0 bg-background/90 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-muted uppercase backdrop-blur-sm">
            {product.category} · {product.sizeMl} ml
          </span>

          {onSale && !soldOut && (
            <span className="absolute top-0 right-0 bg-gold px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-gold-fg uppercase">
              Sale
            </span>
          )}

          {soldOut && (
            <span className="absolute bottom-0 left-0 bg-ink px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-background uppercase">
              Sold out
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <h3 className="font-display text-xl leading-tight font-medium transition-colors group-hover:text-gold">
            {product.name}
          </h3>
          <p className="font-mono text-[11px] tracking-[0.04em] whitespace-nowrap tabular-nums">
            {formatPrice(product.priceCents)}
          </p>
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-6 text-muted">
          {product.subtitle ?? `KOCHAAN · ${product.category}`}
        </p>

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] tracking-[0.18em] text-faint uppercase">
            {soldOut
              ? "Restocking"
              : low
                ? `Only ${product.stock} left`
                : "Numbered edition"}
          </span>
          <span className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase underline underline-offset-4 transition-colors group-hover:text-gold">
            Discover
          </span>
        </div>
      </Link>
    </article>
  );
}
