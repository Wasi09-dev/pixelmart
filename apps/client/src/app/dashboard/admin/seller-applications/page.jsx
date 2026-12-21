// Admin: Seller Applications (/dashboard/admin/seller-applications)
import SellerApplicationsList from "@/components/admin/SellerApplicationsList";

export default function AdminSellerApplicationsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Seller applications</h2>
      <SellerApplicationsList />
    </div>
  );
}
