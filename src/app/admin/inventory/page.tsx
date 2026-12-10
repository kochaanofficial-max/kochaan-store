import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { InventoryManager } from "./InventoryManager";

export const dynamic = "force-dynamic";

const LOW_STOCK = 5;

const FILTERS = [
  { key: "all", label: "All" },
  { key: "low", label: "Low stock" },
  { key: "out", label: "Sold out" },
  { key: "hidden", label: "Hidden" },
];

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter = "all" } = await searchParams;

  const products = await prisma.product.findMany({
    orderBy: [{ stock: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      category: true,
      stock: true,
      priceCents: true,
      isActive: true,
    },
  });

  const live = products.filter((p) => p.isActive);
  const low = live.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK);
  const out = products.filter((p) => p.stock === 0);
  const hidden = products.filter((p) => !p.isActive);

  const units = live.reduce((n, p) => n + p.stock, 0);
  const retail = live.reduce((n, p) => n + p.stock * p.priceCents, 0);

  const rows =
    filter === "low" ? low : filter === "out" ? out : filter === "hidden" ? hidden : products;

  const countFor = (key: string) =>
    key === "low"
      ? low.length
      : key === "out"
        ? out.length
        : key === "hidden"
          ? hidden.length
          : products.length;

  const stats = [
    { label: "Live compositions", value: String(live.length) },
    { label: "Units in stock", value: String(units) },
    { label: "Stock at retail", value: formatPrice(retail) },
    { label: "Needs attention", value: String(low.length + out.length) },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Backoffice</p>
          <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Inventory</h1>
          <p className="mt-1.5 text-sm text-muted">
            {products.length} records · restock, correct or hide a composition without leaving the
            page
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/api/admin/inventory?format=csv" className="btn-outline px-5 py-2.5 text-xs">
            Export CSV
          </a>
          <Link href="/shop" className="btn-outline px-5 py-2.5 text-xs">
            View storefront →
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-faint uppercase">
              {s.label}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold text-gold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/inventory" : `/admin/inventory?filter=${f.key}`}
            className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
              filter === f.key
                ? "border-gold bg-gold-soft text-gold"
                : "border-line text-muted hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
            <span className="ml-1.5 text-faint">{countFor(f.key)}</span>
          </Link>
        ))}
      </div>

      <InventoryManager products={rows} />
    </div>
  );
}
