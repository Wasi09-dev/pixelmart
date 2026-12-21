// Seller: Reviews - everything buyers have written about YOUR products.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getSellerReviews } from "@/lib/api";
import { getInitials } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { StarsDisplay } from "@/components/reviews/ReviewForm";

export default function SellerReviewsList() {
  const { data: session } = authClient.useSession();
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    fetchSellerReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  async function fetchSellerReviews() {
    try {
      const data = await getSellerReviews();
      setReviews(data?.reviews || []);
      setAverage(data?.averageRating || 0);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p className="text-muted">Loading reviews for your products…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load reviews</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No reviews on your products yet</h3>
        <p className="mb-4 text-muted">When buyers review your products, their reviews will appear here.</p>
        <Button asChild>
          <Link href="/dashboard/seller/my-products">View my products</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl bg-surface2 p-[19px]">
          <span className="block text-[13px] font-bold text-muted">Reviews on your products</span>
          <b className="my-1 block text-[27px]">{reviews.length}</b>
          <small className="font-bold text-green">All time</small>
        </div>
        <div className="rounded-2xl bg-surface2 p-[19px]">
          <span className="block text-[13px] font-bold text-muted">Average rating</span>
          <b className="my-1 block text-[27px]">{average.toFixed(1)} ★</b>
          <small className="font-bold text-green">Across your products</small>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {reviews.map((review) => (
          <article key={review._id} className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <span className="relative aspect-[16/10] w-[72px] flex-none overflow-hidden rounded-lg bg-surface2">
                {review.thumbnail ? (
                  <img src={review.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
                )}
              </span>
              <div className="min-w-0">
                <b className="block truncate">{review.productName}</b>
                <span className="text-[13px] font-semibold text-muted">
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                </span>
              </div>
            </div>
            <StarsDisplay value={review.rating} />
            <p className="flex-1 text-muted">“{review.text}”</p>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[13px] font-semibold text-muted">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[10px] font-extrabold text-white">
                  {getInitials(review.reviewerName || "Buyer")}
                </span>
                {review.reviewerName || "Buyer"}
              </span>
              <Link href={`/products/${review.productId}`} className="text-sm font-bold text-primary hover:underline">
                View product →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
