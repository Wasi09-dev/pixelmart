// Admin: Users (/dashboard/admin/users) - change roles, ban/unban
import UsersList from "@/components/admin/UsersList";

export default function AdminUsersPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Users</h2>
      <UsersList />
    </div>
  );
}
