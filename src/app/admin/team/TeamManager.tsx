"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Role } from "@prisma/client";

interface Person {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  createdAt: string;
}

interface Customer {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
}

const ROLE_OPTIONS: Role[] = ["ADMIN", "STAFF", "CUSTOMER"];

export function TeamManager({
  people,
  customers,
  selfId,
  canManage,
}: {
  people: Person[];
  customers: Customer[];
  selfId: string;
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [roles, setRoles] = useState<Record<string, Role>>(
    Object.fromEntries(people.map((p) => [p.id, p.role])),
  );
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("STAFF");

  async function changeRole(
    payload: { userId?: string; email?: string; role: Role },
    label: string,
  ) {
    if (!canManage) {
      toast.error("Only an owner can change roles");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not change role");
        if (payload.userId) {
          const original = people.find((p) => p.id === payload.userId)?.role;
          if (original) setRoles((prev) => ({ ...prev, [payload.userId!]: original }));
        }
        return;
      }
      toast.success(label);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function promoteByEmail(e: FormEvent) {
    e.preventDefault();
    const email = inviteEmail.trim();
    if (!email) {
      toast.error("Enter the email of an existing account");
      return;
    }
    await changeRole({ email, role: inviteRole }, `${email} → ${inviteRole}`);
    setInviteEmail("");
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="card p-6">
        <h2 className="font-display text-xl font-semibold">Current team</h2>
        <p className="mt-1 text-xs text-muted">
          {canManage
            ? "Change a role to give or remove backoffice access"
            : "Only an owner can change roles — this view is read-only"}
        </p>

        <div className="mt-5 space-y-3">
          {people.length === 0 && <p className="text-sm text-muted">No team members yet.</p>}
          {people.map((p) => {
            const isSelf = p.id === selfId;
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 first:border-t-0 first:pt-0"
              >
                <div className="min-w-48 flex-1">
                  <p className="text-sm font-bold">
                    {p.name ?? "—"}
                    {isSelf && <span className="ml-2 text-xs font-normal text-faint">(you)</span>}
                  </p>
                  <p className="text-xs text-muted">{p.email}</p>
                </div>

                <p className="text-xs text-faint">
                  Joined{" "}
                  {new Date(p.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>

                <label className="flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-wider text-faint uppercase">
                    Role
                  </span>
                  <select
                    value={roles[p.id] ?? p.role}
                    disabled={!canManage || isSelf || busy}
                    onChange={(e) => {
                      const role = e.target.value as Role;
                      setRoles((prev) => ({ ...prev, [p.id]: role }));
                      void changeRole({ userId: p.id, role }, `${p.email} → ${role}`);
                    }}
                    aria-label={`Role for ${p.email}`}
                    className="field !px-3 !py-1.5 text-xs"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                {isSelf && (
                  <span className="text-[10px] text-faint">You cannot change your own role</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-display text-xl font-semibold">Add an existing account</h2>
          <p className="mt-1 text-xs text-muted">
            Promote a customer who already has an account to staff or owner
          </p>
          <form onSubmit={promoteByEmail} className="mt-4 space-y-3">
            <label className="block">
              <span className="eyebrow">Email</span>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@example.com"
                aria-label="Email to add to the team"
                className="field mt-2"
              />
            </label>
            <label className="block">
              <span className="eyebrow">Role</span>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Role)}
                aria-label="Role for the account"
                className="field mt-2"
              >
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Owner (ADMIN)</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={!canManage || busy}
              className="btn-gold w-full px-5 py-3 text-xs"
            >
              {canManage ? "Give backoffice access" : "Only an owner can do this"}
            </button>
          </form>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-xl font-semibold">Recent customers</h2>
          <p className="mt-1 text-xs text-muted">Latest 20 accounts — promote one to staff</p>
          <ul className="mt-4 space-y-3">
            {customers.length === 0 && (
              <li className="text-sm text-muted">No customer accounts yet.</li>
            )}
            {customers.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-40">
                  <p className="text-sm font-semibold">{c.name ?? "—"}</p>
                  <p className="text-xs text-muted">{c.email}</p>
                </div>
                <button
                  type="button"
                  disabled={!canManage || busy}
                  onClick={() => void changeRole({ userId: c.id, role: "STAFF" }, `${c.email} → STAFF`)}
                  className="rounded-full border border-line px-4 py-1.5 text-xs font-bold text-muted transition-colors hover:border-gold hover:text-gold"
                >
                  Make staff
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
