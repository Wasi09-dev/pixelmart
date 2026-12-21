// Dashboard frame: sidebar + main area, with a role guard.
// - Not signed in         -> /login
// - Wrong role dashboard  -> that user's own dashboard
// Each role has its own layout file passing its own nav items here.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";
import { roleColors, roleLabels } from "@/data/dashboard";
import { cn } from "@/lib/utils";

const ROLES = ["buyer", "seller", "admin"];

// Old users may still have role "customer" in MongoDB - treat them as buyer.
function getUserRole(user) {
  return ROLES.includes(user?.role) ? user.role : "buyer";
}

export default function DashboardShell({ role, navItems, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  // Single-selection highlight: clicking any item selects ONLY that item.
  // Navigating to a page (pathname change) clears the click and the page's
  // own link is highlighted instead - so exactly one item is ever purple.
  const [selectedLabel, setSelectedLabel] = useState(null);

  useEffect(() => {
    setSelectedLabel(null);
  }, [pathname]);

  const user = session?.user;
  const userRole = getUserRole(user);

  useEffect(() => {
    if (isPending) return;
    if (user?.banned) return; // banned screen below handles this user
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

  if (!isPending && user?.banned) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-center">
        <h2 className="mb-2 text-2xl font-extrabold">Your account has been banned</h2>
        <p className="mb-6 text-muted">You no longer have access to PixelMart. Contact support if you think this is a mistake.</p>
        <button type="button" onClick={handleSignOut} className="rounded-xl bg-coral px-5 py-[11px] font-bold text-white hover:brightness-105">
          Sign out
        </button>
      </main>
    );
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
              {navItems.map((item) => {
                // Nav items can be plain labels ("Profile") or links ({ label, href }).
                const label = typeof item === "string" ? item : item.label;
                const href = typeof item === "string" ? null : item.href;
                const linkClass = (isActive) =>
                  cn(
                    "rounded-[10px] px-3 py-2.5 text-left text-[15px] font-semibold text-muted hover:bg-surface2",
                    isActive && "bg-primary text-white hover:bg-primary"
                  );

                // This item matches the current page (root links exact, child links also sub-pages;
                // edit pages belong to My Products)
                const pageActive = href
                  ? pathname === href ||
                    (href.split("/").length > 3 && pathname?.startsWith(`${href}/`)) ||
                    (href.endsWith("my-products") && pathname?.includes("/edit/"))
                  : false;

                // Click selection wins while on the same page; navigation clears it (effect above)
                const isActive = selectedLabel ? label === selectedLabel : pageActive;

                if (href) {
                  return (
                    <Link key={label} href={href} onClick={() => setSelectedLabel(null)} className={linkClass(isActive)}>
                      {label}
                    </Link>
                  );
                }
                return (
                  <button key={label} type="button" onClick={() => setSelectedLabel(label)} className={linkClass(isActive)}>
                    {label}
                  </button>
                );
              })}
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
