// Seller: My Products (/dashboard/seller/my-products)
import MyProductsList from "@/components/seller/MyProductsList";

export default function MyProductsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">My products</h2>
      <MyProductsList />
    </div>
  );
}
