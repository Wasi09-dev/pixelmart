// Seller Dashboard: Reviews (/dashboard/seller/reviews) - reviews on your products
import SellerReviewsList from "@/components/seller/SellerReviewsList";

export default function SellerReviewsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Reviews</h2>
      <SellerReviewsList />
    </div>
  );
}
