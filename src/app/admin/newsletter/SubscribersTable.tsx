"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

interface AdminSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export function SubscribersTable({
  subscribers,
}: {
  subscribers: AdminSubscriber[];
}) {
  const router = useRouter();
  const [removing, setRemoving] = useState<string | null>(null);

  async function remove(s: AdminSubscriber) {
    if (!window.confirm(`Remove ${s.email} from the list?`)) return;
    setRemoving(s.id);
    try {
      const res = await fetch(`/api/admin/newsletter?id=${s.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        toast.success(`${s.email} removed`);
        router.refresh();
      } else {
        toast.error(data.message ?? "Could not remove the subscriber");
      }
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="card mt-8 overflow-x-auto">
      <table className="w-full min-w-xl text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[10px] font-bold tracking-[0.16em] text-faint uppercase">
            <th className="px-5 py-4">Email</th>
            <th className="px-5 py-4">Subscribed</th>
            <th className="px-5 py-4" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {subscribers.length === 0 && (
            <tr>
              <td colSpan={3} className="px-5 py-8 text-muted">
                No subscribers yet — the footer form feeds this list.
              </td>
            </tr>
          )}
          {subscribers.map((s) => (
            <tr key={s.id}>
              <td className="px-5 py-4">
                <a
                  href={`mailto:${s.email}`}
                  className="font-semibold transition-colors hover:text-gold"
                >
                  {s.email}
                </a>
              </td>
              <td className="px-5 py-4 text-xs text-muted">
                {new Date(s.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </td>
              <td className="px-5 py-4 text-right">
                <button
                  type="button"
                  disabled={removing === s.id}
                  aria-label={`Remove ${s.email}`}
                  onClick={() => void remove(s)}
                  className="text-faint transition-colors hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="size-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
