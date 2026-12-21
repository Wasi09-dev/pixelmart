// Buyer Dashboard: Wishlist (/dashboard/buyer/wishlist)
import WishlistList from "@/components/wishlist/WishlistList";

export default function BuyerWishlistPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Wishlist</h2>
      <WishlistList />
    </div>
  );
}
