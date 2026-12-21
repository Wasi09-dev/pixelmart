// Product details (/products/[id]) - public page using the design detail layout.
// Guests are sent to Register (with a redirect back here); logged-in users
// can add the product to their wishlist or continue to the payment page.
// All data goes through lib/api.js - no direct fetch in components.
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { addToWishlist, getMyPurchases, getMyReviews, getProductById, getProductReviews, getWishlist } from "@/lib/api";
import ReviewForm, { StarsDisplay } from "@/components/reviews/ReviewForm";
import { formatMoney, getFinalPrice, getInitials, getSellerColor } from "@/lib/format";
import { Button } from "@/components/ui/button";
import ProductMock from "@/components/home/ProductMock";

export default function ProductDetails({ id }) {
  const { data: session } = authClient.useSession();
  const user = session?.user || null;
  const { refreshWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");
  const [reviewsList, setReviewsList] = useState([]);
  const [purchased, setPurchased] = useState(false);
  const [myReview, setMyReview] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }, []);

  useEffect(() => {
    getProductById(id)
      .then(setProduct)
      .catch((err) => {
        if (err.status === 404 || err.status === 400) setNotFound(true);
      });
  }, [id]);

  // Logged-in users: is this product already in their wishlist?
  useEffect(() => {
    if (!user?.email || !product) return;
    getWishlist(user.email)
      .then((items) => setInWishlist(items.some((item) => String(item.id) === String(product.id))))
      .catch(() => {});
  }, [user?.email, product]);

  // Public reviews list for this product
  useEffect(() => {
    getProductReviews(id)
      .then(setReviewsList)
      .catch(() => setReviewsList([]));
  }, [id]);

  // Logged-in buyers who purchased can review; find my existing review if any
  useEffect(() => {
    if (!user?.email || !product) return;
    Promise.all([getMyPurchases(user.email), getMyReviews(user.email)])
      .then(([orders, mine]) => {
        setPurchased(orders.some((o) => String(o.productId) === String(product.id)));
        setMyReview(mine.find((r) => String(r.productId) === String(product.id)) || null);
      })
      .catch(() => {});
  }, [user?.email, product]);

  // After posting a review: refresh list, my-review state, and the product rating numbers
  async function handleReviewSuccess() {
    showToast("Review published");
    const [freshReviews, mine] = await Promise.all([
      getProductReviews(id).catch(() => reviewsList),
      user?.email ? getMyReviews(user.email).catch(() => []) : Promise.resolve([]),
    ]);
    setReviewsList(freshReviews);
    setMyReview(mine.find((r) => String(r.productId) === String(id)) || null);
    getProductById(id).then(setProduct).catch(() => {});
  }

  async function handleAddToWishlist() {
    if (!user?.email) return;
    setAdding(true);
    try {
      await addToWishlist(user.email, product.id);
      setInWishlist(true);
      refreshWishlist();
      showToast("Added to wishlist");
    } catch (err) {
      if (err.status === 409) {
        setInWishlist(true);
        showToast("Already in wishlist");
      } else {
        showToast(err.message || "Could not add to wishlist");
      }
    } finally {
      setAdding(false);
    }
  }

  if (notFound) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px]">
        <div className="rounded-[18px] border-[1.5px] border-dashed border-border bg-surface px-6 py-14 text-center">
          <h1 className="mb-2 text-2xl font-extrabold">Product not found</h1>
          <p className="mb-5 text-muted">This product may have been removed or the link is incorrect.</p>
          <Button asChild>
            <Link href="/explore">Browse products</Link>
          </Button>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-muted">
        Loading product…
      </main>
    );
  }

  const finalPrice = getFinalPrice(product);
  const discountPercent = product.discountPrice ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;
  const registerHref = `/register?redirect=${encodeURIComponent(`/products/${product.id}`)}`;
  const checkoutRegisterHref = `/register?redirect=${encodeURIComponent(`/checkout/${product.id}`)}`;
  const lastUpdated = product.createdAt ? new Date(product.createdAt).toLocaleDateString("bn-BD", { month: "short", year: "numeric" }) : "Dec 2026";
  const specs = [
    ["File type", product.fileType || "—"],
    ["File size", product.fileSize || "—"],
    ["Total sales", product.sales.toLocaleString()],
    ["Last updated", lastUpdated],
  ];

  return (
    <main className="mx-auto w-[min(1240px,100%-40px)] py-[56px]">
      <Link href="/explore" className="mb-6 inline-block font-bold text-primary hover:underline">← Back to Explore</Link>

      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border">
            {product.thumbnail ? (
              <img src={product.thumbnail} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <ProductMock type={product.mock} colorA={product.colorA} colorB={product.colorB} />
            )}
            {discountPercent > 0 && (
              <span className="absolute left-3 top-3 z-[3] rounded-full bg-coral px-2.5 py-1 text-xs font-bold text-white">-{discountPercent}%</span>
            )}
          </div>

          <div className="my-[18px] grid grid-cols-2 gap-3">
            {specs.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-surface2 px-3.5 py-3">
                <span className="block text-xs font-extrabold uppercase tracking-wide text-muted">{label}</span>
                <b className="text-[15px]">{value}</b>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9e4ff] px-2.5 py-1 text-xs font-bold text-[#4529d6] dark:bg-[#2a2154] dark:text-[#c9bcff]">
            {product.category}
          </span>
          <h1 className="mb-2 mt-3 text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em]">{product.name}</h1>
          <p className="m-0 text-muted">{product.fullDescription || product.description}</p>

          <p className="my-4 flex flex-wrap items-center gap-[9px]">
            <span style={{ background: getSellerColor(product.seller) }} className="grid h-[26px] w-[26px] place-items-center rounded-full text-[11px] font-extrabold text-white">
              {getInitials(product.seller)}
            </span>
            <b>{product.seller}</b>
            <span className="inline-flex items-center rounded-full bg-[#eef9cf] px-2.5 py-1 text-xs font-bold text-[#4a6503] dark:bg-[#2c3a10] dark:text-[#d8f79a]">Verified seller</span>
          </p>

          <p className="inline-flex items-center gap-1 text-sm font-extrabold">
            <Star className="h-4 w-4 fill-amber text-amber" />
            {product.rating.toFixed(1)} <span className="font-semibold text-muted">· {product.reviews} verified reviews</span>
          </p>

          <p className="my-3.5 text-[32px] font-extrabold">
            {formatMoney(finalPrice)}
            {product.discountPrice > 0 && <s className="ml-1.5 text-base font-semibold text-muted">{formatMoney(product.price)}</s>}
          </p>

          {user ? (
            <div className="flex flex-wrap gap-2.5">
              <Button asChild className="flex-1">
                <Link href={`/checkout/${product.id}`}>Buy this Product</Link>
              </Button>
              <Button variant="dark" className="flex-1" onClick={handleAddToWishlist} disabled={adding}>
                {adding ? "Adding…" : inWishlist ? "In Wishlist" : "Add to Cart"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              <Button asChild className="flex-1">
                <Link href={checkoutRegisterHref}>Buy this Product</Link>
              </Button>
              <Button asChild variant="dark" className="flex-1">
                <Link href={registerHref}>Add to Cart</Link>
              </Button>
            </div>
          )}

          <p className="mt-3.5 text-sm text-muted">Instant download after payment · Free updates · Commercial license included</p>

          {product.tags?.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-[7px]">
              {product.tags.slice(0, 5).map((tag) => (
                <span key={tag} className="inline-flex items-center rounded-full bg-surface2 px-2.5 py-1 text-xs font-bold text-muted">#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews: public list + form for buyers who purchased this product */}
      <section className="mt-14">
        <h2 className="mb-1.5 text-[26px] font-extrabold tracking-[-0.02em]">Reviews</h2>
        <p className="mb-6 text-muted">
          {product.rating.toFixed(1)} average · {reviewsList.length} verified review{reviewsList.length === 1 ? "" : "s"}
        </p>

        <div className="mb-8 rounded-[18px] border border-border bg-surface p-6">
          {!user ? (
            <p className="text-muted">
              <Link href={`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`} className="font-bold text-primary hover:underline">Log in</Link>{" "}
              to review this product after purchasing it.
            </p>
          ) : myReview ? (
            <div>
              <p className="mb-2 font-bold">You reviewed this product</p>
              <StarsDisplay value={myReview.rating} />
              <p className="mt-2 text-muted">“{myReview.text}”</p>
            </div>
          ) : purchased ? (
            <>
              <p className="mb-3 font-bold">Write your review</p>
              <ReviewForm productId={product.id} onSuccess={handleReviewSuccess} />
            </>
          ) : (
            <p className="text-muted">Only buyers who purchased this product can review it.</p>
          )}
        </div>

        {reviewsList.length === 0 ? (
          <p className="text-muted">No reviews yet — be the first to review this product after buying it.</p>
        ) : (
          <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
            {reviewsList.map((review) => (
              <article key={review._id} className="flex flex-col gap-3 rounded-[18px] border border-border bg-surface p-[26px]">
                <StarsDisplay value={review.rating} />
                <p className="flex-1 text-muted">“{review.text}”</p>
                <div className="flex items-center gap-[11px]">
                  <span className="grid h-[42px] w-[42px] flex-none place-items-center rounded-full bg-primary text-[15px] font-extrabold text-white">
                    {getInitials(review.reviewerName || "Buyer")}
                  </span>
                  <div>
                    <b className="block text-[15px]">{review.reviewerName || "Buyer"}</b>
                    <span className="text-[13px] font-semibold text-muted">
                      Verified purchase{review.createdAt ? ` · ${new Date(review.createdAt).toLocaleDateString()}` : ""}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[120] max-w-[calc(100%-32px)] -translate-x-1/2 rounded-[14px] bg-[#141527] px-[22px] py-3.5 text-center font-bold text-white shadow-card" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
