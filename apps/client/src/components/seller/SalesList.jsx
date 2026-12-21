// Seller: Sales - every paid purchase of your products, with amounts and
// the 90% you earn (10% platform fee), plus the Stripe transaction id.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getSellerSales } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function SalesList() {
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

  if (loading) return <p className="text-muted">Loading your sales…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load sales</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  const sales = data?.sales || [];

  if (sales.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No sales yet</h3>
        <p className="mb-4 text-muted">When buyers purchase your products, each sale will appear here.</p>
        <Button asChild>
          <Link href="/dashboard/seller/add-product">Add a product</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Total sales", String(data.totalSales)],
          ["Gross revenue", formatMoney((data.grossCents || 0) / 100)],
          ["Platform fee (10%)", formatMoney((data.platformFeeCents || 0) / 100)],
          ["You earn (90%)", formatMoney((data.earningsCents || 0) / 100)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-surface2 p-[19px]">
            <span className="block text-[13px] font-bold text-muted">{label}</span>
            <b className="mt-1 block text-[24px]">{value}</b>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[18px] border border-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Product</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Buyer</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Paid</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">You earn</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Transaction</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale._id} className="border-b border-border last:border-b-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative aspect-[16/10] w-[64px] flex-none overflow-hidden rounded-lg bg-surface2">
                        {sale.thumbnail ? (
                          <img src={sale.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
                        )}
                      </span>
                      <b className="max-w-[220px] truncate">{sale.productName}</b>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-muted">{sale.buyerEmail}</td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(sale.amountCents / 100)}</td>
                  <td className="px-4 py-3 font-bold text-green">{formatMoney(sale.earningsCents / 100)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted" title={sale.paymentIntentId || sale.stripeSessionId}>
                    {(sale.paymentIntentId || sale.stripeSessionId || "—").slice(0, 18)}…
                  </td>
                  <td className="px-4 py-3 font-semibold text-muted">
                    {sale.createdAt ? new Date(sale.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
