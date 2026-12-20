// Login / Register switcher at the top of the auth card.
// This is the "have an account / don't have an account" option.
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AuthTabs({ active }) {
  return (
    <div className="mb-[22px] grid grid-cols-2 gap-1 rounded-xl bg-surface2 p-1">
      <Link
        href="/login"
        className={cn(
          "rounded-[9px] py-2.5 text-center font-extrabold text-muted",
          active === "login" && "bg-surface text-foreground shadow-card-sm"
        )}
      >
        Login
      </Link>
      <Link
        href="/register"
        className={cn(
          "rounded-[9px] py-2.5 text-center font-extrabold text-muted",
          active === "register" && "bg-surface text-foreground shadow-card-sm"
        )}
      >
        Register
      </Link>
    </div>
  );
}
