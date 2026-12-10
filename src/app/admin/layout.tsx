import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { LogoMark } from "@/components/Brand";
import { AdminNav } from "./AdminNav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 md:flex-row">
      <aside className="card h-fit w-full p-5 md:sticky md:top-40 md:w-60">
        <Link href="/admin" className="flex items-center gap-2.5">
          <LogoMark className="h-7" plaque={false} />
          <span className="text-[10px] font-bold tracking-[0.3em] text-muted uppercase">
            Backoffice
          </span>
        </Link>

        <div className="mt-6">
          <AdminNav />
        </div>

        <div className="mt-6 border-t border-line pt-4">
          <p className="truncate text-xs text-faint" title={admin.email ?? undefined}>
            {admin.name ?? admin.email}
          </p>
          <Link href="/" className="mt-2 block text-xs text-gold hover:underline">
            ← Back to store
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
