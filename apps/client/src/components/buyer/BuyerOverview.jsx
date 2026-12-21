// Buyer dashboard overview with REAL numbers from purchases + reviews.
// Stats: purchases count, total spent, downloadable count, review count/avg.
// Charts: spending by month (bars) and purchases by category (donut).
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getMyPurchases, getMyReviews } from "@/lib/api";
import { formatMoney } from "@/lib/format";

const categoryColors = ["#5a3df0", "#ff5a36", "#00a878", "#f5a400", "#1b6bff", "#141527"];

export default function BuyerOverview() {
  const { data: session } = authClient.useSession();
  const email = session?.user?.email || "";

  const [purchases, setPurchases] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!email) return;
    Promise.all([getMyPurchases(email), getMyReviews(email)])
      .then(([orders, myReviews]) => {
        setPurchases(orders);
        setReviews(myReviews);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [email]);

  const totalSpent = purchases.reduce((sum, o) => sum + (o.amountCents || 0) / 100, 0);
  const now = new Date();
  const boughtThisMonth = purchases.filter((o) => {
    const d = new Date(o.createdAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
  const averageGiven = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  const stats = [
    ["Total purchases", String(purchases.length), `+${boughtThisMonth} this month`],
    ["Total spent", formatMoney(totalSpent), "Lifetime"],
    ["Downloadable", String(purchases.length), "Ready now"],
    ["My reviews", String(reviews.length), averageGiven ? `Avg ${averageGiven} given` : "No reviews yet"],
  ];

  // Last 6 months spending buckets (oldest -> newest)
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: d.toLocaleString("en", { month: "short" }), year: d.getFullYear(), month: d.getMonth(), total: 0 });
  }
  for (const order of purchases) {
    const d = new Date(order.createdAt);
    const bucket = months.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
    if (bucket) bucket.total += (order.amountCents || 0) / 100;
  }
  const maxMonth = Math.max(...months.map((m) => m.total), 1);

  // Purchases by category
  const categoryCounts = {};
  for (const order of purchases) {
    const name = order.product?.category || "Other";
    categoryCounts[name] = (categoryCounts[name] || 0) + 1;
  }
  const categoryEntries = Object.entries(categoryCounts);
  const donutTotal = categoryEntries.reduce((s, [, c]) => s + c, 0) || 1;
  let donutOffset = 25;
  const donutSegments = categoryEntries.map(([name, count], i) => {
    const pct = (count / donutTotal) * 100;
    const segment = (
      <circle key={name} cx="21" cy="21" r="15.9" fill="none" stroke={categoryColors[i % categoryColors.length]} strokeWidth="7" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={donutOffset} />
    );
    donutOffset -= pct;
    return segment;
  });

  if (loading) return <p className="text-muted">Loading your dashboard…</p>;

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
          <h3 className="mb-4 text-base font-extrabold">Spending by month ($)</h3>
          {purchases.length === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No data yet — the chart will appear once there is activity.</p>
            </div>
          ) : (
            <div className="flex h-[170px] items-end gap-3 px-1 pt-2">
              {months.map((m, i) => (
                <div key={`${m.year}-${m.month}`} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-muted">{m.total ? formatMoney(m.total) : ""}</span>
                  <div
                    style={{ height: `${Math.max(4, (m.total / maxMonth) * 110)}px` }}
                    className={`w-full max-w-[52px] rounded-t-lg ${i === months.length - 1 ? "bg-lime" : "bg-primary"}`}
                    title={`${m.label}: ${formatMoney(m.total)}`}
                  />
                  <span className="text-xs font-semibold text-muted">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">Purchases by category</h3>
          {categoryEntries.length === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No data yet.</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-[18px]">
              <svg viewBox="0 0 42 42" style={{ width: 132, height: 132, transform: "rotate(-90deg)" }} role="img" aria-label="Purchases by category">
                {donutSegments}
              </svg>
              <div className="flex flex-col gap-2 text-sm font-semibold">
                {categoryEntries.map(([name, count], i) => (
                  <span key={name}>
                    <i style={{ background: categoryColors[i % categoryColors.length] }} className="mr-2 inline-block h-[11px] w-[11px] rounded-[3px]" />
                    {name} — {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
