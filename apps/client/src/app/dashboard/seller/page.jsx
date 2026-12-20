// Seller dashboard (/dashboard/seller)
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { dashboardData } from "@/data/dashboard";

export default function SellerDashboardPage() {
  return <DashboardOverview data={dashboardData.seller} />;
}
