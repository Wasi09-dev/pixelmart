// Admin dashboard layout - its own sidebar (admin nav items).
import DashboardShell from "@/components/dashboard/DashboardShell";
import { dashboardData } from "@/data/dashboard";

export default function AdminLayout({ children }) {
  return (
    <DashboardShell role="admin" navItems={dashboardData.admin.nav}>
      {children}
    </DashboardShell>
  );
}
