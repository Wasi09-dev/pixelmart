// Buyer dashboard layout - its own sidebar (buyer nav items).
import DashboardShell from "@/components/dashboard/DashboardShell";
import { dashboardData } from "@/data/dashboard";

export default function BuyerLayout({ children }) {
  return (
    <DashboardShell role="buyer" navItems={dashboardData.buyer.nav}>
      {children}
    </DashboardShell>
  );
}
