// Dashboard frame: sidebar + main area, with a role guard.
// - Not signed in         -> /login
// - Wrong role dashboard  -> that user's own dashboard
// Each role has its own layout file passing its own nav items here.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/data/home";
import { roleColors, roleLabels } from "@/data/dashboard";
import { cn } from "@/lib/utils";

const ROLES = ["buyer", "seller", "admin"];

// Old users may still have role "customer" in MongoDB - treat them as buyer.
function getUserRole(user) {
  return ROLES.includes(user?.role) ? user.role : "buyer";
}

export default function DashboardShell({ role, navItems, children }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [activeNav, setActiveNav] = useState(0);

  const user = session?.user;
  const userRole = getUserRole(user);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
    } else if (userRole !== role) {
      router.replace(`/dashboard/${userRole}`);
    }
  }, [isPending, user, userRole, role, router]);

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  if (isPending || !user || userRole !== role) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-center text-muted">
        Loading your dashboard…
      </main>
    );
  }

  return (
    <main className="mx-auto w-[min(1240px,100%-40px)] py-10">
      <div className="overflow-hidden rounded-[22px] border border-border bg-surface shadow-card">
        <div className="flex flex-wrap items-center gap-3.5 border-b border-border px-5 py-3.5">
          <strong className="text-[17px]">Dashboard</strong>
          <span className="rounded-full bg-[#eef9cf] px-2.5 py-1 text-xs font-bold text-[#4a6503] dark:bg-[#2c3a10] dark:text-[#d8f79a]">
            /dashboard/{role}
          </span>
        </div>

        <div className="grid lg:grid-cols-[228px_1fr]">
          {/* Sidebar - nav items are different for each role */}
          <aside className="border-b border-border p-5 lg:border-b-0 lg:border-r">
            <div className="mb-3.5 flex items-center gap-[11px] border-b border-border px-2 pb-[18px] pt-1.5">
              {user.image ? (
                <img src={user.image} alt="" className="h-11 w-11 flex-none rounded-full object-cover" />
              ) : (
                <span
                  style={{ background: roleColors[role] }}
                  className="grid h-11 w-11 flex-none place-items-center rounded-full text-base font-extrabold text-white"
                >
                  {getInitials(user.name || "User")}
                </span>
              )}
              <div className="min-w-0">
                <b className="block truncate text-[15px] leading-[1.25]">{user.name}</b>
                <span className="text-xs font-bold uppercase tracking-[0.05em] text-muted">{roleLabels[role]}</span>
                <span className="block truncate text-xs text-muted" title={user.email}>{user.email}</span>
              </div>
            </div>

            <nav className="flex flex-row flex-wrap gap-[3px] lg:flex-col" aria-label={`${roleLabels[role]} dashboard`}>
              {navItems.map((item, index) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(index)}
                  className={cn(
                    "rounded-[10px] px-3 py-2.5 text-left text-[15px] font-semibold text-muted hover:bg-surface2",
                    activeNav === index && "bg-primary text-white hover:bg-primary"
                  )}
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2 flex items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-[15px] font-semibold text-coral hover:bg-surface2 lg:mt-4"
              >
                <LogOut className="h-[18px] w-[18px]" /> Sign out
              </button>
            </nav>
          </aside>

          <div className="min-w-0 p-6 max-sm:p-[18px]">{children}</div>
        </div>
      </div>
    </main>
  );
}
