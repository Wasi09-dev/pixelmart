// Admin dashboard overview with REAL numbers: total users, sellers,
// pending seller applications, gross revenue, monthly revenue chart,
// users-by-role donut, and the newest pending applications.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminOverview } from "@/lib/api";
import { formatMoney, getInitials } from "@/lib/format";
import { Button } from "@/components/ui/button";

const roleColors = { buyer: "#5a3df0", seller: "#ff5a36", admin: "#00a878" };

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getAdminOverview()
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load overview</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (!data) return <p className="text-muted">Loading admin overview…</p>;

  const stats = [
    ["Total users", String(data.totalUsers), "All accounts"],
    ["Sellers", String(data.sellers), "Verified stores"],
    ["Pending approvals", String(data.pendingApprovals), "Seller applications"],
    ["Gross revenue", formatMoney((data.grossCents || 0) / 100), `${data.totalPurchases} paid orders`],
  ];

  const monthly = data.monthly || [];
  const maxMonthly = Math.max(...monthly.map((m) => m.grossCents), 1);

  const roleEntries = [
    ["Buyers", data.buyers || 0, roleColors.buyer],
    ["Sellers", data.sellers || 0, roleColors.seller],
    ["Admins", data.admins || 0, roleColors.admin],
  ];
  const roleTotal = roleEntries.reduce((s, [, c]) => s + c, 0) || 1;
  let donutOffset = 25;
  const donutSegments = roleEntries
    .filter(([, count]) => count > 0)
    .map(([name, count, color]) => {
      const pct = (count / roleTotal) * 100;
      const seg = (
        <circle key={name} cx="21" cy="21" r="15.9" fill="none" stroke={color} strokeWidth="7" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={donutOffset} />
      );
      donutOffset -= pct;
      return seg;
    });

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className="rounded-2xl bg-surface2 p-[19px]">
            <span className="block text-[13px] font-bold text-muted">{label}</span>
            <b className="my-1 block text-[27px]">{value}</b>
            <small className="font-bold text-green">{note}</small>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">Monthly revenue ($)</h3>
          {data.totalPurchases === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No sales yet — revenue will appear here once buyers purchase.</p>
            </div>
          ) : (
            <div className="flex h-[170px] items-end gap-3 px-1 pt-2">
              {monthly.map((m, i) => (
                <div key={`${m.year}-${m.month}`} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-muted">{m.grossCents ? formatMoney(m.grossCents / 100) : ""}</span>
                  <div style={{ height: `${Math.max(4, (m.grossCents / maxMonthly) * 110)}px` }} className={`w-full max-w-[52px] rounded-t-lg ${i === monthly.length - 1 ? "bg-lime" : "bg-primary"}`} title={`${m.label}: ${formatMoney(m.grossCents / 100)}`} />
                  <span className="text-xs font-semibold text-muted">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">Users by role</h3>
          {data.totalUsers === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No users yet.</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-[18px]">
              <svg viewBox="0 0 42 42" style={{ width: 132, height: 132, transform: "rotate(-90deg)" }} role="img" aria-label="Users by role">
                {donutSegments}
              </svg>
              <div className="flex flex-col gap-2 text-sm font-semibold">
                {roleEntries.map(([name, count, color]) => (
                  <span key={name}>
                    <i style={{ background: color }} className="mr-2 inline-block h-[11px] w-[11px] rounded-[3px]" />
                    {name} — {count.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 min-w-0 rounded-2xl border border-border p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-extrabold">Pending seller applications</h3>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/admin/seller-applications">Review applications →</Link>
          </Button>
        </div>
        {data.pendingApplications?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <tbody>
                {data.pendingApplications.map((application) => (
                  <tr key={application._id} className="border-b border-border last:border-b-0">
                    <td className="px-2 py-[11px]">
                      <span className="flex items-center gap-2.5 font-semibold">
                        <span className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-primary text-[11px] font-extrabold text-white">
                          {getInitials(application.applicantName || application.email || "User")}
                        </span>
                        {application.applicantName || application.email}
                      </span>
                    </td>
                    <td className="px-2 py-[11px] font-semibold text-muted">{application.phone}</td>
                    <td className="px-2 py-[11px] font-semibold text-muted">
                      {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-2 py-[11px] text-right">
                      <span className="inline-block rounded-full bg-[#fef0c7] px-2.5 py-[3px] text-xs font-extrabold text-[#b54708] dark:bg-[#3d2c07] dark:text-[#fec84b]">Pending</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted">No pending applications right now.</p>
        )}
      </div>
    </>
  );
}
