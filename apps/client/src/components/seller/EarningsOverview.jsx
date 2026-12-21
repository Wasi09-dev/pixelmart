// Seller: Earnings - gross, platform fee (10%), and your 90% earnings,
// with a monthly chart and per-product breakdown. Payouts come later.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getSellerSales } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function EarningsOverview() {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    getSellerSales()
      .then(setData)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [session]);

  if (loading) return <p className="text-muted">Loading your earnings…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load earnings</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  const gross = (data?.grossCents || 0) / 100;
  const fee = (data?.platformFeeCents || 0) / 100;
  const earnings = (data?.earningsCents || 0) / 100;
  const monthly = data?.monthly || [];
  const maxMonthly = Math.max(...monthly.map((m) => m.earningsCents), 1);

  // Per-product breakdown
  const byProduct = {};
  for (const sale of data?.sales || []) {
    const item = (byProduct[sale.productId] ||= { name: sale.productName, units: 0, grossCents: 0, earningsCents: 0 });
    item.units += 1;
    item.grossCents += sale.amountCents;
    item.earningsCents += sale.earningsCents;
  }
  const productRows = Object.values(byProduct).sort((a, b) => b.earningsCents - a.earningsCents);

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Gross sales", formatMoney(gross), "100% of buyer payments"],
          ["Platform fee (10%)", formatMoney(fee), "PixelMart commission"],
          ["Net earnings (90%)", formatMoney(earnings), "Your share"],
          ["Total sales", String(data?.totalSales || 0), "Paid orders"],
        ].map(([label, value, note]) => (
          <div key={label} className="rounded-2xl bg-surface2 p-[19px]">
            <span className="block text-[13px] font-bold text-muted">{label}</span>
            <b className="my-1 block text-[24px]">{value}</b>
            <small className="font-bold text-muted">{note}</small>
          </div>
        ))}
      </div>

      {(data?.totalSales || 0) === 0 ? (
        <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
          <h3 className="mb-2 text-xl font-extrabold">No earnings yet</h3>
          <p className="mb-4 text-muted">Your 90% share of each sale will appear here once buyers purchase your products.</p>
          <Button asChild>
            <Link href="/dashboard/seller/add-product">Add a product</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="min-w-0 rounded-2xl border border-border p-5">
            <h3 className="mb-4 text-base font-extrabold">Monthly earnings ($)</h3>
            <div className="flex h-[170px] items-end gap-3 px-1 pt-2">
              {monthly.map((m, i) => (
                <div key={`${m.year}-${m.month}`} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-muted">{m.earningsCents ? formatMoney(m.earningsCents / 100) : ""}</span>
                  <div style={{ height: `${Math.max(4, (m.earningsCents / maxMonthly) * 110)}px` }} className={`w-full max-w-[52px] rounded-t-lg ${i === monthly.length - 1 ? "bg-lime" : "bg-primary"}`} title={`${m.label}: ${formatMoney(m.earningsCents / 100)} earned`} />
                  <span className="text-xs font-semibold text-muted">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[18px] border border-border">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Product</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Units sold</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Gross</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">You earn (90%)</th>
                  </tr>
                </thead>
                <tbody>
                  {productRows.map((item) => (
                    <tr key={item.name} className="border-b border-border last:border-b-0">
                      <td className="px-4 py-3 font-semibold">{item.name}</td>
                      <td className="px-4 py-3 font-semibold text-muted">{item.units}</td>
                      <td className="px-4 py-3 font-semibold">{formatMoney(item.grossCents / 100)}</td>
                      <td className="px-4 py-3 font-bold text-green">{formatMoney(item.earningsCents / 100)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-sm font-semibold text-muted">Payouts are not set up yet — earnings shown here are tracked from paid orders.</p>
        </>
      )}
    </>
  );
}
