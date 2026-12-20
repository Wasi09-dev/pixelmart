// Sign-in page (/login). For users who already have an account.
import AuthCard from "@/components/auth/AuthCard";
import AuthTabs from "@/components/auth/AuthTabs";
import GoogleButton from "@/components/auth/GoogleButton";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard title="Welcome to PixelMart" subtitle="Sign in to your account to continue.">
      <AuthTabs active="login" />
      <GoogleButton />

      <div className="my-[18px] flex items-center gap-3.5 text-[13px] font-bold text-muted">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>

      <LoginForm />
    </AuthCard>
  );
}
