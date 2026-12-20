// Buyer dashboard (/dashboard/buyer)
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { dashboardData } from "@/data/dashboard";

export default function BuyerDashboardPage() {
  return <DashboardOverview data={dashboardData.buyer} />;
}
