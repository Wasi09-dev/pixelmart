// Admin dashboard (/dashboard/admin)
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { dashboardData } from "@/data/dashboard";

export default function AdminDashboardPage() {
  return <DashboardOverview data={dashboardData.admin} />;
}
