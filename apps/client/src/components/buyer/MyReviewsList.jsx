// Buyer: My Reviews - everything this user has reviewed, with product links.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getMyReviews } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { StarsDisplay } from "@/components/reviews/ReviewForm";

export default function MyReviewsList() {
  const { data: session } = authClient.useSession();
  const email = session?.user?.email || "";

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!email) return;
    getMyReviews(email)
      .then(setReviews)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [email]);

  if (loading) return <p className="text-muted">Loading your reviews…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load your reviews</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No reviews yet</h3>
        <p className="mb-4 text-muted">After buying a product, you can review it from My Purchases.</p>
        <Button asChild>
          <Link href="/dashboard/buyer/my-purchases">Go to My Purchases</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {reviews.map((review) => (
        <article key={review._id} className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-surface p-5">
          <div className="flex items-center gap-3">
            <span className="relative aspect-[16/10] w-[72px] flex-none overflow-hidden rounded-lg bg-surface2">
              {review.product?.thumbnail ? (
                <img src={review.product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              ) : (
                <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
              )}
            </span>
            <div className="min-w-0">
              <b className="block truncate">{review.product?.name || review.productName || "Product"}</b>
              <span className="text-[13px] font-semibold text-muted">
                {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
              </span>
            </div>
          </div>
          <StarsDisplay value={review.rating} />
          <p className="flex-1 text-muted">“{review.text}”</p>
          <Link href={`/products/${review.productId}`} className="text-sm font-bold text-primary hover:underline">
            View product →
          </Link>
        </article>
      ))}
    </div>
  );
}
