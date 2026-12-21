// Buyer Dashboard: My Reviews (/dashboard/buyer/my-reviews)
import MyReviewsList from "@/components/buyer/MyReviewsList";

export default function BuyerMyReviewsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">My reviews</h2>
      <MyReviewsList />
    </div>
  );
}
