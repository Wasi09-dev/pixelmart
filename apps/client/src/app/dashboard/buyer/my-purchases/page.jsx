// Buyer Dashboard: My Purchases (/dashboard/buyer/my-purchases)
import MyPurchasesList from "@/components/buyer/MyPurchasesList";

export default function BuyerMyPurchasesPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">My purchases</h2>
      <MyPurchasesList />
    </div>
  );
}
