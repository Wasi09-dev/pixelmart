// Seller Dashboard: Sales (/dashboard/seller/sales)
import SalesList from "@/components/seller/SalesList";

export default function SellerSalesPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Sales</h2>
      <SalesList />
    </div>
  );
}
