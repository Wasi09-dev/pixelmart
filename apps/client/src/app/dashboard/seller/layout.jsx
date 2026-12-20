// Seller dashboard layout - its own sidebar (seller nav items).
import DashboardShell from "@/components/dashboard/DashboardShell";
import { dashboardData } from "@/data/dashboard";

export default function SellerLayout({ children }) {
  return (
    <DashboardShell role="seller" navItems={dashboardData.seller.nav}>
      {children}
    </DashboardShell>
  );
}
