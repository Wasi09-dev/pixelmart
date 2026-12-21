// Admin Dashboard: Profile (/dashboard/admin/profile)
import ProfileForm from "@/components/profile/ProfileForm";

export default function AdminProfilePage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Profile</h2>
      <ProfileForm />
    </div>
  );
}
