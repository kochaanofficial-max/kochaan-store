import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { LogoMark } from "@/components/Brand";

export const metadata = { title: "Admin" };

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 md:flex-row">
      <aside className="h-fit w-full rounded-2xl border border-white/10 bg-[#0d0d0f] p-5 md:sticky md:top-28 md:w-56">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-6 rounded" />
          <span className="text-[10px] font-bold tracking-[0.3em] text-white/50 uppercase">
            Backoffice
          </span>
        </div>
        <nav className="mt-6 flex gap-1 md:flex-col">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-white/60 transition-colors hover:bg-white/6 hover:text-white"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-white/10 pt-4">
          <p className="truncate text-xs text-white/40" title={admin.email ?? undefined}>
            {admin.name ?? admin.email}
          </p>
          <Link href="/" className="mt-2 block text-xs text-primary hover:underline">
            ← Back to store
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
