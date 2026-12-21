// Admin: Products (/dashboard/admin/products) - every product in the marketplace
import AdminProductsList from "@/components/admin/AdminProductsList";

export default function AdminProductsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Products</h2>
      <AdminProductsList />
    </div>
  );
}
