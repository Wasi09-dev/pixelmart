// Register page (/register). For users who don't have an account yet.
import AuthCard from "@/components/auth/AuthCard";
import AuthTabs from "@/components/auth/AuthTabs";
import GoogleButton from "@/components/auth/GoogleButton";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthCard title="Create your account" subtitle="Join PixelMart and start downloading today.">
      <AuthTabs active="register" />
      <GoogleButton />

      <div className="my-[18px] flex items-center gap-3.5 text-[13px] font-bold text-muted">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>

      <RegisterForm />
    </AuthCard>
  );
}
