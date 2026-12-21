// Profile settings for every role: edit your name (email is display-only
// until email verification is implemented). Uses Better Auth updateUser.
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";
import { roleColors, roleLabels } from "@/data/dashboard";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary";

export default function ProfileForm() {
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user;

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Fill the form from the signed-in user
  useEffect(() => {
    if (user) setName(user.name || "");
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({ name: name.trim() });
      if (updateError) {
        setError(updateError.message || "Could not update your profile.");
        return;
      }
      await refetch(); // refresh session so the sidebar name updates too
      setSaved(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return <p className="text-muted">Loading your profile…</p>;

  const roleKey = ["buyer", "seller", "admin"].includes(user.role) ? user.role : "buyer";

  return (
    <form onSubmit={handleSubmit} className="max-w-[560px] rounded-[18px] border border-border bg-surface p-6" noValidate>
      <div className="mb-6 flex items-center gap-4">
        {user.image ? (
          <img src={user.image} alt="" className="h-16 w-16 flex-none rounded-full object-cover" />
        ) : (
          <span style={{ background: roleColors[roleKey] }} className="grid h-16 w-16 flex-none place-items-center rounded-full text-xl font-extrabold text-white">
            {getInitials(user.name || "User")}
          </span>
        )}
        <div>
          <b className="block text-lg">{user.name}</b>
          <span className="inline-block rounded-full bg-surface2 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-muted">
            {roleLabels[roleKey]}
          </span>
          {user.createdAt && (
            <span className="mt-1 block text-[13px] font-semibold text-muted">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="profile-name" className="mb-1.5 block text-sm font-bold">Full name</label>
        <input id="profile-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} placeholder="Your name" autoComplete="name" className={inputClass} />
      </div>

      <div className="mb-5">
        <label htmlFor="profile-email" className="mb-1.5 block text-sm font-bold">Email</label>
        <input id="profile-email" type="email" value={user.email} readOnly className={`${inputClass} bg-surface2 text-muted`} />
        <small className="font-semibold text-muted">Email change will be available after email verification is set up.</small>
      </div>

      {error && <p className="mb-3.5 text-sm font-semibold text-[#d92d20]">{error}</p>}
      {saved && <p className="mb-3.5 text-sm font-semibold text-green">Profile updated.</p>}

      <Button type="submit" disabled={saving || name.trim() === (user.name || "")}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
