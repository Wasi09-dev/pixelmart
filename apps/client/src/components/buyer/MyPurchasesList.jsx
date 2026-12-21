// Buyer: My Purchases - paid products with transaction id, date, and
// a "Give Review" action for products not reviewed yet.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getMyPurchases, getMyReviews } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import ReviewForm from "@/components/reviews/ReviewForm";

export default function MyPurchasesList() {
  const { data: session } = authClient.useSession();
  const email = session?.user?.email || "";

  const [purchases, setPurchases] = useState([]);
  const [reviewedIds, setReviewedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reviewing, setReviewing] = useState(null); // purchase being reviewed

  useEffect(() => {
    if (!email) return;
    Promise.all([getMyPurchases(email), getMyReviews(email)])
      .then(([orders, myReviews]) => {
        setPurchases(orders);
        setReviewedIds(new Set(myReviews.map((r) => String(r.productId))));
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [email]);

  if (loading) return <p className="text-muted">Loading your purchases…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load your purchases</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (purchases.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No purchases yet</h3>
        <p className="mb-4 text-muted">When you buy a product, it will appear here with its transaction id.</p>
        <Button asChild>
          <Link href="/explore">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4">
        {purchases.map((order) => {
          const product = order.product;
          const transactionId = order.paymentIntentId || order.stripeSessionId || "—";
          const isReviewed = reviewedIds.has(String(order.productId));
          return (
            <article key={order._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-3.5">
              <span className="relative aspect-[16/10] w-[118px] flex-none overflow-hidden rounded-[11px] bg-surface2">
                {product?.thumbnail ? (
                  <img src={product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
                )}
              </span>

              <div className="min-w-0 flex-1">
                <b className="block truncate text-base">{order.productName || product?.name || "Product"}</b>
                <span className="block truncate text-[13px] font-semibold text-muted">
                  {product?.category} · {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
                </span>
                <span className="mt-1 block font-mono text-xs text-muted" title={transactionId}>
                  Transaction: {transactionId}
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-[#dcf5ea] px-2.5 py-1 text-xs font-extrabold text-[#067647] dark:bg-[#0c3527] dark:text-[#6ce9b8]">
                <BadgeCheck className="h-3.5 w-3.5" /> Paid
              </span>

              <strong className="text-lg">{formatMoney((order.amountCents || 0) / 100)}</strong>

              <div className="flex gap-2">
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/products/${order.productId}`}>View Details</Link>
                </Button>
                {isReviewed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-surface2 px-[14px] py-2 text-sm font-bold text-muted">
                    <Star className="h-4 w-4 fill-amber text-amber" /> Reviewed
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReviewing(order)}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-primary px-[14px] py-2 text-sm font-bold text-white hover:bg-primary-dark"
                  >
                    <Star className="h-4 w-4" /> Give Review
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {reviewing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[rgba(10,10,22,0.62)] p-[18px] backdrop-blur-[4px]" role="dialog" aria-modal="true" aria-label="Write a review">
          <div className="max-h-[92dvh] w-[min(520px,100%)] overflow-auto rounded-[22px] bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <strong>Review this product</strong>
              <button type="button" onClick={() => setReviewing(null)} aria-label="Close" className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] border border-border bg-surface text-lg">✕</button>
            </div>
            <div className="px-6 py-6">
              <p className="mb-4 font-bold">{reviewing.productName}</p>
              <ReviewForm
                productId={reviewing.productId}
                onSuccess={() => {
                  setReviewedIds((prev) => new Set(prev).add(String(reviewing.productId)));
                  setReviewing(null);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
