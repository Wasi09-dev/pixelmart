// Admin user list: change role (buyer/seller/admin) and ban/unban users.
// All calls go through lib/api.js; the server re-checks the admin JWT.
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getUsers, setUserBanned, updateUserRole } from "@/lib/api";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

const ROLES = ["buyer", "seller", "admin"];
const roleBadgeClass = {
  buyer: "bg-[#e9e4ff] text-[#4529d6] dark:bg-[#2a2154] dark:text-[#c9bcff]",
  seller: "bg-[#ffe7e0] text-[#c53a1c] dark:bg-[#3d2119] dark:text-[#ffb59f]",
  admin: "bg-[#141527] text-white dark:bg-[#f2f3fa] dark:text-[#141527]",
};

export default function UsersList() {
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toBan, setToBan] = useState(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  function replaceUser(updated) {
    setUsers((prev) => prev.map((u) => (String(u._id) === String(updated._id) ? { ...u, ...updated } : u)));
  }

  async function handleRoleChange(user, newRole) {
    setError("");
    setBusyId(String(user._id));
    try {
      const updated = await updateUserRole(user._id, newRole);
      replaceUser(updated);
    } catch (err) {
      setError(err.message || "Could not change role.");
      // dropdown is controlled by state below, so it snaps back on failure
    } finally {
      setBusyId("");
    }
  }

  async function handleBanConfirm() {
    if (!toBan) return;
    setError("");
    setBusyId(String(toBan._id));
    try {
      const updated = await setUserBanned(toBan._id, true);
      replaceUser(updated);
      setToBan(null);
    } catch (err) {
      setError(err.message || "Could not ban this user.");
      setToBan(null);
    } finally {
      setBusyId("");
    }
  }

  async function handleUnban(user) {
    setError("");
    setBusyId(String(user._id));
    try {
      const updated = await setUserBanned(user._id, false);
      replaceUser(updated);
    } catch (err) {
      setError(err.message || "Could not unban this user.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <p className="text-muted">Loading users…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load users</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  return (
    <>
      {error && <p className="mb-4 text-sm font-semibold text-[#d92d20]">{error}</p>}

      <div className="overflow-hidden rounded-[18px] border border-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">User</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Role</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Status</th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = String(user._id) === String(currentUserId);
                const busy = busyId === String(user._id);
                return (
                  <tr key={user._id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img src={user.image} alt="" className="h-10 w-10 flex-none rounded-full object-cover" />
                        ) : (
                          <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-primary text-sm font-extrabold text-white">
                            {getInitials(user.name || "User")}
                          </span>
                        )}
                        <div className="min-w-0">
                          <b className="block truncate">{user.name || "Unnamed user"}{isSelf && <span className="text-muted"> (you)</span>}</b>
                          <span className="block truncate text-muted">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={cn("inline-block rounded-full px-2.5 py-[3px] text-xs font-extrabold capitalize", roleBadgeClass[user.role])}>
                          {user.role}
                        </span>
                        <select
                          aria-label={`Change role for ${user.email}`}
                          value={user.role}
                          disabled={busy || isSelf}
                          onChange={(e) => handleRoleChange(user, e.target.value)}
                          className="rounded-[10px] border border-border bg-surface px-2 py-1.5 text-sm font-semibold outline-none focus:border-primary disabled:opacity-50"
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role}>{role}</option>
                          ))}
                        </select>
                      </div>
                      {isSelf && <span className="mt-1 block text-xs text-muted">You can't change your own role</span>}
                    </td>
                    <td className="px-4 py-3">
                      {user.banned ? (
                        <span className="inline-block rounded-full bg-[#fee4e2] px-2.5 py-[3px] text-xs font-extrabold text-[#b42318] dark:bg-[#3d1714] dark:text-[#fda29b]">Banned</span>
                      ) : (
                        <span className="inline-block rounded-full bg-[#dcf5ea] px-2.5 py-[3px] text-xs font-extrabold text-[#067647] dark:bg-[#0c3527] dark:text-[#6ce9b8]">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {user.banned ? (
                        <button type="button" disabled={busy || isSelf} onClick={() => handleUnban(user)} className="rounded-[10px] border border-border bg-surface px-[14px] py-2 text-sm font-bold hover:border-primary hover:text-primary disabled:opacity-50">
                          {busy ? "Working…" : "Unban"}
                        </button>
                      ) : (
                        <button type="button" disabled={busy || isSelf} onClick={() => setToBan(user)} className="rounded-[10px] bg-coral px-[14px] py-2 text-sm font-bold text-white hover:brightness-105 disabled:opacity-50">
                          {busy ? "Working…" : "Ban"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {users.length === 0 && <p className="py-8 text-center text-muted">No users yet.</p>}

      {/* Ban confirmation dialog (design modal style) */}
      {toBan && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[rgba(10,10,22,0.62)] p-[18px] backdrop-blur-[4px]" role="alertdialog" aria-modal="true" aria-label="Ban user">
          <div className="w-[min(440px,100%)] overflow-hidden rounded-[22px] bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <strong>Ban user</strong>
              <button type="button" onClick={() => setToBan(null)} aria-label="Close" className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] border border-border bg-surface text-lg">✕</button>
            </div>
            <div className="px-6 py-6">
              <p className="text-muted">
                Ban <b className="text-foreground">{toBan.name || toBan.email}</b>? They will be signed out immediately and
                cannot use their account until you unban them.
              </p>
              <div className="mt-6 flex gap-3">
                <button type="button" onClick={() => setToBan(null)} className="flex-1 rounded-xl border border-border bg-surface px-5 py-[11px] text-[15px] font-bold hover:border-primary hover:text-primary">
                  Cancel
                </button>
                <button type="button" onClick={handleBanConfirm} disabled={busyId === String(toBan._id)} className="flex-1 rounded-xl bg-coral px-5 py-[11px] text-[15px] font-bold text-white hover:brightness-105 disabled:opacity-50">
                  {busyId === String(toBan._id) ? "Banning…" : "Yes, ban"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
