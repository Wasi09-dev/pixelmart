// Seller dashboard overview with REAL numbers: own products, sales, earnings (90%).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getMyProducts, getSellerSales } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";

const statusColors = { Approved: "#00a878", Pending: "#f5a400", Rejected: "#ff5a36" };

export default function SellerOverview() {
  const { data: session } = authClient.useSession();
  const sellerId = session?.user?.id || "";

  const [myProducts, setMyProducts] = useState([]);
  const [salesData, setSalesData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sellerId) return;
    Promise.all([getMyProducts(sellerId), getSellerSales()])
      .then(([products, sales]) => {
        setMyProducts(products);
        setSalesData(sales);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sellerId]);

  if (loading) return <p className="text-muted">Loading your seller dashboard…</p>;

  const approvedCount = myProducts.filter((p) => p.status === "Approved").length;
  const pendingCount = myProducts.filter((p) => p.status === "Pending").length;
  const totalSales = salesData?.totalSales || 0;
  const netEarnings = (salesData?.earningsCents || 0) / 100;

  const stats = [
    ["Total products", String(myProducts.length), `${approvedCount} approved`],
    ["Pending review", String(pendingCount), "Awaiting admin"],
    ["Total sales", totalSales.toLocaleString(), "Lifetime"],
    ["Net earnings", formatMoney(netEarnings), "90% of gross"],
  ];

  const monthly = salesData?.monthly || [];
  const maxMonthly = Math.max(...monthly.map((m) => m.earningsCents), 1);

  // Products by status (donut)
  const statusCounts = {};
  for (const p of myProducts) statusCounts[p.status || "Approved"] = (statusCounts[p.status || "Approved"] || 0) + 1;
  const statusEntries = Object.entries(statusCounts);
  const statusTotal = statusEntries.reduce((s, [, c]) => s + c, 0) || 1;
  let donutOffset = 25;
  const donutSegments = statusEntries.map(([name, count]) => {
    const pct = (count / statusTotal) * 100;
    const seg = (
      <circle key={name} cx="21" cy="21" r="15.9" fill="none" stroke={statusColors[name] || "#5a3df0"} strokeWidth="7" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={donutOffset} />
    );
    donutOffset -= pct;
    return seg;
  });

  // Best-selling: group sales by product
  const byProduct = {};
  for (const sale of salesData?.sales || []) {
    const key = String(sale.productId);
    byProduct[key] = byProduct[key] || { name: sale.productName, units: 0, earningsCents: 0, thumbnail: sale.thumbnail };
    byProduct[key].units += 1;
    byProduct[key].earningsCents += sale.earningsCents;
  }
  const bestSelling = Object.values(byProduct).sort((a, b) => b.units - a.units).slice(0, 5);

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
          <h3 className="mb-4 text-base font-extrabold">Monthly earnings ($)</h3>
          {totalSales === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No sales yet — the chart will appear once buyers purchase your products.</p>
            </div>
          ) : (
            <div className="flex h-[170px] items-end gap-3 px-1 pt-2">
              {monthly.map((m, i) => (
                <div key={`${m.year}-${m.month}`} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-muted">{m.earningsCents ? formatMoney(m.earningsCents / 100) : ""}</span>
                  <div style={{ height: `${Math.max(4, (m.earningsCents / maxMonthly) * 110)}px` }} className={`w-full max-w-[52px] rounded-t-lg ${i === monthly.length - 1 ? "bg-lime" : "bg-primary"}`} title={`${m.label}: ${formatMoney(m.earningsCents / 100)}`} />
                  <span className="text-xs font-semibold text-muted">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">Products by status</h3>
          {statusEntries.length === 0 ? (
            <div className="grid min-h-[160px] place-items-center text-center">
              <p className="text-sm font-semibold text-muted">No products yet.</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-[18px]">
              <svg viewBox="0 0 42 42" style={{ width: 132, height: 132, transform: "rotate(-90deg)" }} role="img" aria-label="Products by status">
                {donutSegments}
              </svg>
              <div className="flex flex-col gap-2 text-sm font-semibold">
                {statusEntries.map(([name, count]) => (
                  <span key={name}>
                    <i style={{ background: statusColors[name] || "#5a3df0" }} className="mr-2 inline-block h-[11px] w-[11px] rounded-[3px]" />
                    {name} — {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 min-w-0 rounded-2xl border border-border p-5">
        <h3 className="mb-4 text-base font-extrabold">Best-selling products</h3>
        {bestSelling.length === 0 ? (
          <p className="text-muted">No sales yet. <Link href="/dashboard/seller/add-product" className="font-bold text-primary hover:underline">Publish a product</Link> to start selling.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <tbody>
                {bestSelling.map((item) => (
                  <tr key={item.name} className="border-b border-border last:border-b-0">
                    <td className="px-2 py-[11px] font-semibold">{item.name}</td>
                    <td className="px-2 py-[11px] font-semibold text-muted">{item.units} sale{item.units === 1 ? "" : "s"}</td>
                    <td className="px-2 py-[11px] font-bold">{formatMoney(item.earningsCents / 100)} earned</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
